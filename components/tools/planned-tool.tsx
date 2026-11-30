'use client'

import { Link, useT } from '@/components/i18n'
import type { Tool } from '@/lib/tools'

export function PlannedTool({ tool }: { tool: Tool }) {
  const t = useT()
  return (
    <div className="rounded-lg border border-border bg-card p-6">
      <p className="text-[15px] font-medium text-foreground">
        {t('This tool is planned for Swiss Knife.')}
      </p>
      {tool.plannedNote && (
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {t(tool.plannedNote)}
        </p>
      )}
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {t('We are not faking an experience here — the real logic is not built yet. You can help build it, or ask us to prioritize it.')}
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        <Link
          href="/feedback"
          className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          {t('Request this tool')}
        </Link>
        <Link
          href="/build"
          className="inline-flex h-10 items-center rounded-md border border-border bg-background px-4 text-sm font-medium text-foreground hover:bg-muted"
        >
          {t('Help build this tool')}
        </Link>
      </div>
    </div>
  )
}
