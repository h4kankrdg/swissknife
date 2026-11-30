'use client'

import { useT } from '@/components/i18n'
export function SkipLink() {
  const t = useT()
  return (
    <a
      href="#main-content"
      className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:absolute focus:left-4 focus:top-4"
    >
      {t('Skip to content')}
    </a>
  )
}
