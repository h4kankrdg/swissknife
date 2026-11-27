import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CATEGORIES, getCategory, type CategoryId } from '@/lib/tools'
import { getToolsInCategory } from '@/lib/tool-content'
import { ToolCard } from '@/components/tool-card'

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.id }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const category = getCategory(slug)
  if (!category) return { title: 'Category not found' }
  return { title: category.name, description: category.description }
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const category = getCategory(slug)
  if (!category) notFound()

  const tools = await getToolsInCategory(category.id as CategoryId)

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-10">
      <Link
        href="/categories"
        className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-primary hover:underline"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        All categories
      </Link>

      <h1 className="mt-4 text-2xl font-semibold tracking-tight text-foreground">
        {category.name}
      </h1>
      <p className="mt-1.5 text-[15px] text-muted-foreground">
        {category.description}
      </p>

      {tools.length > 0 ? (
        <>
          <h2 className="sr-only">Tools in this category</h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {tools.map((tool) => (
              <li key={tool.id}>
                <ToolCard tool={tool} />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div className="mt-6 rounded-lg border border-border bg-muted/40 p-8 text-center">
          <p className="text-[15px] font-medium text-foreground">
            No tools in this category yet.
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Have an idea? Build for Swiss Knife.
          </p>
          <Link
            href="/build"
            className="mt-4 inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Build for Swiss Knife
          </Link>
        </div>
      )}
    </div>
  )
}
