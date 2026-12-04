import { TransferError } from '@/lib/file-transfer'

/** Optional VirusTotal scans, from the browser. See lib/virustotal.ts. */

export const MAX_SCAN_BYTES = 4 * 1024 * 1024

export interface ScanResult {
  sha256: string
  malicious: number
  suspicious: number
  harmless: number
  undetected: number
}

const ERRORS: Record<string, string> = {
  busy: 'Virus scanning is busy right now. VirusTotal only allows a few scans a minute. Please try again in a minute.',
  big: 'Only files up to 4 MB can be scanned.',
  off: 'Virus scanning isn’t available right now.',
}
const UNAVAILABLE = "Couldn't reach VirusTotal. Please try again later."

async function call(query: string, body?: Blob) {
  let code = 'unavailable'
  try {
    const res = await fetch(`/api/scan${query}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/octet-stream' },
      body,
      signal: AbortSignal.timeout(60_000),
    })
    const reply = await res.json()
    if (res.ok) return reply
    code = reply.error
  } catch {
    // Offline, or the reply wasn't from this site's server.
  }
  throw new TransferError(ERRORS[code] ?? UNAVAILABLE)
}

export async function scanningEnabled(): Promise<boolean> {
  try {
    return (await (await fetch('/api/scan', { cache: 'no-store' })).json()).enabled === true
  } catch {
    return false
  }
}

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms)
    signal.addEventListener('abort', () => {
      clearTimeout(timer)
      reject(signal.reason)
    })
  })

/** Uploads the file to VirusTotal if it doesn't know it yet, then waits for the result. */
export async function scanWithVirusTotal(file: Blob, signal: AbortSignal, onWaiting: () => void): Promise<ScanResult> {
  if (file.size > MAX_SCAN_BYTES) throw new TransferError(ERRORS.big)
  const first = await call('', file)
  if (first.done) return { sha256: first.sha256, ...first.stats }
  onWaiting()
  // Each check uses one of the site's few requests a minute, so they're spaced out.
  for (let attempt = 0; attempt < 10; attempt++) {
    await wait(attempt ? 30_000 : 20_000, signal)
    const next = await call(`?analysis=${encodeURIComponent(first.analysis)}`)
    if (next.done) return { sha256: first.sha256, ...next.stats }
  }
  throw new TransferError('VirusTotal is taking a long time. Open its report later to see the result.')
}
