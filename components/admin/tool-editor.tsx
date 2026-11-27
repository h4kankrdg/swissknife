'use client'

import { useActionState, useEffect, useState } from 'react'
import { saveToolAction, type FormState } from '@/app/admin/actions'
import { btnPrimary } from '@/lib/ui'
import { ALIASES_MAX, DESCRIPTION_MAX, NAME_MAX } from '@/lib/tool-text'

const initial: FormState = { status: 'idle', message: '' }
const field =
  'w-full rounded-md border border-border bg-card px-3 text-sm text-foreground outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20'

export function ToolEditor({
  toolId,
  name: initialName,
  description: initialDescription,
  aliases: initialAliases,
}: {
  toolId: string
  name: string
  description: string
  aliases: string[]
}) {
  const [state, action, pending] = useActionState(saveToolAction, initial)
  // Controlled fields keep the admin's edits if saving fails.
  const [name, setName] = useState(initialName)
  const [description, setDescription] = useState(initialDescription)
  const initialAliasText = initialAliases.join('\n')
  const [aliases, setAliases] = useState(initialAliasText)
  const errors = state.status === 'error' ? state.errors : undefined

  // When the saved text changes from outside this form (Restore or Reset),
  // show it. After a normal save the values already match, so nothing moves
  // and the "Saved" message stays visible.
  useEffect(() => {
    setName(initialName)
    setDescription(initialDescription)
    setAliases(initialAliasText)
  }, [initialName, initialDescription, initialAliasText])

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="toolId" value={toolId} />

      <div>
        <label htmlFor="tool-name" className="mb-1.5 block text-sm font-medium text-foreground">
          Name
        </label>
        <input
          id="tool-name"
          name="name"
          value={name}
          maxLength={NAME_MAX}
          onChange={(e) => setName(e.target.value)}
          aria-invalid={errors?.name ? true : undefined}
          aria-describedby={errors?.name ? 'tool-name-error' : undefined}
          className={`${field} h-10`}
        />
        {errors?.name && (
          <p id="tool-name-error" className="mt-1 text-sm text-destructive">
            {errors.name}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="tool-description" className="mb-1.5 block text-sm font-medium text-foreground">
          Description
        </label>
        <textarea
          id="tool-description"
          name="description"
          rows={3}
          value={description}
          maxLength={DESCRIPTION_MAX}
          onChange={(e) => setDescription(e.target.value)}
          aria-invalid={errors?.description ? true : undefined}
          aria-describedby={errors?.description ? 'tool-description-error' : undefined}
          className={`${field} py-2.5`}
        />
        {errors?.description && (
          <p id="tool-description-error" className="mt-1 text-sm text-destructive">
            {errors.description}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="tool-aliases" className="mb-1.5 block text-sm font-medium text-foreground">
          Search words <span className="font-normal text-muted-foreground">(one per line, up to {ALIASES_MAX})</span>
        </label>
        <textarea
          id="tool-aliases"
          name="aliases"
          rows={6}
          value={aliases}
          onChange={(e) => setAliases(e.target.value)}
          aria-invalid={errors?.aliases ? true : undefined}
          aria-describedby={errors?.aliases ? 'tool-aliases-error' : 'tool-aliases-hint'}
          className={`${field} py-2.5`}
        />
        {errors?.aliases ? (
          <p id="tool-aliases-error" className="mt-1 text-sm text-destructive">
            {errors.aliases}
          </p>
        ) : (
          <p id="tool-aliases-hint" className="mt-1 text-xs text-muted-foreground">
            Phrases people might type to find this tool, like &ldquo;make image smaller&rdquo;.
          </p>
        )}
      </div>

      <button type="submit" className={btnPrimary} disabled={pending}>
        {pending ? 'Saving…' : 'Save changes'}
      </button>

      <div aria-live="polite">
        {state.status === 'success' && (
          <p role="status" className="rounded-md border border-success/30 bg-success-surface px-3 py-2.5 text-sm text-success">
            {state.message}
          </p>
        )}
        {state.status === 'error' && !errors && (
          <p role="alert" className="text-sm text-destructive">
            {state.message}
          </p>
        )}
      </div>
    </form>
  )
}
