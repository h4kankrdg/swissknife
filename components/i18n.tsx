'use client'

import NextLink from 'next/link'
import { createContext, useContext, useEffect, type ComponentProps, type ReactNode } from 'react'
import { createTranslate, localPath, type Lang, type Translate } from '@/lib/i18n'

/** English needs no translations, so English pages don't load any. */
const LangContext = createContext<{ lang: Lang; t: Translate }>({
  lang: 'en',
  t: createTranslate(null),
})

export function useLang(): Lang {
  return useContext(LangContext).lang
}

/** Translates text into the page's language. See lib/i18n.ts. */
export function useT(): Translate {
  return useContext(LangContext).t
}

export function LangProvider({
  lang,
  t,
  children,
}: {
  lang: Lang
  t: Translate
  children: ReactNode
}) {
  // The page's <html> is shared by every language, so its lang is set here.
  useEffect(() => {
    document.documentElement.lang = lang
    return () => {
      document.documentElement.lang = 'en'
    }
  }, [lang])
  return <LangContext value={{ lang, t }}>{children}</LangContext>
}

/** A link to a page in the current language. Write the English address. */
export function Link({
  href,
  ...props
}: Omit<ComponentProps<typeof NextLink>, 'href'> & { href: string }) {
  return <NextLink href={localPath(useLang(), href)} {...props} />
}
