import 'server-only'
import { createHash } from 'node:crypto'

/*
 * Optional virus scans with VirusTotal's free API, for downloaded files of up
 * to 4 MB. Vercel's servers accept at most about 4.5 MB per request, and
 * VirusTotal doesn't accept uploads straight from browsers.
 *
 * The free API allows 4 requests a minute and 500 a day for the whole site,
 * and must not be used in commercial products or services. VirusTotal keeps
 * uploaded files and shares them, so people are warned before scanning.
 */

export const MAX_SCAN_BYTES = 4 * 1024 * 1024
const API = 'https://www.virustotal.com/api/v3'

export type ScanReply = { status: number; body: Record<string, unknown> }

export interface Stats {
  malicious: number
  suspicious: number
  harmless: number
  undetected: number
}

export const scanningEnabled = () => !!process.env.VIRUSTOTAL_API_KEY

const error = (status: number, code: string): ScanReply => ({ status, body: { error: code } })

function readStats(raw: unknown): Stats | null {
  if (typeof raw !== 'object' || raw === null) return null
  const n = (key: string) => {
    const value = (raw as Record<string, unknown>)[key]
    return typeof value === 'number' && value >= 0 ? value : 0
  }
  return { malicious: n('malicious'), suspicious: n('suspicious'), harmless: n('harmless'), undetected: n('undetected') }
}

async function callVirusTotal(path: string, init: RequestInit = {}): Promise<Response> {
  return fetch(`${API}${path}`, {
    ...init,
    headers: { 'x-apikey': process.env.VIRUSTOTAL_API_KEY!, accept: 'application/json', ...init.headers },
    signal: AbortSignal.timeout(25_000),
  })
}

/** Turns VirusTotal's errors into ones the page can explain. */
function problem(res: Response): ScanReply {
  if (res.status === 429) return error(429, 'busy')
  console.error('VirusTotal request failed:', res.status)
  return error(503, 'unavailable')
}

/**
 * Asks VirusTotal about a file. Known files are answered straight away,
 * without uploading them again. Others are uploaded and checked later.
 */
export async function scanFile(bytes: Uint8Array<ArrayBuffer>): Promise<ScanReply> {
  const sha256 = createHash('sha256').update(bytes).digest('hex')
  const known = await callVirusTotal(`/files/${sha256}`)
  if (known.ok) {
    const attributes = (await known.json())?.data?.attributes
    const stats = readStats(attributes?.last_analysis_stats)
    if (stats && attributes?.last_analysis_date) return { status: 200, body: { sha256, done: true, stats } }
  } else if (known.status !== 404) {
    return problem(known)
  }

  const form = new FormData()
  form.append('file', new Blob([bytes]), 'file')
  const sent = await callVirusTotal('/files', { method: 'POST', body: form })
  if (!sent.ok) return problem(sent)
  const analysis = (await sent.json())?.data?.id
  if (typeof analysis !== 'string') return error(503, 'unavailable')
  return { status: 200, body: { sha256, done: false, analysis } }
}

/** Whether an uploaded file's scan has finished. */
export async function checkScan(analysis: string): Promise<ScanReply> {
  if (!/^[A-Za-z0-9+/=:_-]{8,200}$/.test(analysis)) return error(400, 'bad')
  const res = await callVirusTotal(`/analyses/${encodeURIComponent(analysis)}`)
  if (!res.ok) return problem(res)
  const attributes = (await res.json())?.data?.attributes
  if (attributes?.status !== 'completed') return { status: 200, body: { done: false } }
  const stats = readStats(attributes.stats)
  return stats ? { status: 200, body: { done: true, stats } } : error(503, 'unavailable')
}
