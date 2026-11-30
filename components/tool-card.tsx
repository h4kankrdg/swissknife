'use client'

import { Link, useT } from '@/components/i18n'
import { rich } from '@/lib/rich-text'
import { getCategory, type Tool } from '@/lib/tools'
import { ProcessingBadge, SourceBadge, StatusBadge } from '@/components/processing-badge'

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
        <h3 className="text-[15px] font-semibold text-foreground group-hover:text-primary">
          {tool.name}
        </h3>
        <StatusBadge status={tool.status} />
      </div>

      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
        {tool.description}
      </p>

      {matchedPhrase && (
        <p className="mt-2 text-xs text-muted-foreground">
          {rich(t('Matches: {0}'), <span className="font-medium text-foreground">{matchedPhrase}</span>)}
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2 pt-1">
        {category && (
          <span className="text-xs font-medium text-muted-foreground">
            {t(category.name)}
          </span>
        )}
        <span aria-hidden="true" className="text-border">·</span>
        <ProcessingBadge mode={tool.processing} />
        <SourceBadge source={tool.source} />
      </div>
    </Link>
  )
}
