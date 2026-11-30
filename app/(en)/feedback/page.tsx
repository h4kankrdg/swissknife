import { pageMetadata } from '@/lib/page-metadata'
import { FeedbackView } from '@/views/feedback'

export const metadata = pageMetadata(
  'en',
  '/feedback',
  'Email us',
  'Send feedback or contact The Swiss Knife Project.',
)

export default function Page() {
  return <FeedbackView lang="en" />
}
