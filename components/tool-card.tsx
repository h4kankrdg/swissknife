'use client'

import { Link, useT } from '@/components/i18n'
import { rich } from '@/lib/rich-text'
import { getCategory, type Tool } from '@/lib/tools'
import { StatusBadge } from '@/components/processing-badge'

/** How a tool handles files, as one quiet line instead of a coloured badge. */
const PROCESSING = {
  local: 'Processed locally',
  shared: 'Encrypted sharing',
  server: 'Server processing required',
} as const

export function ToolCard({
  tool,
  matchedPhrase,
}: {
  tool: Tool
  matchedPhrase?: string
}) {
  const t = useT()
  const category = getCategory(tool.category)

  return (
    <Link
      href={`/tools/${tool.id}`}
      className="group flex h-full flex-col rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-base font-semibold text-foreground group-hover:text-primary">
          {tool.name}
        </h3>
        <StatusBadge status={tool.status} />
      </div>

      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
        {tool.description}
      </p>

      {matchedPhrase && (
        <p className="mt-2 text-xs text-muted-foreground">
          {rich(t('Matches: {0}'), <span className="font-medium text-foreground">{matchedPhrase}</span>)}
        </p>
      )}

      {/* At the bottom, so the lines of cards in a row line up. */}
      <p className="mt-auto pt-4 text-xs text-muted-foreground">
        {[category && t(category.name), t(PROCESSING[tool.processing]), tool.source === 'community' && t('Community tool')]
          .filter(Boolean)
          .join(' · ')}
      </p>
    </Link>
  )
}
