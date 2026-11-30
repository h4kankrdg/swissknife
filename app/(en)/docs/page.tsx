import { pageMetadata } from '@/lib/page-metadata'
import { DocsView } from '@/views/docs'

export const metadata = pageMetadata(
  'en',
  '/docs',
  'Documentation',
  'How Swiss Knife works and how to contribute.',
)

export default function Page() {
  return <DocsView lang="en" />
}
