import { pageMetadata } from '@/lib/page-metadata'
import { LicenseView } from '@/views/license'

export const metadata = pageMetadata(
  'en',
  '/license',
  'License',
  "How you can use Swiss Knife's code under the MIT License.",
)

export default function Page() {
  return <LicenseView lang="en" />
}
