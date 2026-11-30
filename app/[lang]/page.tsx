import type { OtherLang } from '@/lib/i18n'
import { homeMetadata } from '@/lib/page-metadata'
import { HomeView } from '@/views/home'

type Props = { params: Promise<{ lang: OtherLang }> }

export async function generateMetadata({ params }: Props) {
  const { lang } = await params
  return homeMetadata(lang)
}

export default async function Page({ params }: Props) {
  return <HomeView lang={(await params).lang} />
}
