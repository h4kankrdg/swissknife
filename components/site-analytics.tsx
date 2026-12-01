'use client'

import { Analytics, type BeforeSendEvent } from '@vercel/analytics/next'
import { usePathname } from 'next/navigation'
import { analyticsUrl, isPrivatePage } from '@/lib/analytics'

// The script keeps using this after someone moves to a private page.
function beforeSend(event: BeforeSendEvent): BeforeSendEvent | null {
  const url = analyticsUrl(event.url)
  return url === null ? null : { ...event, url }
}

/** Counts page views with Vercel Web Analytics. See lib/analytics.ts. */
export function SiteAnalytics() {
  // Doesn't load the script if this is the first page someone opens.
  if (isPrivatePage(usePathname())) return null
  return <Analytics beforeSend={beforeSend} />
}
