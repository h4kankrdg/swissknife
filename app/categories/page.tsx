import type { Metadata } from 'next'
import Link from 'next/link'
import { getCategoriesWithTools, type Tool } from '@/lib/tools'
import { getTools } from '@/lib/tool-content'

export const metadata: Metadata = {
  title: 'Categories',
  description: 'Browse Swiss Knife tools by category.',
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

/** e.g. "2 tools", "1 tool · 1 planned", "1 planned tool". */
function countLabel(tools: Tool[]): string {
  const available = tools.filter((t) => t.status === 'available').length
  const planned = tools.length - available
  if (available === 0) return plural(planned, 'planned tool')
  if (planned === 0) return plural(available, 'tool')
  return `${plural(available, 'tool')} · ${planned} planned`
}

export default async function CategoriesPage() {
  const allTools = await getTools()

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-10">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">
        Categories
      </h1>
      <p className="mt-1.5 text-[15px] text-muted-foreground">
        Find tools grouped by what they help you do.
      </p>

      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {getCategoriesWithTools(allTools).map((category) => {
          const tools = allTools.filter((t) => t.category === category.id)
          return (
            <li key={category.id}>
              <Link
                href={`/categories/${category.id}`}
                className="flex h-full flex-col rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span className="text-[15px] font-semibold text-foreground">
                  {category.name}
                </span>
                <span className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {category.description}
                </span>
                <span className="mt-3 text-xs font-medium text-muted-foreground">
                  {countLabel(tools)}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
