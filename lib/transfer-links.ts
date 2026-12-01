import 'server-only'
import { createHash } from 'node:crypto'
import type { NeonQueryFunction } from '@neondatabase/serverless'
import { LINK_MINUTES } from '@/lib/file-transfer'

/*
 * Helps two browsers find each other for a direct file transfer. Files never
 * come here. The connection details do, but they are encrypted with a key
 * that is only in the link, so the server can't read or replace them.
 */

type Sql = NeonQueryFunction<false, false>
type Fields = Record<string, unknown>
export type TransferReply = { status: number; body: Record<string, unknown> }

/**
 * Open links keep the database awake, and the admin panel needs the same
 * database. Neon's free plan has about 400 hours a month at its smallest
 * size, so transfers stop at 300 hours in 31 days, counted in 10-minute slots.
 */
const SLOT_MS = 10 * 60 * 1000
const MAX_SLOTS = 300 * 6
/** Each open link also uses up to about 450 of Vercel's requests. */
const MAX_LINKS_PER_DAY = 50
const MAX_WAITING = 10

const ok = (body: Fields = {}): TransferReply => ({ status: 200, body })
const error = (status: number, code: string): TransferReply => ({ status, body: { error: code } })
const GONE = error(404, 'gone')

const sha256 = (text: string) => createHash('sha256').update(text).digest('hex')
const isId = (value: unknown): value is string => typeof value === 'string' && /^[\w-]{22}$/.test(value)
const isSecret = (value: unknown): value is string => typeof value === 'string' && /^[\w-]{43}$/.test(value)
const isSealed = (value: unknown): value is string =>
  typeof value === 'string' && /^[\w-]{40,16000}$/.test(value)

let checkedSlot = 0
let pausedUntil = 0

/** Counts this 10-minute slot, and says whether there's still time left to use. */
async function hasTimeLeft(sql: Sql): Promise<boolean> {
  const now = Date.now()
  if (now < pausedUntil) return false
  const slot = Math.floor(now / SLOT_MS)
  if (slot === checkedSlot) return true
  await sql`INSERT INTO transfer_usage (slot) VALUES (${slot}) ON CONFLICT DO NOTHING`
  const [{ used }] = await sql`
    SELECT count(*)::int AS used FROM transfer_usage WHERE slot > ${slot - 31 * 24 * 6}`
  if (used > MAX_SLOTS) {
    // Doesn't wake the database again for an hour.
    pausedUntil = now + 60 * 60 * 1000
    return false
  }
  checkedSlot = slot
  return true
}

async function create(sql: Sql, id: string, owner: string): Promise<TransferReply> {
  const slot = Math.floor(Date.now() / SLOT_MS)
  await sql`DELETE FROM transfer_links WHERE expires_at < now()`
  await sql`DELETE FROM transfer_usage WHERE slot < ${slot - 32 * 24 * 6}`
  // The counter goes up first, so links made at the same time can't pass the limit.
  await sql`
    INSERT INTO transfer_usage (slot, links) VALUES (${slot}, 1)
    ON CONFLICT (slot) DO UPDATE SET links = transfer_usage.links + 1`
  const [{ links }] = await sql`
    SELECT sum(links)::int AS links FROM transfer_usage WHERE slot > ${slot - 24 * 6}`
  if (links > MAX_LINKS_PER_DAY) {
    await sql`UPDATE transfer_usage SET links = links - 1 WHERE slot = ${slot}`
    return error(429, 'limit')
  }
  const made = await sql`
    INSERT INTO transfer_links (id, owner_hash, expires_at)
    VALUES (${id}, ${sha256(owner)}, now() + make_interval(mins => ${LINK_MINUTES}))
    ON CONFLICT DO NOTHING RETURNING id`
  return made.length ? ok() : error(409, 'bad')
}

/** The sender asks who wants to connect. */
async function poll(sql: Sql, id: string, owner: string): Promise<TransferReply> {
  const rows = await sql`
    WITH link AS (
      SELECT id FROM transfer_links
      WHERE id = ${id} AND owner_hash = ${sha256(owner)} AND expires_at > now()
    ), old AS (
      DELETE FROM transfer_requests
      WHERE link_id IN (SELECT id FROM link) AND created_at < now() - interval '2 minutes'
    )
    SELECT r.id, r.offer FROM link LEFT JOIN transfer_requests r
      ON r.link_id = link.id AND r.answer IS NULL AND r.created_at > now() - interval '1 minute'`
  if (!rows.length) return GONE
  return ok({ requests: rows.filter((r) => r.id).map((r) => ({ request: r.id, offer: r.offer })) })
}

async function answer(sql: Sql, id: string, owner: string, request: string, sealed: string): Promise<TransferReply> {
  const saved = await sql`
    UPDATE transfer_requests r SET answer = ${sealed} FROM transfer_links l
    WHERE r.id = ${request} AND r.answer IS NULL AND r.link_id = l.id
      AND l.id = ${id} AND l.owner_hash = ${sha256(owner)} AND l.expires_at > now()
    RETURNING r.id`
  return saved.length ? ok() : GONE
}

async function close(sql: Sql, id: string, owner: string): Promise<TransferReply> {
  await sql`DELETE FROM transfer_links WHERE id = ${id} AND owner_hash = ${sha256(owner)}`
  return ok()
}

/** Someone with the link asks to connect. */
async function request(sql: Sql, id: string, requestId: string, sealed: string): Promise<TransferReply> {
  const made = await sql`
    INSERT INTO transfer_requests (id, link_id, offer)
    SELECT ${requestId}, id, ${sealed} FROM transfer_links
    WHERE id = ${id} AND expires_at > now() AND (
      SELECT count(*) FROM transfer_requests
      WHERE link_id = ${id} AND created_at > now() - interval '1 minute'
    ) < ${MAX_WAITING}
    ON CONFLICT DO NOTHING RETURNING id`
  if (made.length) return ok()
  const link = await sql`SELECT 1 FROM transfer_links WHERE id = ${id} AND expires_at > now()`
  return link.length ? error(429, 'busy') : GONE
}

/** They ask whether the sender has answered. */
async function result(sql: Sql, id: string, requestId: string): Promise<TransferReply> {
  const [row] = await sql`
    SELECT r.answer FROM transfer_links l
    LEFT JOIN transfer_requests r ON r.link_id = l.id AND r.id = ${requestId}
    WHERE l.id = ${id} AND l.expires_at > now()`
  return row ? ok({ answer: row.answer }) : GONE
}

export async function handleTransfer(sql: Sql, fields: Fields): Promise<TransferReply> {
  const { action, id, owner, request: requestId, sealed } = fields
  const run = ((): (() => Promise<TransferReply>) | null => {
    if (!isId(id)) return null
    if (isSecret(owner)) {
      if (action === 'create') return () => create(sql, id, owner)
      if (action === 'poll') return () => poll(sql, id, owner)
      if (action === 'close') return () => close(sql, id, owner)
      if (action === 'answer' && isId(requestId) && isSealed(sealed)) {
        return () => answer(sql, id, owner, requestId, sealed)
      }
      return null
    }
    if (action === 'request' && isId(requestId) && isSealed(sealed)) {
      return () => request(sql, id, requestId, sealed)
    }
    if (action === 'result' && isId(requestId)) return () => result(sql, id, requestId)
    return null
  })()
  // Anything that isn't valid is refused before it reaches the database.
  if (!run) return error(400, 'bad')
  if (!(await hasTimeLeft(sql))) return error(429, 'limit')
  return run()
}
