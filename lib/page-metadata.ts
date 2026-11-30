import type { Metadata } from 'next'
import { LANGS, localPath, type Lang } from '@/lib/i18n'
import { getTranslate } from '@/lib/messages'

/** The site's own title and description, used by pages without their own. */
export function siteMetadata(lang: Lang): Metadata {
  const t = getTranslate(lang)
  return {
    title: { default: t('Swiss Knife — Useful tools. One place.'), template: '%s — Swiss Knife' },
    description: t(
      'Swiss Knife is a free, open-source, local-first collection of useful tools that make complicated things simple. No accounts. No ads. No paywalls.',
    ),
  }
}

/** Tells search engines where the same page is in each language. */
export function alternates(path: string): Metadata['alternates'] {
  return {
    languages: {
      ...Object.fromEntries(LANGS.map((lang) => [lang, localPath(lang, path)])),
      'x-default': path,
    },
  }
}

/** Metadata for a page. Give its English address, title and description. */
export function pageMetadata(
  lang: Lang,
  path: string,
  title?: string,
  description?: string,
): Metadata {
  const t = getTranslate(lang)
  return {
    ...(title && { title: t(title) }),
    ...(description && { description: t(description) }),
    alternates: alternates(path),
  }
}
