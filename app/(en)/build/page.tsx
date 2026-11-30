import { pageMetadata } from '@/lib/page-metadata'
import { BuildView } from '@/views/build'

export const metadata = pageMetadata(
  'en',
  '/build',
  'Build for Swiss Knife',
  'Help make complicated things simple. Build a tool, fix a bug, improve the interface, or suggest an idea.',
)

export default function Page() {
  return <BuildView lang="en" />
}
