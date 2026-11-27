'use client'

import { useActionState, useEffect, useState } from 'react'
import { sendFeedback } from '@/app/feedback/actions'
import { btnPrimary } from '@/lib/ui'
import {
  FEEDBACK_TYPES,
  INITIAL_FEEDBACK_STATE,
  MESSAGE_MAX,
  type FeedbackTypeId,
} from '@/lib/feedback'

const fieldClass =
  'w-full rounded-md border border-border bg-card px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20'

export function FeedbackForm() {
  const [state, formAction, pending] = useActionState(sendFeedback, INITIAL_FEEDBACK_STATE)
  // Controlled fields so a failed send never loses what the visitor wrote.
  const [type, setType] = useState<FeedbackTypeId>('bug')
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  // Set after mount (not at build time) for the server's too-fast check.
  const [started, setStarted] = useState('')

  useEffect(() => {
    setStarted(String(Date.now()))
  }, [])

  useEffect(() => {
    if (state.status === 'success') {
      setMessage('')
      setEmail('')
    }
  }, [state])

  const errors = state.status === 'error' ? state.fieldErrors : undefined

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <div>
        <label htmlFor="fb-type" className="mb-1.5 block text-sm font-medium text-foreground">
          What is it about?
        </label>
        <select
          id="fb-type"
          name="type"
          value={type}
          onChange={(e) => setType(e.target.value as FeedbackTypeId)}
          className={`${fieldClass} h-10 max-w-xs`}
        >
          {FEEDBACK_TYPES.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="fb-message" className="mb-1.5 block text-sm font-medium text-foreground">
          Message
        </label>
        <textarea
          id="fb-message"
          name="message"
          rows={7}
          maxLength={MESSAGE_MAX}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="What happened, what you expected, or what you would like Swiss Knife to do."
          aria-invalid={errors?.message ? true : undefined}
          aria-describedby={errors?.message ? 'fb-message-error' : 'fb-message-count'}
          className={`${fieldClass} py-2.5`}
        />
        {errors?.message ? (
          <p id="fb-message-error" className="mt-1 text-sm text-destructive">
            {errors.message}
          </p>
        ) : (
          <p id="fb-message-count" className="mt-1 text-xs text-muted-foreground">
            {message.length} / {MESSAGE_MAX}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="fb-email" className="mb-1.5 block text-sm font-medium text-foreground">
          Your email <span className="font-normal text-muted-foreground">(optional, if you want a reply)</span>
        </label>
        <input
          id="fb-email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          aria-invalid={errors?.email ? true : undefined}
          aria-describedby={errors?.email ? 'fb-email-error' : undefined}
          className={`${fieldClass} h-10 max-w-sm`}
        />
        {errors?.email && (
          <p id="fb-email-error" className="mt-1 text-sm text-destructive">
            {errors.email}
          </p>
        )}
      </div>

      {/* Spam traps: a field people never see, and the time the form loaded. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="fb-website">Leave this empty</label>
        <input id="fb-website" name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      <input type="hidden" name="started" value={started} />

      <button type="submit" className={btnPrimary} disabled={pending}>
        {pending ? 'Sending…' : 'Send message'}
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
