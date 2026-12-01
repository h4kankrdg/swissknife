import { splitPath } from './i18n'

/**
 * Pages that analytics must never hear about. The key in a file transfer
 * link is in its address, and so is the token in an admin sign-in link.
 */
const PRIVATE_PAGES = ['/tools/file-transfer', '/admin']

export function isPrivatePage(pathname: string): boolean {
  const path = splitPath(pathname).path.toLowerCase()
  return PRIVATE_PAGES.some((page) => path === page || path.startsWith(`${page}/`))
}

/**
 * The address to send, or null to send nothing. Vercel's script includes
 * everything after ? and #, sometimes with another page's path, so those
 * parts are always removed, even on pages that aren't private.
 */
export function analyticsUrl(address: string): string | null {
  if (!URL.canParse(address)) return null
  const { origin, pathname } = new URL(address)
  return isPrivatePage(pathname) ? null : origin + pathname
}
