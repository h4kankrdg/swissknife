import { pageMetadata } from '@/lib/page-metadata'
import { LicenseView } from '@/views/license'

export const metadata = pageMetadata(
  'en',
  '/license',
  'License',
  'Swiss Knife licensing status.',
)

export default function Page() {
  return <LicenseView lang="en" />
}
