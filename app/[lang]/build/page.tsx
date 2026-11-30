import type { OtherLang } from '@/lib/i18n'
import { pageMetadata } from '@/lib/page-metadata'
import { BuildView } from '@/views/build'

type Props = { params: Promise<{ lang: OtherLang }> }

export async function generateMetadata({ params }: Props) {
  const { lang } = await params
  return pageMetadata(
    lang,
    '/build',
    'Build for Swiss Knife',
    'Help make complicated things simple. Build a tool, fix a bug, improve the interface, or suggest an idea.',
  )
}

export default async function Page({ params }: Props) {
  return <BuildView lang={(await params).lang} />
}
