import type { ReactNode } from 'react'
import { SiteShell } from '@/components/site-shell'
import { siteMetadata } from '@/lib/page-metadata'

export const metadata = siteMetadata('en')

export default function EnglishLayout({ children }: { children: ReactNode }) {
  return <SiteShell>{children}</SiteShell>
}
