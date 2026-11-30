import type { ReactNode } from 'react'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { SkipLink } from '@/components/skip-link'
import type { Lang } from '@/lib/i18n'

/** The header and footer around every page. */
export function SiteShell({ lang = 'en', children }: { lang?: Lang; children: ReactNode }) {
  return (
    <div lang={lang}>
      <SkipLink />
      <div className="flex min-h-dvh flex-col">
        <SiteHeader />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </div>
    </div>
  )
}
