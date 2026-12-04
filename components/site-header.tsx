'use client'

import { Link, useT } from '@/components/i18n'
import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { LanguageMenu } from '@/components/language-menu'
import { ThemeSwitch } from '@/components/theme-switch'
import { Logo } from '@/components/logo'
import { splitPath } from '@/lib/i18n'
import { cn } from '@/lib/utils'

const NAV_LINKS = [
  { href: '/tools', label: 'Tools' },
  { href: '/categories', label: 'Categories' },
  { href: '/build', label: 'Build for us' },
  { href: '/feedback', label: 'Email us' },
  { href: '/about', label: 'About' },
]

export function SiteHeader() {
  const t = useT()
  const [open, setOpen] = useState(false)
  const { path } = splitPath(usePathname())

  const isActive = (href: string) =>
    path === href || path.startsWith(href + '/')

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 md:px-8">
        <Link
          href="/"
          className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          aria-label={t('Swiss Knife, home')}
          onClick={() => setOpen(false)}
        >
          <Logo />
        </Link>

        <nav aria-label={t('Primary')} className="ml-auto hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={isActive(link.href) ? 'page' : undefined}
                  className={cn(
                    'rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-muted',
                    isActive(link.href)
                      ? 'text-primary'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {t(link.label)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1">
          <ThemeSwitch />
          <LanguageMenu />
          <button
          type="button"
          className="inline-flex size-10 items-center justify-center rounded-md text-foreground hover:bg-muted lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? t('Close menu') : t('Open menu')}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M6 6l12 12M18 6L6 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M4 7h16M4 12h16M4 17h16"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          )}
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          aria-label={t('Primary')}
          className="border-t border-border lg:hidden"
        >
          <ul className="mx-auto max-w-6xl px-4 py-2 md:px-8">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={isActive(link.href) ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                  className={cn(
                    'block rounded-md px-3 py-3 text-base font-medium',
                    isActive(link.href)
                      ? 'bg-muted text-primary'
                      : 'text-foreground hover:bg-muted',
                  )}
                >
                  {t(link.label)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  )
}
