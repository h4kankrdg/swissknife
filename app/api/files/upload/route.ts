import { handleUpload, type HandleUploadBody } from '@vercel/blob/client'
import { getSql } from '@/lib/db'
import { allowUpload } from '@/lib/stored-files'

/**
 * Gives a browser permission to upload one reserved file straight to
 * Vercel Blob, for that exact address and size only.
 */
export async function POST(req: Request) {
  const origin = req.headers.get('origin')
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== req.headers.get('host')) {
    return Response.json({ error: 'bad' }, { status: 403 })
  }
  const sql = getSql()
  if (!sql || !process.env.BLOB_READ_WRITE_TOKEN) return Response.json({ error: 'unavailable' }, { status: 503 })
  let body: HandleUploadBody
  try {
    body = (await req.json()) as HandleUploadBody
  } catch {
    return Response.json({ error: 'bad' }, { status: 400 })
  }
  // Only permission requests. Vercel's "upload finished" messages aren't used.
  if (body?.type !== 'blob.generate-client-token') return Response.json({ error: 'bad' }, { status: 400 })
  try {
    const result = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: (pathname, payload) => allowUpload(sql, pathname, payload),
    })
    return Response.json(result, { headers: { 'Cache-Control': 'no-store' } })
  } catch (e) {
    const refused = e instanceof Error && e.message === 'Not allowed'
    if (!refused) console.error('Upload permission failed:', e instanceof Error ? e.name : 'unknown error')
    return Response.json({ error: refused ? 'bad' : 'unavailable' }, { status: refused ? 403 : 503 })
  }
}
