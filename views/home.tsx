import { Link } from '@/components/i18n'
import { getTranslate, localizeTool } from '@/lib/messages'
import type { Lang } from '@/lib/i18n'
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

export async function HomeView({ lang }: { lang: Lang }) {
  const t = getTranslate(lang)
  const [popular, tools] = (await Promise.all([getPopularToolList(), getTools()])).map((list) =>
    list.map((tool) => localizeTool(tool, lang)),
  )
  const popularIds = new Set(popular.map((tool) => tool.id))
  const more = tools.filter((tool) => tool.status === 'available' && !popularIds.has(tool.id))

  return (
    <div className="mx-auto max-w-5xl px-4">
      {/* Launcher */}
      <section className="pt-12 pb-10 md:pt-16 md:pb-14" aria-labelledby="launcher-heading">
        <p className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-3 py-1 text-xs font-medium text-muted-foreground">
          <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
          {t('Free, open source, local-first')}
        </p>
        <h1
          id="launcher-heading"
          className="mt-4 text-3xl font-semibold tracking-tight text-foreground text-balance md:text-4xl"
        >
          {t('What do you need to do?')}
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
              {t('Popular tools')}
            </h2>
            <Link
              href="/tools"
              className="text-sm font-medium text-primary hover:underline"
            >
              {t('All tools')}
            </Link>
          </div>
          <ToolGrid tools={popular} />
        </section>
      )}

      {/* Every other tool */}
      {more.length > 0 && (
        <section className="border-t border-border py-10" aria-labelledby="more-heading">
          <h2 id="more-heading" className="text-lg font-semibold text-foreground">
            {popular.length > 0 ? t('More tools') : t('Tools')}
          </h2>
          <ToolGrid tools={more} />
        </section>
      )}

      {/* Browse categories */}
      <section className="border-t border-border py-10" aria-labelledby="categories-heading">
        <div className="flex items-end justify-between gap-4">
          <h2 id="categories-heading" className="text-lg font-semibold text-foreground">
            {t('Browse categories')}
          </h2>
          <Link
            href="/categories"
            className="text-sm font-medium text-primary hover:underline"
          >
            {t('All categories')}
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
            {t('Built to be useful, not complicated.')}
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
            {t('No accounts. No ads. No paywalls. Your data stays on your device whenever it can.')}
          </p>
        </div>
      </section>
    </div>
  )
}
