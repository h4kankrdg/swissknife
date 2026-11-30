import { pageMetadata } from '@/lib/page-metadata'
import { HomeView } from '@/views/home'

export const metadata = pageMetadata('en', '/')

export default function Page() {
  return <HomeView lang="en" />
}
