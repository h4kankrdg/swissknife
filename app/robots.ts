import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

// Admin pages aren't listed here. They need a sign-in, and they already tell
// search engines not to show them. Blocking them here would hide that.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/' }, sitemap: `${SITE_URL}/sitemap.xml` }
}
