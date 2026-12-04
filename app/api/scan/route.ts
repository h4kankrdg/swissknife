import { createRateLimiter } from '@/lib/feedback'
import { MAX_SCAN_BYTES, checkScan, scanFile, scanningEnabled } from '@/lib/virustotal'

// Each server keeps these counts only in its memory.
const allowScans = createRateLimiter(5, 10 * 60 * 1000)
const allowChecks = createRateLimiter(30, 10 * 60 * 1000)

function reply(status: number, body: Record<string, unknown>) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
}

function fromThisSite(req: Request) {
  const origin = req.headers.get('origin')
  return !!origin && URL.canParse(origin) && new URL(origin).host === req.headers.get('host')
}

/** Whether scanning is set up, so the page knows whether to offer it. */
export function GET() {
  return reply(200, { enabled: scanningEnabled() })
}

/**
 * Scans a file with VirusTotal (the file is the body), or checks a scan
 * (?analysis=). See lib/virustotal.ts.
 */
export async function POST(req: Request) {
  if (!fromThisSite(req)) return reply(403, { error: 'bad' })
  if (!scanningEnabled()) return reply(503, { error: 'off' })
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  const analysis = new URL(req.url).searchParams.get('analysis')
  try {
    if (analysis !== null) {
      if (!allowChecks(ip)) return reply(429, { error: 'busy' })
      const { status, body } = await checkScan(analysis)
      return reply(status, body)
    }
    if (Number(req.headers.get('content-length')) > MAX_SCAN_BYTES) return reply(413, { error: 'big' })
    if (!allowScans(ip)) return reply(429, { error: 'busy' })
    const bytes = new Uint8Array(await req.arrayBuffer())
    if (bytes.byteLength > MAX_SCAN_BYTES) return reply(413, { error: 'big' })
    const { status, body } = await scanFile(bytes)
    return reply(status, body)
  } catch (e) {
    // Only the kind of error is logged, never the file.
    console.error('Virus scan failed:', e instanceof Error ? e.name : 'unknown error')
    return reply(503, { error: 'unavailable' })
  }
}
