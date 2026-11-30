'use client'

import dynamic from 'next/dynamic'
import type { ReactNode } from 'react'
import type { Lang } from '@/lib/i18n'

// Loaded separately, so a page only gets the text for its own language.
const PROVIDERS = {
  tr: dynamic(() => import('@/components/lang-tr').then((m) => m.Turkish)),
  es: dynamic(() => import('@/components/lang-es').then((m) => m.Spanish)),
}

/** Makes useT() translate for everything inside. English needs nothing. */
export function Translations({ lang, children }: { lang: Lang; children: ReactNode }) {
  if (lang === 'en') return children
  const Provider = PROVIDERS[lang]
  return <Provider>{children}</Provider>
}
