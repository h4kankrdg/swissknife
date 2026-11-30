import { Link } from '@/components/i18n'
import { getTranslate } from '@/lib/messages'
import type { Lang, Translate } from '@/lib/i18n'
import { getCategoriesWithTools, type Tool } from '@/lib/tools'
import { getTools } from '@/lib/tool-content'

/** e.g. "2 tools", "1 tool · 1 planned", "1 planned tool". */
function countLabel(tools: Tool[], t: Translate): string {
  const available = tools.filter((tool) => tool.status === 'available').length
  const planned = tools.length - available
  if (available === 0) return planned === 1 ? t('1 planned tool') : t('{0} planned tools', planned)
  const count = available === 1 ? t('1 tool') : t('{0} tools', available)
  return planned === 0 ? count : `${count} · ${t('{0} planned', planned)}`
}

export async function CategoriesView({ lang }: { lang: Lang }) {
  const t = getTranslate(lang)
  const allTools = await getTools()

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-10">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">
        {t('Categories')}
      </h1>
      <p className="mt-1.5 text-[15px] text-muted-foreground">
        {t('Find tools grouped by what they help you do.')}
      </p>

      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {getCategoriesWithTools(allTools).map((category) => {
          const tools = allTools.filter((tool) => tool.category === category.id)
          return (
            <li key={category.id}>
              <Link
                href={`/categories/${category.id}`}
                className="flex h-full flex-col rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span className="text-[15px] font-semibold text-foreground">
                  {t(category.name)}
                </span>
                <span className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {t(category.description)}
                </span>
                <span className="mt-3 text-xs font-medium text-muted-foreground">
                  {countLabel(tools, t)}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
