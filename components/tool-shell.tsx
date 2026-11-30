'use client'

import { Link, useT } from '@/components/i18n'
import type { ReactNode } from 'react'
import { getCategory, type Tool } from '@/lib/tools'
import { PrivacyNotice } from '@/components/privacy-notice'
import { SourceBadge } from '@/components/processing-badge'

/**
 * The predictable structure every tool page uses:
 * back link, category/source, title, explanation, privacy disclosure,
 * then the tool's own input -> processing -> result UI as children.
 */
export function ToolShell({ tool, children }: { tool: Tool; children: ReactNode }) {
  const t = useT()
  const category = getCategory(tool.category)

  return (
    <article className="mx-auto max-w-3xl px-4 py-8 md:py-10">
      <Link
        href="/tools"
        className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-primary hover:underline"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {t('Back to tools')}
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {category && (
          <Link
            href={`/categories/${category.id}`}
            className="text-xs font-medium text-primary hover:underline"
          >
            {t(category.name)}
          </Link>
        )}
        <SourceBadge source={tool.source} />
      </div>

      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground text-balance">
        {tool.name}
      </h1>
      <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground text-pretty">
        {tool.description}
      </p>

      <div className="mt-4">
        <PrivacyNotice mode={tool.processing} usesAiModel={tool.usesAiModel} />
      </div>

      <div className="mt-6">{children}</div>
    </article>
  )
}
