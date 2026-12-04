'use client'

import { useT } from '@/components/i18n'
import type { ProcessingMode, ToolSource, ToolStatus } from '@/lib/tools'
import { cn } from '@/lib/utils'

function LockIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="4" y="10" width="16" height="10" rx="2" stroke="currentColor" strokeWidth="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="2" />
    </svg>
  )
}

function CloudIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M7 18a4 4 0 0 1 0-8 5 5 0 0 1 9.6-1.5A3.5 3.5 0 0 1 17 18H7Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ArrowsIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 8h15m-4-4 4 4-4 4M20 16H5m4-4-4 4 4 4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function ProcessingBadge({
  mode,
  className,
}: {
  mode: ProcessingMode
  className?: string
}) {
  const t = useT()
  if (mode === 'local') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1 rounded-full border border-success/30 bg-success-surface px-2 py-0.5 text-xs font-medium text-success',
          className,
        )}
      >
        <LockIcon />
        {t('Processed locally')}
      </span>
    )
  }
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border border-info/30 bg-info-surface px-2 py-0.5 text-xs font-medium text-info',
        className,
      )}
    >
      {mode === 'shared' ? <ArrowsIcon /> : <CloudIcon />}
      {mode === 'shared' ? t('Encrypted sharing') : t('Server processing required')}
    </span>
  )
}

export function SourceBadge({ source }: { source: ToolSource }) {
  const t = useT()
  return (
    <span className="inline-flex items-center rounded-full border border-border bg-background px-2 py-0.5 text-xs font-medium text-muted-foreground">
      {source === 'official' ? t('Official tool') : t('Community tool')}
    </span>
  )
}

const STATUS_LABELS: Record<Exclude<ToolStatus, 'available'>, string> = {
  planned: 'Planned',
  experimental: 'Experimental',
  disabled: 'Disabled',
}

export function StatusBadge({ status }: { status: ToolStatus }) {
  const t = useT()
  if (status === 'available') return null
  return (
    <span className="inline-flex items-center rounded-full border border-border bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
      {t(STATUS_LABELS[status])}
    </span>
  )
}
