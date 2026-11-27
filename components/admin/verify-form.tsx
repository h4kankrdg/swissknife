'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { verifyLinkAction, type FormState } from '@/app/admin/actions'
import { btnPrimary } from '@/lib/ui'

const initial: FormState = { status: 'idle', message: '' }

/**
 * Signing in needs a click, not just opening the link: email security
 * scanners open links automatically and would otherwise use them up.
 */
export function VerifyForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(verifyLinkAction, initial)
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <button type="submit" className={btnPrimary} disabled={pending}>
        {pending ? 'Signing in…' : 'Sign in to the admin panel'}
      </button>
      {state.status === 'error' && (
        <p role="alert" className="text-sm text-destructive">
          {state.message}{' '}
          <Link href="/admin/login" className="font-medium underline">
            Get a new link
          </Link>
        </p>
      )}
    </form>
  )
}
