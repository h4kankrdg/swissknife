import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { SiteShell } from '@/components/site-shell'
import { Translations } from '@/components/translations'
import { OTHER_LANGS, isOtherLang } from '@/lib/i18n'
import { siteMetadata } from '@/lib/page-metadata'

// English pages have no prefix, so they are in app/(en).
export const dynamicParams = false

export function generateStaticParams() {
  return OTHER_LANGS.map((lang) => ({ lang }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  return isOtherLang(lang) ? siteMetadata(lang) : {}
}

export default async function TranslatedLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  if (!isOtherLang(lang)) notFound()
  return (
    <Translations lang={lang}>
      <SiteShell lang={lang}>{children}</SiteShell>
    </Translations>
  )
}
