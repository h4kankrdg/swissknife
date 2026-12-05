'use client'

import { Link, useT } from '@/components/i18n'
import { Logo } from '@/components/logo'
import { DonateLink } from '@/components/donate-link'
import { DONATION_URL, GITHUB_URL } from '@/lib/site'

const CONTACT_EMAIL = 'theswissknifeproject@gmail.com'

export function SiteFooter() {
  const t = useT()
  return (
    <footer className="mt-auto">
      <div className="mx-auto grid max-w-6xl gap-8 border-t-2 border-foreground px-4 py-10 sm:grid-cols-2 md:grid-cols-4 md:px-8">
        <div className="sm:col-span-2 md:col-span-1">
          <Logo />
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
            {t('Developed by the community of The Swiss Knife Project.')}
          </p>
        </div>

        <nav aria-label={t('Community')}>
          <h2 className="text-sm font-medium text-foreground">{t('Community')}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/build" className="text-muted-foreground hover:text-primary hover:underline">
                {t('Build for Swiss Knife')}
              </Link>
            </li>
            <li>
              <Link href="/feedback" className="text-muted-foreground hover:text-primary hover:underline">
                {t('Email us')}
              </Link>
            </li>
            <li>
              <Link href="/docs" className="text-muted-foreground hover:text-primary hover:underline">
                {t('Documentation')}
              </Link>
            </li>
            {DONATION_URL && (
              <li>
                <DonateLink className="text-muted-foreground hover:text-primary hover:underline" />
              </li>
            )}
          </ul>
        </nav>

        <nav aria-label={t('Project')}>
          <h2 className="text-sm font-medium text-foreground">{t('Project')}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/privacy" className="text-muted-foreground hover:text-primary hover:underline">
                {t('Privacy')}
              </Link>
            </li>
            <li>
              <Link href="/about#faq" className="text-muted-foreground hover:text-primary hover:underline">
                {t('FAQ')}
              </Link>
            </li>
            <li>
              <Link href="/license" className="text-muted-foreground hover:text-primary hover:underline">
                {t('License')}
              </Link>
            </li>
            <li>
              <a href={GITHUB_URL} className="text-muted-foreground hover:text-primary hover:underline">
                {t('GitHub')}
              </a>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-medium text-foreground">{t('Contact')}</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="break-all text-muted-foreground hover:text-primary hover:underline"
              >
                {CONTACT_EMAIL}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div>
        <div className="mx-auto max-w-6xl border-t border-border px-4 py-4 md:px-8">
          <p className="text-xs text-muted-foreground">
            {t('Swiss Knife — free, open source, local-first. Make complicated things simple.')}
          </p>
        </div>
      </div>
    </footer>
  )
}
