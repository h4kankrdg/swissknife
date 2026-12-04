import { Link } from '@/components/i18n'
import { getTranslate, localizeTool } from '@/lib/messages'
import type { Lang } from '@/lib/i18n'
import { HomeSearch } from '@/components/home-search'
import { Knife } from '@/components/knife'
import { ToolCard } from '@/components/tool-card'
import { CategoryGrid } from '@/components/category-grid'
import { getPopularToolList, getTools } from '@/lib/tool-content'
import type { Tool } from '@/lib/tools'

/** Tools as a numbered index. `first` is the number of the first one. */
function ToolIndex({ tools, first }: { tools: Tool[]; first: number }) {
  return (
    <ul className="mt-6 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
      {tools.map((tool, i) => (
        <li key={tool.id}>
          <ToolCard tool={tool} number={first + i} />
        </li>
      ))}
    </ul>
  )
}

/** A section heading under a heavy rule, as on a Swiss poster. */
function SectionHead({ id, title, link }: { id: string; title: string; link?: { href: string; label: string } }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t-2 border-foreground pt-4">
      <h2 id={id} className="text-2xl font-medium tracking-tight text-foreground">
        {title}
      </h2>
      {link && (
        <Link href={link.href} className="text-sm font-medium text-primary hover:underline">
          {link.label}
        </Link>
      )}
    </div>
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
    <div className="mx-auto max-w-6xl px-4 md:px-8">
      {/* Launcher, with the knife */}
      <section
        className="grid items-center gap-8 pt-12 pb-16 md:pt-16 lg:grid-cols-[2fr_3fr] lg:gap-12 lg:pb-20"
        aria-labelledby="launcher-heading"
      >
        <div>
          <p className="text-sm text-muted-foreground">{t('Free, open source, local-first')}</p>
          <h1
            id="launcher-heading"
            className="mt-3 text-4xl font-medium tracking-tight text-foreground text-balance md:text-6xl"
          >
            {t('What do you need to do?')}
          </h1>
          <div className="mt-8">
            <HomeSearch tools={tools} />
          </div>
        </div>
        {popular.length > 0 && (
          <div className="mx-auto w-full max-w-md lg:max-w-none">
            <Knife tools={popular} />
          </div>
        )}
      </section>

      {popular.length > 0 && (
        <section className="pb-16" aria-labelledby="popular-heading">
          <SectionHead id="popular-heading" title={t('Popular tools')} link={{ href: '/tools', label: t('All tools') }} />
          <ToolIndex tools={popular} first={1} />
        </section>
      )}

      {more.length > 0 && (
        <section className="pb-16" aria-labelledby="more-heading">
          <SectionHead id="more-heading" title={popular.length > 0 ? t('More tools') : t('Tools')} />
          <ToolIndex tools={more} first={popular.length + 1} />
        </section>
      )}

      <section className="pb-16" aria-labelledby="categories-heading">
        <SectionHead
          id="categories-heading"
          title={t('Browse categories')}
          link={{ href: '/categories', label: t('All categories') }}
        />
        <div className="mt-6">
          <CategoryGrid tools={tools} showCounts />
        </div>
      </section>

      <section className="border-t-2 border-foreground pt-8 pb-20" aria-labelledby="principles-heading">
        <h2
          id="principles-heading"
          className="max-w-3xl text-3xl font-medium tracking-tight text-foreground text-balance md:text-5xl"
        >
          {t('Built to be useful, not complicated')}
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
          {t('No accounts. No ads. No paywalls. Your data stays on your device whenever it can.')}
        </p>
      </section>
    </div>
  )
}
