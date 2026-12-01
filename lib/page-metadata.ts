import type { Metadata } from 'next'
import { LANGS, localPath, type Lang } from '@/lib/i18n'
import { getTranslate } from '@/lib/messages'

const SITE_TITLE = 'Swiss Knife — Free Online Tools, No Sign-Up'
const SITE_DESCRIPTION =
  'Free tools for photos, videos, PDFs, text and more. No sign-up or ads. Your files are never stored on our servers.'

const OG_LOCALES: Record<Lang, string> = { en: 'en_US', tr: 'tr_TR', es: 'es_ES' }

/** Defaults for pages without their own metadata. */
export function siteMetadata(lang: Lang): Metadata {
  const t = getTranslate(lang)
  return {
    title: { default: t(SITE_TITLE), template: '%s — Swiss Knife' },
    description: t(SITE_DESCRIPTION),
  }
}

/** Where the same page is in each language. Also used by the sitemap. */
export function languageAddresses(path: string): Record<string, string> {
  return {
    ...Object.fromEntries(LANGS.map((lang) => [lang, localPath(lang, path)])),
    'x-default': path,
  }
}

/**
 * Metadata for a page, with text that is already in its language: the title
 * and description, its main address, its other languages, and the preview
 * shown when someone shares its link.
 */
export function fullMetadata(
  lang: Lang,
  path: string,
  title: string,
  description: string,
): Metadata {
  const url = localPath(lang, path)
  return {
    title,
    description,
    alternates: { canonical: url, languages: languageAddresses(path) },
    openGraph: {
      type: 'website',
      siteName: 'Swiss Knife',
      locale: OG_LOCALES[lang],
      url,
      title,
      description,
      images: [{ url: '/share.png', width: 1200, height: 630, alt: 'Swiss Knife' }],
    },
    twitter: { card: 'summary_large_image' },
  }
}

/** Metadata for a page. Give its English address, title and description. */
export function pageMetadata(
  lang: Lang,
  path: string,
  title: string,
  description: string,
): Metadata {
  const t = getTranslate(lang)
  return fullMetadata(lang, path, t(title), t(description))
}

/** The home page's title already has the site's name in it. */
export function homeMetadata(lang: Lang): Metadata {
  const t = getTranslate(lang)
  const title = t(SITE_TITLE)
  return {
    ...fullMetadata(lang, '/', title, t(SITE_DESCRIPTION)),
    title: { absolute: title },
  }
}
