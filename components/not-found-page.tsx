'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { NotFoundMessage } from '@/components/not-found-message'
import { SiteShell } from '@/components/site-shell'
import { Translations } from '@/components/translations'
import { splitPath, type Lang } from '@/lib/i18n'

/**
 * For addresses that don't match any page. They all share one page made in
 * advance, so it starts in English and then uses the address's language.
 */
export function NotFoundPage() {
  const pathname = usePathname()
  const [lang, setLang] = useState<Lang>('en')
  useEffect(() => setLang(splitPath(pathname).lang), [pathname])

  return (
    <Translations lang={lang}>
      <SiteShell lang={lang}>
        <NotFoundMessage />
      </SiteShell>
    </Translations>
  )
}
