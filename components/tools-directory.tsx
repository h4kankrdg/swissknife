'use client'

import { Link, useT } from '@/components/i18n'
import { useMemo, useState } from 'react'
import { getCategoriesWithTools, type CategoryId, type Tool } from '@/lib/tools'
import { searchTools } from '@/lib/search'
import { ToolCard } from '@/components/tool-card'
import { cn } from '@/lib/utils'

type Filter = 'all' | CategoryId

export function ToolsDirectory({ tools: allTools }: { tools: Tool[] }) {
  const t = useT()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')

  const tools = useMemo(() => {
    const trimmed = query.trim()
    const base = trimmed ? searchTools(trimmed, allTools, t).map((r) => r.tool) : allTools
    return filter === 'all' ? base : base.filter((tool) => tool.category === filter)
  }, [query, filter, allTools, t])

  // Only show category chips that actually contain tools.
  const availableCategories = getCategoriesWithTools(allTools)

  return (
    <div>
      <form role="search" onSubmit={(e) => e.preventDefault()} className="max-w-xl">
        <label htmlFor="tools-search" className="sr-only">
          {t('Search tools')}
        </label>
        <input
          id="tools-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoComplete="off"
          placeholder={t('Search tools')}
          className="h-11 w-full rounded-md border border-border bg-card px-4 text-[15px] text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
        />
      </form>

      <div className="mt-4">
        <h2 className="sr-only">{t('Filter by category')}</h2>
        <ul className="flex flex-wrap gap-2">
          <li>
            <FilterChip active={filter === 'all'} onClick={() => setFilter('all')}>
              {t('All')}
            </FilterChip>
          </li>
          {availableCategories.map((c) => (
            <li key={c.id}>
              <FilterChip
                active={filter === c.id}
                onClick={() => setFilter(c.id)}
              >
                {t(c.name)}
              </FilterChip>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6" aria-live="polite">
        {tools.length > 0 ? (
          <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {tools.map((tool) => (
              <li key={tool.id}>
                <ToolCard tool={tool} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-lg border border-border bg-muted/40 p-8 text-center">
            <p className="text-[15px] font-medium text-foreground">
              {t('No tool matches that yet.')}
            </p>
            <Link
              href="/feedback"
              className="mt-4 inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              {t('Request this tool')}
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'inline-flex h-9 items-center rounded-full border px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        active
          ? 'border-primary bg-primary text-primary-foreground'
          : 'border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground',
      )}
    >
      {children}
    </button>
  )
}
