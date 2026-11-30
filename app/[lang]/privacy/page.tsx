import type { OtherLang } from '@/lib/i18n'
import { pageMetadata } from '@/lib/page-metadata'
import { PrivacyView } from '@/views/privacy'

type Props = { params: Promise<{ lang: OtherLang }> }

export async function generateMetadata({ params }: Props) {
  const { lang } = await params
  return pageMetadata(
    lang,
    '/privacy',
    'Privacy',
    'How Swiss Knife handles data and privacy.',
  )
}

export default async function Page({ params }: Props) {
  return <PrivacyView lang={(await params).lang} />
}
