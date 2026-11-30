import { pageMetadata } from '@/lib/page-metadata'
import { AboutView } from '@/views/about'

export const metadata = pageMetadata(
  'en',
  '/about',
  'About',
  'Swiss Knife is a free, open-source collection of useful tools built by the community of The Swiss Knife Project.',
)

export default function Page() {
  return <AboutView lang="en" />
}
