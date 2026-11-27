import type { Metadata, Viewport } from 'next'
import { SkipLink } from '@/components/skip-link'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default: 'Swiss Knife — Useful tools. One place.',
    template: '%s — Swiss Knife',
  },
  description:
    'Swiss Knife is a free, open-source, local-first collection of useful tools that make complicated things simple. No accounts. No ads. No paywalls.',
  applicationName: 'Swiss Knife',
  keywords: [
    'tools',
    'utilities',
    'json formatter',
    'uuid generator',
    'hash generator',
    'local-first',
    'open source',
  ],
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#da291c',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="bg-background">
      <body className="font-sans antialiased">
        <SkipLink />
        <div className="flex min-h-dvh flex-col">
          <SiteHeader />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <SiteFooter />
        </div>
      </body>
    </html>
  )
}
