'use client'

import { useActionState, useEffect, useState } from 'react'
import { saveDisplayAction, type FormState } from '@/app/admin/actions'
import { btnPrimary } from '@/lib/ui'
import { cn } from '@/lib/utils'

const initial: FormState = { status: 'idle', message: '' }

const iconBtn =
  'inline-flex size-9 items-center justify-center rounded-md border border-border bg-background text-foreground hover:bg-muted disabled:pointer-events-none disabled:opacity-40'

export interface DisplayTool {
  id: string
  name: string
  /** False for tools that are not built yet; those are never Popular. */
  available: boolean
}

function Icon({ d }: { d: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={d} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const sameSet = (a: string[], b: string[]) => [...a].sort().join() === [...b].sort().join()

export function DisplayEditor({
  tools,
  hidden: savedHidden,
  popular: savedPopular,
}: {
  tools: DisplayTool[]
  hidden: string[]
  popular: string[]
}) {
  const [state, action, pending] = useActionState(saveDisplayAction, initial)
  const [hidden, setHidden] = useState(savedHidden)
  const [popular, setPopular] = useState(savedPopular)

  // Show the saved settings when they change (after Save, Restore or Reset).
  const savedHiddenKey = savedHidden.join()
  const savedPopularKey = savedPopular.join()
  useEffect(() => {
    setHidden(savedHiddenKey ? savedHiddenKey.split(',') : [])
    setPopular(savedPopularKey ? savedPopularKey.split(',') : [])
  }, [savedHiddenKey, savedPopularKey])

  const unsaved = !sameSet(hidden, savedHidden) || popular.join() !== savedPopularKey
  const byId = new Map(tools.map((t) => [t.id, t]))
  const addable = tools.filter((t) => t.available && !popular.includes(t.id))

  function toggle(id: string) {
    setHidden((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  function move(index: number, delta: number) {
    setPopular((prev) => {
      const next = [...prev]
      const [id] = next.splice(index, 1)
      next.splice(index + delta, 0, id)
      return next
    })
  }

  return (
    <form action={action} className="space-y-10">
      {hidden.map((id) => (
        <input key={id} type="hidden" name="hidden" value={id} />
      ))}
      {popular.map((id) => (
        <input key={id} type="hidden" name="popular" value={id} />
      ))}

      <section aria-labelledby="visibility-heading">
        <h2 id="visibility-heading" className="text-lg font-semibold text-foreground">
          Show or hide tools
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          A hidden tool disappears from the whole site, and its page shows &ldquo;not found&rdquo;.
          Nothing is deleted.
        </p>
        <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-card">
          {tools.map((tool) => {
            const shown = !hidden.includes(tool.id)
            return (
              <li key={tool.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                <span
                  className={cn(
                    'text-[15px] font-medium',
                    shown ? 'text-foreground' : 'text-muted-foreground line-through',
                  )}
                >
                  {tool.name}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={shown}
                  aria-label={`Show ${tool.name} on the site`}
                  disabled={pending}
                  onClick={() => toggle(tool.id)}
                  className="inline-flex shrink-0 items-center gap-2 rounded-md px-2 py-1.5 text-sm text-foreground hover:bg-muted disabled:opacity-50"
                >
                  <span aria-hidden="true">{shown ? 'Shown' : 'Hidden'}</span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'flex h-5 w-9 items-center rounded-full border p-0.5 transition-colors',
                      shown ? 'justify-end border-foreground bg-foreground' : 'justify-start border-muted-foreground bg-background',
                    )}
                  >
                    <span className={cn('size-3.5 rounded-full', shown ? 'bg-background' : 'bg-muted-foreground')} />
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      <section aria-labelledby="popular-editor-heading">
        <h2 id="popular-editor-heading" className="text-lg font-semibold text-foreground">
          Popular tools
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Shown first on the homepage, in this order. The other tools come after them. With no tools here, there is no Popular section.
        </p>

        {popular.length > 0 ? (
          <ol className="mt-3 space-y-2">
            {popular.map((id, index) => {
              const tool = byId.get(id)
              if (!tool) return null
              const note = hidden.includes(id)
                ? 'Hidden, so not on the homepage until you show it'
                : !tool.available
                  ? 'Not built yet, so not on the homepage'
                  : null
              return (
                <li
                  key={id}
                  className="flex items-center gap-3 rounded-md border border-border bg-card px-3 py-2"
                >
                  <span className="w-6 shrink-0 text-right text-sm text-muted-foreground">{index + 1}.</span>
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm font-medium text-foreground">{tool.name}</p>
                    {note && <p className="text-xs text-muted-foreground">{note}</p>}
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      className={iconBtn}
                      disabled={index === 0 || pending}
                      onClick={() => move(index, -1)}
                      aria-label={`Move ${tool.name} up`}
                    >
                      <Icon d="M6 15l6-6 6 6" />
                    </button>
                    <button
                      type="button"
                      className={iconBtn}
                      disabled={index === popular.length - 1 || pending}
                      onClick={() => move(index, 1)}
                      aria-label={`Move ${tool.name} down`}
                    >
                      <Icon d="M6 9l6 6 6-6" />
                    </button>
                    <button
                      type="button"
                      className={iconBtn}
                      disabled={pending}
                      onClick={() => setPopular((prev) => prev.filter((x) => x !== id))}
                      aria-label={`Remove ${tool.name} from Popular`}
                    >
                      <Icon d="M6 6l12 12M18 6L6 18" />
                    </button>
                  </div>
                </li>
              )
            })}
          </ol>
        ) : (
          <p className="mt-3 rounded-md border border-border bg-muted/40 p-3 text-sm text-muted-foreground">
            No Popular tools chosen.
          </p>
        )}

        {addable.length > 0 && (
          <div className="mt-4">
            <h3 className="text-sm font-medium text-foreground">Add to Popular</h3>
            <ul className="mt-2 flex flex-wrap gap-2">
              {addable.map((tool) => (
                <li key={tool.id}>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => setPopular((prev) => [...prev, tool.id])}
                    aria-label={`Add ${tool.name} to Popular`}
                    className="inline-flex min-h-9 items-center rounded-full border border-border bg-background px-3 text-left text-sm font-medium text-foreground hover:bg-muted disabled:opacity-50"
                  >
                    + {tool.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <div className="space-y-3">
        <button type="submit" className={btnPrimary} disabled={pending || !unsaved}>
          {pending ? 'Saving…' : 'Save changes'}
        </button>
        <div aria-live="polite">
          {state.status === 'error' && !pending && (
            <p role="alert" className="text-sm text-destructive">
              {state.message}
            </p>
          )}
          {unsaved && !pending ? (
            <p className="text-sm text-muted-foreground">You have unsaved changes.</p>
          ) : (
            state.status === 'success' &&
            !pending && (
              <p
                role="status"
                className="rounded-md border border-success/30 bg-success-surface px-3 py-2.5 text-sm text-success"
              >
                {state.message}
              </p>
            )
          )}
        </div>
      </div>
    </form>
  )
}
