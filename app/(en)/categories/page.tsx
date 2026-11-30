import { pageMetadata } from '@/lib/page-metadata'
import { CategoriesView } from '@/views/categories'

export const metadata = pageMetadata(
  'en',
  '/categories',
  'Categories',
  'Browse Swiss Knife tools by category.',
)

export default function Page() {
  return <CategoriesView lang="en" />
}
