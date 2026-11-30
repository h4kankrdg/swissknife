import type { OtherLang } from '@/lib/i18n'
import { CATEGORIES } from '@/lib/tools'
import { CategoryView, categoryMetadata } from '@/views/category'

type Props = { params: Promise<{ lang: OtherLang; slug: string }> }

export function generateStaticParams() {
  return CATEGORIES.map(({ id }) => ({ slug: id }))
}

export async function generateMetadata({ params }: Props) {
  const { lang, slug } = await params
  return categoryMetadata(lang, slug)
}

export default async function Page({ params }: Props) {
  const { lang, slug } = await params
  return <CategoryView lang={lang} slug={slug} />
}
