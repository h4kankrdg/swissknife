'use client'

import { Link, useT } from '@/components/i18n'
import { useEffect, useMemo, useRef, useState } from 'react'
import { searchTools } from '@/lib/search'
import { ToolCard } from '@/components/tool-card'
import type { Tool } from '@/lib/tools'

export function HomeSearch({ tools }: { tools: Tool[] }) {
  const t = useT()
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  // Focus the search field when the user presses "/".
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const results = useMemo(() => searchTools(query, tools, t), [query, tools, t])
  const trimmed = query.trim()

  return (
    <div>
      <form role="search" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="home-search" className="sr-only">
          {t('Search tools')}
        </label>
        <div className="relative">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
              <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </span>
          <input
            id="home-search"
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
            placeholder={t("Search tools, e.g. 'compress image'")}
            className="h-14 w-full rounded-lg border border-border bg-card pl-12 pr-4 text-base sm:pr-14 text-foreground shadow-sm outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
          />
          <kbd
            aria-hidden="true"
            className="absolute right-4 top-1/2 hidden -translate-y-1/2 rounded border border-border bg-muted px-1.5 py-0.5 text-xs font-medium text-muted-foreground sm:block"
          >
            /
          </kbd>
        </div>
      </form>

      {trimmed !== '' && (
        <div className="mt-4" aria-live="polite">
          {results.length > 0 ? (
            <>
              <p className="mb-3 text-sm text-muted-foreground">
                {results.length === 1
                  ? t('1 tool matches “{0}”', trimmed)
                  : t('{0} tools match “{1}”', results.length, trimmed)}
              </p>
              <ul className="grid gap-x-8 sm:grid-cols-2">
                {results.map((r) => (
                  <li key={r.tool.id}>
                    <ToolCard tool={r.tool} matchedPhrase={r.matchedPhrase} />
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <div className="rounded-lg border border-border bg-muted/40 p-6 text-center">
              <p className="text-[15px] font-medium text-foreground">
                {t('No tool matches that yet.')}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {t('Want it to exist? Requesting it helps us prioritize.')}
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
      )}
    </div>
  )
}
