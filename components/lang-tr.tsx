'use client'

import type { ReactNode } from 'react'
import { LangProvider } from '@/components/i18n'
import { createTranslate } from '@/lib/i18n'
import messages from '@/messages/tr'

const translate = createTranslate(messages)

/** Use Translations instead, which loads this only when needed. */
export function Turkish({ children }: { children: ReactNode }) {
  return (
    <LangProvider lang="tr" t={translate}>
      {children}
    </LangProvider>
  )
}
