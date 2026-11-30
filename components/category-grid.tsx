'use client'

import { Link, useT } from '@/components/i18n'
import { getCategoriesWithTools, type Tool } from '@/lib/tools'

export function CategoryGrid({
  tools,
  showCounts = false,
}: {
  tools: Tool[]
  showCounts?: boolean
}) {
  const t = useT()
  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
      {getCategoriesWithTools(tools).map((category) => {
        const count = tools.filter((tool) => tool.category === category.id).length
        return (
          <li key={category.id}>
            <Link
              href={`/categories/${category.id}`}
              className="flex items-center justify-between gap-2 rounded-md border border-border bg-card px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span>{t(category.name)}</span>
              {showCounts && count > 0 && (
                <span className="text-xs font-normal text-muted-foreground">
                  {count}
                </span>
              )}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
