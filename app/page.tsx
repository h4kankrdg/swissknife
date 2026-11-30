import Link from 'next/link'
import { HomeSearch } from '@/components/home-search'
import { ToolCard } from '@/components/tool-card'
import { CategoryGrid } from '@/components/category-grid'
import { getPopularToolList, getTools } from '@/lib/tool-content'
import type { Tool } from '@/lib/tools'

function ToolGrid({ tools }: { tools: Tool[] }) {
  return (
    <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {tools.map((tool) => (
        <li key={tool.id}>
          <ToolCard tool={tool} />
        </li>
      ))}
    </ul>
  )
}

export default async function HomePage() {
  const [popular, tools] = await Promise.all([getPopularToolList(), getTools()])
  const popularIds = new Set(popular.map((tool) => tool.id))
  const more = tools.filter((tool) => tool.status === 'available' && !popularIds.has(tool.id))

  return (
    <div className="mx-auto max-w-5xl px-4">
      {/* Launcher */}
      <section className="pt-12 pb-10 md:pt-16 md:pb-14" aria-labelledby="launcher-heading">
        <p className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-3 py-1 text-xs font-medium text-muted-foreground">
          <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
          Free, open source, local-first
        </p>
        <h1
          id="launcher-heading"
          className="mt-4 text-3xl font-semibold tracking-tight text-foreground text-balance md:text-4xl"
        >
          What do you need to do?
        </h1>
        <div className="mt-5 max-w-2xl">
          <HomeSearch tools={tools} />
        </div>
      </section>

      {/* Popular tools */}
      {popular.length > 0 && (
        <section className="border-t border-border py-10" aria-labelledby="popular-heading">
          <div className="flex items-end justify-between gap-4">
            <h2 id="popular-heading" className="text-lg font-semibold text-foreground">
              Popular tools
            </h2>
            <Link
              href="/tools"
              className="text-sm font-medium text-primary hover:underline"
            >
              All tools
            </Link>
          </div>
          <ToolGrid tools={popular} />
        </section>
      )}

      {/* Every other tool */}
      {more.length > 0 && (
        <section className="border-t border-border py-10" aria-labelledby="more-heading">
          <h2 id="more-heading" className="text-lg font-semibold text-foreground">
            {popular.length > 0 ? 'More tools' : 'Tools'}
          </h2>
          <ToolGrid tools={more} />
        </section>
      )}

      {/* Browse categories */}
      <section className="border-t border-border py-10" aria-labelledby="categories-heading">
        <div className="flex items-end justify-between gap-4">
          <h2 id="categories-heading" className="text-lg font-semibold text-foreground">
            Browse categories
          </h2>
          <Link
            href="/categories"
            className="text-sm font-medium text-primary hover:underline"
          >
            All categories
          </Link>
        </div>
        <div className="mt-4">
          <CategoryGrid tools={tools} />
        </div>
      </section>

      {/* Principles */}
      <section className="border-t border-border py-12 md:py-16" aria-labelledby="principles-heading">
        <div className="max-w-2xl">
          <h2
            id="principles-heading"
            className="text-xl font-semibold tracking-tight text-foreground"
          >
            Built to be useful, not complicated.
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
            No accounts. No ads. No paywalls. Your data stays on your device
            whenever it can.
          </p>
        </div>
      </section>
    </div>
  )
}
