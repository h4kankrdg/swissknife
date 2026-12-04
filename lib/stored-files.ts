import 'server-only'
import { createHash } from 'node:crypto'
import { del, head } from '@vercel/blob'
import type { NeonQueryFunction } from '@neondatabase/serverless'
import { adminEmails } from '@/lib/admin-auth'
import { sendEmail } from '@/lib/email'
import { formatBytes } from '@/lib/format'
import { MAX_STORED_BYTES, STORED_DAYS, encryptedSize } from '@/lib/shared-file-format'
import { SITE_URL } from '@/lib/site'

/*
 * Files people upload to share by link. Browsers encrypt them first, with
 * a key that is only in the link, so the site and Vercel can't open them.
 * They are stored in Vercel Blob, and Blob deletes them after 7 days.
 *
 * Vercel Blob's free plan has 1 GB of storage, 10 GB of downloads and 2,000
 * advanced operations a month. Going over blocks Blob for 30 days, so the
 * limits below stay under those. Each upload uses 2 advanced operations: the
 * upload, and the automatic deletion.
 */
const STORAGE_LIMIT = 900 * 1024 ** 2
const UPLOADS_PER_DAY = 30
const DOWNLOAD_LIMIT = 8 * 1024 ** 3 // In 30 days. Blob's own limit is 10 GB a month.
/** After this many reports, a file can't be downloaded until an admin checks it. */
const REPORTS_TO_BLOCK = 3
const RESERVED_MINUTES = 30

type Sql = NeonQueryFunction<false, false>
type Fields = Record<string, unknown>
export type FileReply = { status: number; body: Record<string, unknown> }

export const REPORT_REASONS = ['malware', 'illegal', 'copyright', 'other'] as const
type Reason = (typeof REPORT_REASONS)[number]

const ok = (body: Fields = {}): FileReply => ({ status: 200, body })
const error = (status: number, code: string): FileReply => ({ status, body: { error: code } })
const GONE = error(404, 'gone')

const sha256 = (text: string) => createHash('sha256').update(text).digest('hex')
export const isId = (value: unknown): value is string => typeof value === 'string' && /^[\w-]{22}$/.test(value)
const isSecret = (value: unknown): value is string => typeof value === 'string' && /^[\w-]{43}$/.test(value)
const isSealed = (value: unknown): value is string => typeof value === 'string' && /^[\w-]{40,2000}$/.test(value)
const isReason = (value: unknown): value is Reason => REPORT_REASONS.includes(value as Reason)

/** Where a file is in the store. Only the server decides this. */
export const blobPath = (id: string) => `files/${id}/data`

/** Deletes files from the store. A file that is already gone is fine. */
async function deleteBlobs(ids: string[]) {
  if (ids.length) await del(ids.map(blobPath))
}

/**
 * Removes expired files and uploads that never finished. Blob deletes old
 * files by itself; this only tidies the database and frees reserved space.
 */
async function tidy(sql: Sql) {
  const unfinished = (await sql`
    DELETE FROM shared_files
    WHERE status = 'reserved' AND created_at < now() - make_interval(mins => ${RESERVED_MINUTES})
    RETURNING id`) as { id: string }[]
  // An upload may have arrived without being finished.
  await deleteBlobs(unfinished.map((r) => r.id))
  await sql`DELETE FROM shared_files WHERE status <> 'reserved' AND expires_at < now()`
  await sql`DELETE FROM shared_file_usage WHERE day < current_date - 31`
}

