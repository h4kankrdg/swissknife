import type { Metadata } from 'next'
import Link from 'next/link'
import { requireAdmin } from '@/lib/admin-auth'
import { getSql } from '@/lib/db'
import { getAllTools, getTools } from '@/lib/tool-content'
import { signOutAction } from '@/app/admin/actions'
import { btnGhost, btnSecondary } from '@/lib/ui'

export const metadata: Metadata = { title: 'Tools' }
export const dynamic = 'force-dynamic'

function Badge({ children }: { children: string }) {
  return (
    <span className="rounded-full border border-border bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
      {children}
    </span>
  )
}

export default async function AdminHomePage() {
  const admin = await requireAdmin()
  const [tools, visible] = await Promise.all([getAllTools(), getTools()])
  const visibleIds = new Set(visible.map((t) => t.id))
  const sql = getSql()
  const edited = new Set(
    sql ? ((await sql`SELECT tool_id FROM tool_content`) as { tool_id: string }[]).map((r) => r.tool_id) : [],
  )

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Admin: tools</h1>
          <p className="mt-1 text-sm text-muted-foreground">Signed in as {admin}</p>
        </div>
        <form action={signOutAction}>
          <button type="submit" className={btnGhost}>
            Sign out
          </button>
        </form>
      </div>

      <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
        Choose a tool to change its name, description or search words. Saved changes appear on the
        site right away, and every change can be undone from its history.
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        <Link href="/admin/display" className={btnSecondary}>
          Hide tools and choose Popular
        </Link>
        <Link href="/admin/files" className={btnSecondary}>
          Shared files and reports
        </Link>
      </div>

      <ul className="mt-6 divide-y divide-border rounded-lg border border-border bg-card">
        {tools.map((tool) => (
          <li key={tool.id}>
            <Link
              href={`/admin/tools/${tool.id}`}
              className="flex items-start justify-between gap-3 px-4 py-3 hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span>
                <span className="block text-[15px] font-medium text-foreground">{tool.name}</span>
                <span className="block text-sm text-muted-foreground">{tool.description}</span>
              </span>
              <span className="flex shrink-0 gap-1.5">
                {!visibleIds.has(tool.id) && <Badge>Hidden</Badge>}
                {edited.has(tool.id) && <Badge>Edited</Badge>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
