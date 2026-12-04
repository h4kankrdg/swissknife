'use client'

import { Link, useT } from '@/components/i18n'
import { getCategoriesWithTools, type Tool } from '@/lib/tools'

/** Categories as a list under hairlines, with how many tools each has. */
export function CategoryGrid({
  tools,
  showCounts = false,
}: {
  tools: Tool[]
  showCounts?: boolean
}) {
  const t = useT()
  return (
    <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
      {getCategoriesWithTools(tools).map((category) => {
        const count = tools.filter((tool) => tool.category === category.id).length
        return (
          <li key={category.id}>
            <Link
              href={`/categories/${category.id}`}
              className="flex items-baseline justify-between gap-2 border-t border-border py-3 text-base text-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span>{t(category.name)}</span>
              {showCounts && count > 0 && (
                <span className="font-mono text-xs tabular-nums text-muted-foreground">{count}</span>
              )}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
