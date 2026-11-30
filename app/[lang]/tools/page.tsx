import type { OtherLang } from '@/lib/i18n'
import { pageMetadata } from '@/lib/page-metadata'
import { ToolsView } from '@/views/tools'

type Props = { params: Promise<{ lang: OtherLang }> }

export async function generateMetadata({ params }: Props) {
  const { lang } = await params
  return pageMetadata(
    lang,
    '/tools',
    'All Free Online Tools',
    'Free tools designed to make everyday tasks simpler.',
  )
}

export default async function Page({ params }: Props) {
  return <ToolsView lang={(await params).lang} />
}