async function reserve(sql: Sql, id: string, owner: string, size: unknown, meta: string): Promise<FileReply> {
  if (!Number.isSafeInteger(size) || Number(size) < encryptedSize(0) || Number(size) > encryptedSize(MAX_STORED_BYTES)) {
    return error(400, 'bad')
  }
  await tidy(sql)
  // The counter goes up first, so uploads at the same time can't pass the limit.
  const [{ uploads }] = await sql`
    INSERT INTO shared_file_usage (day, uploads) VALUES (current_date, 1)
    ON CONFLICT (day) DO UPDATE SET uploads = shared_file_usage.uploads + 1
    RETURNING uploads`
  const made = await sql`
    INSERT INTO shared_files (id, owner_hash, size, meta, status, expires_at)
    SELECT ${id}, ${sha256(owner)}, ${size}, ${meta}, 'reserved',
           now() + make_interval(mins => ${RESERVED_MINUTES})
    WHERE ${uploads} <= ${UPLOADS_PER_DAY}
      AND (SELECT coalesce(sum(size), 0) FROM shared_files) + ${size} <= ${STORAGE_LIMIT}
    ON CONFLICT DO NOTHING RETURNING id`
  if (made.length) return ok()
  await sql`UPDATE shared_file_usage SET uploads = uploads - 1 WHERE day = current_date`
  return error(429, uploads > UPLOADS_PER_DAY ? 'limit' : 'full')
}

/** Checks an upload before Vercel Blob is allowed to take it. */
export async function allowUpload(sql: Sql, pathname: string, payload: string | null) {
  let fields: Fields = {}
  try {
    fields = JSON.parse(payload ?? '{}')
  } catch {}
  const { id, owner } = fields
  if (!isId(id) || !isSecret(owner) || pathname !== blobPath(id)) throw new Error('Not allowed')
  const [row] = await sql`
    SELECT size FROM shared_files
    WHERE id = ${id} AND owner_hash = ${sha256(owner)} AND status = 'reserved' AND expires_at > now()`
  if (!row) throw new Error('Not allowed')
  return {
    allowedContentTypes: ['application/octet-stream'],
    maximumSizeInBytes: Number(row.size),
    addRandomSuffix: false,
    allowOverwrite: false,
    // Blob deletes it by itself. The database stops offering it a little earlier.
    ttlDays: STORED_DAYS,
    validUntil: Date.now() + 15 * 60 * 1000,
    // Deleted files can stay in Vercel's cache for this long, but only encrypted.
    cacheControlMaxAge: 60 * 60,
  }
}

async function finish(sql: Sql, id: string, owner: string): Promise<FileReply> {
  const [row] = await sql`
    SELECT size FROM shared_files
    WHERE id = ${id} AND owner_hash = ${sha256(owner)} AND status = 'reserved'`
  if (!row) return GONE
  let stored
  try {
    stored = await head(blobPath(id))
  } catch {
    return error(409, 'missing')
  }
  // Blob already refuses bigger files, but this is checked again.
  if (stored.size > Number(row.size) || stored.size < encryptedSize(0)) {
    await deleteBlobs([id])
    await sql`DELETE FROM shared_files WHERE id = ${id}`
    return error(400, 'bad')
  }
  const [saved] = await sql`
    UPDATE shared_files
    SET status = 'ready', size = ${stored.size}, url = ${stored.url},
        expires_at = now() + make_interval(days => ${STORED_DAYS}) - interval '1 hour'
    WHERE id = ${id} AND status = 'reserved'
    RETURNING expires_at`
  return saved ? ok({ expiresAt: saved.expires_at }) : GONE
}

/** What someone with the link sees before downloading. */
async function info(sql: Sql, id: string): Promise<FileReply> {
  const [row] = await sql`
    SELECT meta, size, expires_at, status FROM shared_files
    WHERE id = ${id} AND status IN ('ready', 'blocked') AND expires_at > now()`
  if (!row) return GONE
  if (row.status === 'blocked') return error(403, 'blocked')
  return ok({ meta: row.meta, size: Number(row.size), expiresAt: row.expires_at })
}

async function download(sql: Sql, id: string): Promise<FileReply> {
  const [row] = await sql`
    SELECT url, size, status FROM shared_files
    WHERE id = ${id} AND status IN ('ready', 'blocked') AND expires_at > now()`
  if (!row) return GONE
  if (row.status === 'blocked') return error(403, 'blocked')
  const size = Number(row.size)
  const [{ used }] = await sql`
    SELECT coalesce(sum(downloaded), 0)::bigint AS used FROM shared_file_usage
    WHERE day > current_date - 30`
  if (Number(used) + size > DOWNLOAD_LIMIT) return error(429, 'limit')
  await sql`
    INSERT INTO shared_file_usage (day, downloaded) VALUES (current_date, ${size})
    ON CONFLICT (day) DO UPDATE SET downloaded = shared_file_usage.downloaded + ${size}`
  await sql`UPDATE shared_files SET downloads = downloads + 1 WHERE id = ${id}`
  return ok({ url: row.url })
}

