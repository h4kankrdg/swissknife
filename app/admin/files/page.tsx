import type { Metadata } from 'next'
import Link from 'next/link'
import { requireAdmin } from '@/lib/admin-auth'
import { getSql } from '@/lib/db'
import { formatBytes } from '@/lib/format'
import { deleteFileAction, unblockFileAction } from '@/app/admin/actions'
import { btnSecondary } from '@/lib/ui'

export const metadata: Metadata = { title: 'Shared files' }
export const dynamic = 'force-dynamic'

interface FileRow {
  id: string
  size: string
  status: 'reserved' | 'ready' | 'blocked'
  downloads: number
  reports: number
  reasons: string[]
  created_at: string
  expires_at: string
}

const REASONS: Record<string, string> = {
  malware: 'virus or harmful software',
  illegal: 'illegal or abusive',
  copyright: 'copyright',
  other: 'something else',
}

function summary(reasons: string[]) {
  const counts = new Map<string, number>()
  for (const r of reasons) counts.set(r, (counts.get(r) ?? 0) + 1)
  return [...counts].map(([r, n]) => `${REASONS[r] ?? r} (${n})`).join(', ')
}

const when = (date: string) => new Date(date).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })

export default async function FilesPage() {
  await requireAdmin()
  const sql = getSql()
  const rows = sql
    ? ((await sql`
        SELECT id, size, status, downloads, reports, reasons, created_at, expires_at
        FROM shared_files WHERE expires_at > now()
        ORDER BY reports DESC, created_at DESC LIMIT 200`) as FileRow[])
    : null

  return (
    <>
      <Link href="/admin" className="text-sm font-medium text-muted-foreground hover:text-primary hover:underline">
        ← All tools
      </Link>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight text-foreground">Shared files</h1>
      <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
        Files are encrypted in people&apos;s browsers, so nobody here can open them, and their names
        stay private. After 3 reports, a file is blocked until you delete or unblock it. If a file
        is reported as illegal, delete it. Files are deleted automatically after 7 days.
      </p>

      {!rows ? (
        <p role="alert" className="mt-4 text-sm text-destructive">The database isn&apos;t available.</p>
      ) : rows.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">No shared files right now.</p>
      ) : (
        <ul className="mt-6 divide-y divide-border rounded-lg border border-border bg-card">
          {rows.map((file) => (
            <li key={file.id} className="space-y-2 px-4 py-3 text-sm">
              <p className="font-mono text-xs text-muted-foreground">{file.id}</p>
              <p className="text-foreground">
                {formatBytes(Number(file.size))} · {file.status === 'reserved' ? 'uploading' : file.status} ·{' '}
                {file.downloads} downloads · uploaded {when(file.created_at)} · deleted {when(file.expires_at)}
              </p>
              {file.reports > 0 && (
                <p className="font-medium text-destructive">
                  {file.reports} {file.reports === 1 ? 'report' : 'reports'}: {summary(file.reasons)}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                <form action={deleteFileAction}>
                  <input type="hidden" name="id" value={file.id} />
                  <button type="submit" className={btnSecondary}>
                    Delete now
                  </button>
                </form>
                {file.status === 'blocked' && (
                  <form action={unblockFileAction}>
                    <input type="hidden" name="id" value={file.id} />
                    <button type="submit" className={btnSecondary}>
                      Unblock and clear reports
                    </button>
                  </form>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
