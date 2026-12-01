import { getSql } from '@/lib/db'
import { createRateLimiter } from '@/lib/feedback'
import { handleTransfer } from '@/lib/transfer-links'

const MAX_BODY = 20_000

// Each server keeps these counts only in its memory.
const allowAny = createRateLimiter(200, 60 * 1000)
const allowLinks = createRateLimiter(10, 10 * 60 * 1000)
const allowRequests = createRateLimiter(30, 10 * 60 * 1000)

function reply(status: number, body: Record<string, unknown>) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
}

/** Passes encrypted connection details between two browsers. See lib/transfer-links.ts. */
export async function POST(req: Request) {
  // Other websites can't use this from their visitors' browsers.
  const origin = req.headers.get('origin')
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== req.headers.get('host')) {
    return reply(403, { error: 'bad' })
  }
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  if (!allowAny(ip)) return reply(429, { error: 'busy' })

  if (Number(req.headers.get('content-length')) > MAX_BODY) return reply(413, { error: 'bad' })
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
  if ((action === 'create' && !allowLinks(ip)) || (action === 'request' && !allowRequests(ip))) {
    return reply(429, { error: 'busy' })
  }

  const sql = getSql()
  if (!sql) return reply(503, { error: 'unavailable' })
  try {
    const { status, body } = await handleTransfer(sql, fields as Record<string, unknown>)
    return reply(status, body)
  } catch (e) {
    // Only the kind of error is logged, never what was sent.
    console.error('Transfer request failed:', e instanceof Error ? e.name : 'unknown error')
    return reply(503, { error: 'unavailable' })
  }
}