const REASON_NAMES: Record<Reason, string> = {
  malware: 'virus or harmful software',
  illegal: 'illegal or abusive',
  copyright: 'copyright',
  other: 'something else',
}

/** The email admins get when a file is blocked. Files are encrypted, so it can't name them. */
export function blockedEmail(file: { id: string; size: number; reasons: string[]; createdAt: Date }) {
  const counts = new Map<string, number>()
  for (const r of file.reasons) counts.set(r, (counts.get(r) ?? 0) + 1)
  // The most common reason first.
  const reasons = [...counts].sort((x, y) => y[1] - x[1]).map(([r, n]) => `${REASON_NAMES[r as Reason] ?? r} (${n})`).join(', ')
  return {
    subject: 'Swiss Knife: a shared file was blocked after reports',
    text: [
      `A shared file was blocked after ${file.reasons.length} reports. Nobody can download it until you delete or unblock it.`,
      '',
      `File ID: ${file.id}`,
      `Size: ${formatBytes(file.size)}`,
      `Uploaded: ${file.createdAt.toUTCString()}`,
      `Reasons: ${reasons}`,
      '',
      `Review it here: ${SITE_URL}/admin/files`,
      '',
      'The file is encrypted, so its name and contents can’t be shown. If a report says it’s illegal, delete it.',
    ].join('\n'),
  }
}

async function report(sql: Sql, id: string, reason: Reason): Promise<FileReply> {
  const [row] = await sql`
    WITH before AS (SELECT status FROM shared_files WHERE id = ${id})
    UPDATE shared_files
    SET reports = reports + 1, reasons = array_append(reasons, ${reason}),
        status = CASE WHEN reports + 1 >= ${REPORTS_TO_BLOCK} AND status = 'ready' THEN 'blocked' ELSE status END
    WHERE id = ${id} AND status IN ('ready', 'blocked') AND expires_at > now()
    RETURNING status, size, reasons, created_at, (SELECT status FROM before) AS was`
  if (!row) return GONE
  // Only once: when this report blocks the file.
  if (row.status === 'blocked' && row.was === 'ready') {
    const email = blockedEmail({ id, size: Number(row.size), reasons: row.reasons, createdAt: new Date(row.created_at) })
    // A failed email doesn't undo the report. The file is still on the admin page.
    await Promise.all([...adminEmails()].map((to) => sendEmail({ to, ...email }))).catch(() => {})
  }
  return ok()
}

/** The person who uploaded a file deletes it. */
async function remove(sql: Sql, id: string, owner: string): Promise<FileReply> {
  const [row] = await sql`
    DELETE FROM shared_files WHERE id = ${id} AND owner_hash = ${sha256(owner)} RETURNING id`
  if (!row) return GONE
  await deleteBlobs([id])
  return ok()
}

/** An admin deletes a file. */
export async function removeFile(sql: Sql, id: string) {
  await sql`DELETE FROM shared_files WHERE id = ${id}`
  await deleteBlobs([id])
}

export async function handleFiles(sql: Sql, fields: Fields): Promise<FileReply> {
  const { action, id, owner, size, meta, reason } = fields
  if (!isId(id)) return error(400, 'bad')
  if (isSecret(owner)) {
    if (action === 'reserve' && isSealed(meta)) return reserve(sql, id, owner, size, meta)
    if (action === 'finish') return finish(sql, id, owner)
    if (action === 'delete') return remove(sql, id, owner)
    return error(400, 'bad')
  }
  if (action === 'info') return info(sql, id)
  if (action === 'download') return download(sql, id)
  if (action === 'report' && isReason(reason)) return report(sql, id, reason)
  return error(400, 'bad')
}
