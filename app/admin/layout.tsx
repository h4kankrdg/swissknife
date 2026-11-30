import type { Metadata } from 'next'
import { SiteShell } from '@/components/site-shell'

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s — Swiss Knife admin' },
  // Keep admin pages out of search results, and never send the sign-in
  // link (which is in the URL) to other sites as a referrer.
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <SiteShell>
      <div className="mx-auto max-w-3xl px-4 py-8 md:py-10">{children}</div>
    </SiteShell>
  )
}
