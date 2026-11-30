import { pageMetadata } from '@/lib/page-metadata'
import { ToolsView } from '@/views/tools'

export const metadata = pageMetadata(
  'en',
  '/tools',
  'All Free Online Tools',
  'Free tools designed to make everyday tasks simpler.',
)

export default function Page() {
  return <ToolsView lang="en" />
}
