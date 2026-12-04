import { getSql } from '@/lib/db'
import { createRateLimiter } from '@/lib/feedback'
import { handleFiles } from '@/lib/stored-files'

const MAX_BODY = 5_000

// Each server keeps these counts only in its memory.
const allowAny = createRateLimiter(120, 60 * 1000)
const allowUploads = createRateLimiter(5, 60 * 60 * 1000)
const allowReports = createRateLimiter(10, 60 * 60 * 1000)

function reply(status: number, body: Record<string, unknown>) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
}

/** Shared files' details. The files themselves are in Vercel Blob. See lib/stored-files.ts. */
export async function POST(req: Request) {
  // Other websites can't use this from their visitors' browsers.
  const origin = req.headers.get('origin')
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== req.headers.get('host')) {
    return reply(403, { error: 'bad' })
  }
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  if (!allowAny(ip)) return reply(429, { error: 'busy' })

  let fields: unknown
  try {
    const text = await req.text()
    if (text.length > MAX_BODY) return reply(413, { error: 'bad' })
    fields = JSON.parse(text)
  } catch {
    return reply(400, { error: 'bad' })
  }
  if (typeof fields !== 'object' || fields === null) return reply(400, { error: 'bad' })

  const { action } = fields as Record<string, unknown>
  if ((action === 'reserve' && !allowUploads(ip)) || (action === 'report' && !allowReports(ip))) {
    return reply(429, { error: 'busy' })
  }
  const sql = getSql()
  if (!sql || !process.env.BLOB_READ_WRITE_TOKEN) return reply(503, { error: 'unavailable' })
  try {
    const { status, body } = await handleFiles(sql, fields as Record<string, unknown>)
    return reply(status, body)
  } catch (e) {
    // Only the kind of error is logged, never what was sent.
    console.error('Shared file request failed:', e instanceof Error ? e.name : 'unknown error')
    return reply(503, { error: 'unavailable' })
  }
}
