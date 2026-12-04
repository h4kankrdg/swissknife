import type { Metadata, Viewport } from 'next'
import { SiteAnalytics } from '@/components/site-analytics'
import { SITE_URL } from '@/lib/site'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Requests, including those to analytics, only say which site they're from,
  // not the full page address. Admin pages don't say anything.
  referrer: 'strict-origin',
  // Shows Google Search Console who owns the site. It is public, so it's safe
  // here, but Search Console stops working if it is removed.
  verification: { google: '09q4ZNo4QRpMI8JMNQayQqAK3vx8Hc9EKK1Hsl9icgE' },
  // Each language's layout adds "— Swiss Knife" to its pages' titles.
  title: 'Swiss Knife — Free Online Tools, No Sign-Up',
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

const THEME_SCRIPT = `try{var t=localStorage.getItem('swiss-knife-theme');if(t==='dark'||(t!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: '#da291c',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    // The theme script changes the class before React starts, so React mustn't complain.
    <html lang="en" className="bg-background" suppressHydrationWarning>
      <head>
        {/* Sets dark mode before the page is drawn, so it never flashes white. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="font-sans antialiased">
        {children}
        {/* Only on the live site, not on previews or other people's copies. */}
        {process.env.VERCEL_ENV === 'production' && <SiteAnalytics />}
      </body>
    </html>
  )
}
