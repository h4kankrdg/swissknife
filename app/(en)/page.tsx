import { homeMetadata } from '@/lib/page-metadata'
import { HomeView } from '@/views/home'

export const metadata = homeMetadata('en')

export default function Page() {
  return <HomeView lang="en" />
}
