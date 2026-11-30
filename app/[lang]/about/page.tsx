import type { OtherLang } from '@/lib/i18n'
import { pageMetadata } from '@/lib/page-metadata'
import { AboutView } from '@/views/about'

type Props = { params: Promise<{ lang: OtherLang }> }

export async function generateMetadata({ params }: Props) {
  const { lang } = await params
  return pageMetadata(
    lang,
    '/about',
    'About',
    'Swiss Knife is a free, open-source collection of useful tools built by the community of The Swiss Knife Project.',
  )
}

export default async function Page({ params }: Props) {
  return <AboutView lang={(await params).lang} />
}
