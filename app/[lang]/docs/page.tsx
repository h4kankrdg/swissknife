import type { OtherLang } from '@/lib/i18n'
import { pageMetadata } from '@/lib/page-metadata'
import { DocsView } from '@/views/docs'

type Props = { params: Promise<{ lang: OtherLang }> }

export async function generateMetadata({ params }: Props) {
  const { lang } = await params
  return pageMetadata(
    lang,
    '/docs',
    'Documentation',
    'How Swiss Knife works and how to contribute.',
  )
}

export default async function Page({ params }: Props) {
  return <DocsView lang={(await params).lang} />
}
