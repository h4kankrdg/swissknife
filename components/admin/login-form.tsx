'use client'

import { useActionState } from 'react'
import { requestLinkAction, type FormState } from '@/app/admin/actions'
import { btnPrimary } from '@/lib/ui'

const initial: FormState = { status: 'idle', message: '' }

export function LoginForm() {
  const [state, action, pending] = useActionState(requestLinkAction, initial)
  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="admin-email" className="mb-1.5 block text-sm font-medium text-foreground">
          Admin email
        </label>
        <input
          id="admin-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="h-10 w-full max-w-sm rounded-md border border-border bg-card px-3 text-sm text-foreground outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
        />
      </div>
      <button type="submit" className={btnPrimary} disabled={pending}>
        {pending ? 'Sending…' : 'Email me a sign-in link'}
      </button>
      <div aria-live="polite">
        {state.status === 'success' && (
          <p role="status" className="rounded-md border border-success/30 bg-success-surface px-3 py-2.5 text-sm text-success">
            {state.message}
          </p>
        )}
        {state.status === 'error' && (
          <p role="alert" className="text-sm text-destructive">
            {state.message}
          </p>
        )}
      </div>
    </form>
  )
}
