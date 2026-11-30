import type { OtherLang } from '@/lib/i18n'
import { pageMetadata } from '@/lib/page-metadata'
import { LicenseView } from '@/views/license'

type Props = { params: Promise<{ lang: OtherLang }> }

export async function generateMetadata({ params }: Props) {
  const { lang } = await params
  return pageMetadata(
    lang,
    '/license',
    'License',
    'Swiss Knife licensing status.',
  )
}

export default async function Page({ params }: Props) {
  return <LicenseView lang={(await params).lang} />
}
