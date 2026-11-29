import type { Metadata } from 'next'
import Link from 'next/link'
import { requireAdmin } from '@/lib/admin-auth'
import { getSql } from '@/lib/db'
import { DEFAULT_DISPLAY, getAllTools, loadDisplaySettings } from '@/lib/tool-content'
import type { DisplaySettings } from '@/lib/display-settings'
import { resetDisplayAction, restoreDisplayAction } from '@/app/admin/actions'
import { DisplayEditor } from '@/components/admin/display-editor'
import { btnSecondary } from '@/lib/ui'

export const metadata: Metadata = { title: 'Visibility and Popular' }
export const dynamic = 'force-dynamic'

interface HistoryRow {
  id: string
  hidden: string[] | null
  popular: string[] | null
  action: 'edit' | 'restore' | 'reset'
  changed_at: string
  changed_by: string
}

const ACTION_LABELS = { edit: 'Changed', restore: 'Restored', reset: 'Reset to original' }

async function loadPage(): Promise<{ settings: DisplaySettings; history: HistoryRow[] } | null> {
  const sql = getSql()
  if (!sql) return null
  try {
    const [settings, history] = await Promise.all([
      loadDisplaySettings(),
      sql`SELECT id, hidden, popular, action, changed_at, changed_by
          FROM display_settings_history ORDER BY changed_at DESC, id DESC LIMIT 50`,
    ])
    return { settings, history: history as HistoryRow[] }
  } catch (e) {
    console.error('Swiss Knife: could not load the display settings page', e instanceof Error ? e.message : e)
    return null
  }
}

export default async function DisplayPage() {
  await requireAdmin()
  const [page, tools] = await Promise.all([loadPage(), getAllTools()])

  const names = new Map(tools.map((t) => [t.id, t.name]))
  const list = (ids: string[]) => ids.map((id) => names.get(id) ?? id).join(', ') || 'none'

  return (
    <>
      <Link href="/admin" className="text-sm font-medium text-muted-foreground hover:text-primary hover:underline">
        ← All tools
      </Link>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight text-foreground">
        Visibility and Popular tools
      </h1>

      {!page ? (
        // Never show defaults here: saving them would unhide every tool.
        <p role="alert" className="mt-4 text-sm text-destructive">
          The saved settings could not be loaded, so they cannot be changed right now. Nothing has
          been changed. Reload the page to try again.
        </p>
      ) : (
        <>
          <div className="mt-6">
            <DisplayEditor
              tools={tools.map((t) => ({ id: t.id, name: t.name, available: t.status === 'available' }))}
              hidden={page.settings.hidden}
              popular={page.settings.popular}
            />
          </div>

          {(page.settings.hidden.length > 0 ||
            page.settings.popular.join() !== DEFAULT_DISPLAY.popular.join()) && (
            <form action={resetDisplayAction} className="mt-6">
              <button type="submit" className={btnSecondary}>
                Reset to original
              </button>
              <p className="mt-2 text-sm text-muted-foreground">
                Shows every tool and restores the original Popular list. You can undo this below.
              </p>
            </form>
          )}

          <section className="mt-10" aria-labelledby="history-heading">
            <h2 id="history-heading" className="text-lg font-semibold text-foreground">
              History
            </h2>
            {page.history.length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">
                No changes yet. Every tool is shown, with the original Popular list.
              </p>
            ) : (
              <ol className="mt-3 space-y-2">
                {page.history.map((h, i) => (
                  <li
                    key={h.id}
                    className="flex flex-wrap items-start justify-between gap-3 rounded-md border border-border bg-card px-3 py-2.5"
                  >
                    <div className="min-w-0 flex-1 text-sm">
                      <p className="font-medium text-foreground">
                        {ACTION_LABELS[h.action]}
                        {i === 0 && (
                          <span className="ml-2 text-xs font-normal text-muted-foreground">(current)</span>
                        )}
                      </p>
                      <p className="break-words text-xs text-muted-foreground">
                        {new Date(h.changed_at).toLocaleString('en-GB', { timeZone: 'UTC' })} UTC · {h.changed_by}
                      </p>
                      {h.hidden !== null && h.popular !== null && (
                        <p className="mt-1 break-words text-muted-foreground">
                          <span className="text-foreground">Hidden:</span> {list(h.hidden)}
                          <br />
                          <span className="text-foreground">Popular:</span> {list(h.popular)}
                        </p>
                      )}
                    </div>
                    {i > 0 && (
                      <form action={restoreDisplayAction}>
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
      )}
    </>
  )
}
