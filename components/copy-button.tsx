'use client'

import { useT } from '@/components/i18n'
import { useState, useRef, useEffect } from 'react'
import { cn } from '@/lib/utils'

export function CopyButton({
  value,
  label,
  itemName,
  disabled,
  className,
}: {
  value: string
  label?: string
  /** Says what is copied, for screen readers, when a page has many copy buttons. */
  itemName?: string
  disabled?: boolean
  className?: string
}) {
  const t = useT()
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null)
  const copied = status === 'copied'

  useEffect(() => {
    return () => {
      if (timeout.current) clearTimeout(timeout.current)
    }
  }, [])

  async function handleCopy() {
    let next: 'copied' | 'failed'
    try {
      // navigator.clipboard is missing on non-HTTPS pages and can be denied
      // by the browser; either way, tell the user instead of failing silently.
      await navigator.clipboard.writeText(value)
      next = 'copied'
    } catch {
      next = 'failed'
    }
    setStatus(next)
    if (timeout.current) clearTimeout(timeout.current)
    timeout.current = setTimeout(() => setStatus('idle'), next === 'copied' ? 2000 : 4000)
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={disabled || !value}
      className={cn(
        'inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50',
        className,
      )}
    >
      {copied ? (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="9" y="9" width="11" height="11" rx="2" stroke="currentColor" strokeWidth="2" />
          <path d="M5 15V5a2 2 0 0 1 2-2h10" stroke="currentColor" strokeWidth="2" />
        </svg>
      )}
      {copied ? t('Copied') : status === 'failed' ? t('Copy failed') : (label ?? t('Copy result'))}
      {itemName && <span className="sr-only">{` ${itemName}`}</span>}
      <span aria-live="polite" className="sr-only">
        {copied
          ? t('Copied to clipboard')
          : status === 'failed'
            ? t('Could not copy. Select the result and copy it manually.')
            : ''}
      </span>
    </button>
  )
}
