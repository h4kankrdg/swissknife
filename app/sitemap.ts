import type { MetadataRoute } from 'next'
import { LANGS, localPath } from '@/lib/i18n'
import { languageAddresses } from '@/lib/page-metadata'
import { SITE_URL } from '@/lib/site'
import { getTools } from '@/lib/tool-content'
import { getCategoriesWithTools } from '@/lib/tools'

const PAGES = '/ /tools /categories /about /build /docs /feedback /privacy /license'.split(' ')

/** Every public page in every language. Hidden tools and empty categories are left out. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const tools = await getTools()
  const paths = [
    ...PAGES,
    ...tools.filter((tool) => tool.status === 'available').map((tool) => `/tools/${tool.id}`),
    ...getCategoriesWithTools(tools).map((category) => `/categories/${category.id}`),
  ]
  const full = (path: string) => new URL(path, SITE_URL).href
  return paths.flatMap((path) => {
    const languages = Object.fromEntries(
      Object.entries(languageAddresses(path)).map(([lang, address]) => [lang, full(address)]),
    )
    return LANGS.map((lang) => ({ url: full(localPath(lang, path)), alternates: { languages } }))
  })
}
