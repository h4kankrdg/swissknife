import type { Metadata, Viewport } from 'next'
import { Analytics } from '@vercel/analytics/next'
import { SITE_URL } from '@/lib/site'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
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
        {children}
        <Analytics />
      </body>
    </html>
  )
}
