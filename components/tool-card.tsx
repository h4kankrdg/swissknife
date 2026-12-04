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

/** A tool in a list: an entry under a hairline, numbered on the homepage. */
export function ToolCard({
  tool,
  matchedPhrase,
  number,
}: {
  tool: Tool
  matchedPhrase?: string
  /** Its place in the homepage's index, shown as 01, 02 and so on. */
  number?: number
}) {
  const t = useT()
  const category = getCategory(tool.category)

  return (
    <Link
      href={`/tools/${tool.id}`}
      className="group flex h-full gap-3 border-t border-border py-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {number !== undefined && (
        <span className="w-6 shrink-0 pt-0.5 font-mono text-xs tabular-nums text-muted-foreground group-hover:text-primary">
          {String(number).padStart(2, '0')}
        </span>
      )}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex items-start justify-between gap-3">
          <span className="text-base font-medium text-foreground group-hover:text-primary">{tool.name}</span>
          <StatusBadge status={tool.status} />
        </span>
        <span className="mt-1 text-sm leading-relaxed text-muted-foreground">{tool.description}</span>
        {matchedPhrase && (
          <span className="mt-2 text-xs text-muted-foreground">
            {rich(t('Matches: {0}'), <span className="font-medium text-foreground">{matchedPhrase}</span>)}
          </span>
        )}
        {/* At the bottom, so the lines of entries in a row line up. */}
        <span className="mt-auto pt-3 text-xs text-muted-foreground">
          {[category && t(category.name), t(PROCESSING[tool.processing]), tool.source === 'community' && t('Community tool')]
            .filter(Boolean)
            .join(' · ')}
        </span>
      </span>
    </Link>
  )
}
