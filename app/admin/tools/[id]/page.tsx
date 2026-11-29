import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireAdmin } from '@/lib/admin-auth'
import { getSql } from '@/lib/db'
import { getAllTools } from '@/lib/tool-content'
import { getTool } from '@/lib/tools'
import { resetToolAction, restoreVersionAction } from '@/app/admin/actions'
import { ToolEditor } from '@/components/admin/tool-editor'
import { btnSecondary } from '@/lib/ui'

export const metadata: Metadata = { title: 'Edit tool' }
export const dynamic = 'force-dynamic'

interface HistoryRow {
  id: string
  name: string | null
  description: string | null
  action: 'edit' | 'restore' | 'reset'
  changed_at: string
  changed_by: string
}

const ACTION_LABELS = { edit: 'Edited', restore: 'Restored', reset: 'Reset to original' }

export default async function EditToolPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin()
  const { id } = await params
  const builtIn = getTool(id)
  const tool = (await getAllTools()).find((t) => t.id === id)
  if (!builtIn || !tool) notFound()

  const sql = getSql()
  const history = sql
    ? ((await sql`
        SELECT id, name, description, action, changed_at, changed_by
        FROM tool_content_history WHERE tool_id = ${id}
        ORDER BY changed_at DESC, id DESC LIMIT 50`) as HistoryRow[])
    : []
  const isEdited = tool.name !== builtIn.name || tool.description !== builtIn.description ||
    tool.aliases.join('\n') !== builtIn.aliases.join('\n')

  return (
    <>
      <Link href="/admin" className="text-sm font-medium text-muted-foreground hover:text-primary hover:underline">
        ← All tools
      </Link>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight text-foreground">Edit: {tool.name}</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Public page:{' '}
        <Link href={`/tools/${id}`} className="text-primary hover:underline">
          /tools/{id}
        </Link>
      </p>

      <div className="mt-6">
        <ToolEditor
          toolId={id}
          name={tool.name}
          description={tool.description}
          aliases={tool.aliases}
        />
      </div>

      {isEdited && (
        <form action={resetToolAction} className="mt-6">
          <input type="hidden" name="toolId" value={id} />
          <button type="submit" className={btnSecondary}>
            Reset to original text
          </button>
        </form>
      )}

      <section className="mt-10" aria-labelledby="history-heading">
        <h2 id="history-heading" className="text-lg font-semibold text-foreground">
          History
        </h2>
        {history.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No changes yet. The tool uses its original text.</p>
        ) : (
          <ol className="mt-3 space-y-2">
            {history.map((h, i) => (
              <li key={h.id} className="flex flex-wrap items-start justify-between gap-3 rounded-md border border-border bg-card px-3 py-2.5">
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-medium text-foreground">
                    {ACTION_LABELS[h.action]}
                    {i === 0 && <span className="ml-2 text-xs font-normal text-muted-foreground">(current)</span>}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(h.changed_at).toLocaleString('en-GB', { timeZone: 'UTC' })} UTC · {h.changed_by}
                  </p>
                  {h.name !== null && (
                    <p className="mt-1 break-words text-muted-foreground">
                      <span className="text-foreground">{h.name}</span>: {h.description}
                    </p>
                  )}
                </div>
                {i > 0 && (
                  <form action={restoreVersionAction}>
                    <input type="hidden" name="toolId" value={id} />
                    <input type="hidden" name="historyId" value={h.id} />
                    <button type="submit" className="text-sm font-medium text-primary hover:underline">
                      Restore this version
                    </button>
                  </form>
                )}
              </li>
            ))}
          </ol>
        )}
      </section>
    </>
  )
}
