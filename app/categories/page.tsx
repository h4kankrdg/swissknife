import type { Metadata } from 'next'
import Link from 'next/link'
import { getCategoriesWithTools, getToolsByCategory } from '@/lib/tools'

export const metadata: Metadata = {
  title: 'Categories',
  description: 'Browse Swiss Knife tools by category.',
}

export default function CategoriesPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-10">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">
        Categories
      </h1>
      <p className="mt-1.5 text-[15px] text-muted-foreground">
        Find tools grouped by what they help you do.
      </p>

      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {getCategoriesWithTools().map((category) => {
          const count = getToolsByCategory(category.id).length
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
                  {count === 0
                    ? 'No tools yet'
                    : `${count} ${count === 1 ? 'tool' : 'tools'}`}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
