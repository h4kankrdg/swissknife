'use client'

import { useT } from '@/components/i18n'
import type { ToolSource, ToolStatus } from '@/lib/tools'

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
