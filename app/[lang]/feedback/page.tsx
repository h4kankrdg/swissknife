import type { OtherLang } from '@/lib/i18n'
import { pageMetadata } from '@/lib/page-metadata'
import { FeedbackView } from '@/views/feedback'

type Props = { params: Promise<{ lang: OtherLang }> }

export async function generateMetadata({ params }: Props) {
  const { lang } = await params
  return pageMetadata(
    lang,
    '/feedback',
    'Email us',
    'Send feedback or contact The Swiss Knife Project.',
  )
}

export default async function Page({ params }: Props) {
  return <FeedbackView lang={(await params).lang} />
}
