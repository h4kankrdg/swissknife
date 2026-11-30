import { pageMetadata } from '@/lib/page-metadata'
import { PrivacyView } from '@/views/privacy'

export const metadata = pageMetadata(
  'en',
  '/privacy',
  'Privacy',
  'How Swiss Knife handles data and privacy.',
)

export default function Page() {
  return <PrivacyView lang="en" />
}
