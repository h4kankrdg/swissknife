'use client'

import type { ReactNode } from 'react'
import { LangProvider } from '@/components/i18n'
import { createTranslate } from '@/lib/i18n'
import messages from '@/messages/es'

const translate = createTranslate(messages)

/** Use Translations instead, which loads this only when needed. */
export function Spanish({ children }: { children: ReactNode }) {
  return (
    <LangProvider lang="es" t={translate}>
      {children}
    </LangProvider>
  )
}
