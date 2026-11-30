import type { OtherLang } from '@/lib/i18n'
import { pageMetadata } from '@/lib/page-metadata'
import { CategoriesView } from '@/views/categories'

type Props = { params: Promise<{ lang: OtherLang }> }

export async function generateMetadata({ params }: Props) {
  const { lang } = await params
  return pageMetadata(
    lang,
    '/categories',
    'Categories',
    'Browse Swiss Knife tools by category.',
  )
}

export default async function Page({ params }: Props) {
  return <CategoriesView lang={(await params).lang} />
}
