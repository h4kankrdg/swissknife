import { CATEGORIES } from '@/lib/tools'
import { CategoryView, categoryMetadata } from '@/views/category'

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return CATEGORIES.map(({ id }) => ({ slug: id }))
}

export async function generateMetadata({ params }: Props) {
  return categoryMetadata('en', (await params).slug)
}

export default async function Page({ params }: Props) {
  return <CategoryView lang="en" slug={(await params).slug} />
}
