'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useLang, useT } from '@/components/i18n'
import { LANGS, LANG_NAMES, localPath, splitPath, type Lang } from '@/lib/i18n'

const SAVED = 'swiss-knife-language'

// Only the page that someone arrives on can switch by itself. After that,
// they may have chosen to go to an English page.
let arrived = false

function readSaved(): Lang | null {
  try {
    const saved = localStorage.getItem(SAVED)
    return LANGS.find((lang) => lang === saved) ?? null
  } catch {
    return null // Storage can be turned off.
  }
}

export function LanguageMenu() {
  const lang = useLang()
  const t = useT()
  const router = useRouter()
  const pathname = usePathname()
  const { lang: addressLang, path } = splitPath(pathname)

  // Addresses without a language open in the saved one. Addresses with a
  // language, such as /tr/tools, always open in that language.
  useEffect(() => {
    if (arrived) return
    arrived = true
    const saved = readSaved()
    if (addressLang !== 'en' || !saved) return
    const target = localPath(saved, path)
    if (target !== path) router.replace(target + location.search + location.hash)
  }, [addressLang, path, router])

  // Admin pages are only in English.
  if (localPath('tr', path) === path) return null

  function choose(next: Lang) {
    try {
      localStorage.setItem(SAVED, next)
    } catch {
      // The language still changes. It just isn't remembered.
    }
    router.push(localPath(next, path) + location.search + location.hash)
  }

  return (
    <div className="relative">
      <label htmlFor="site-language" className="sr-only">
        {t('Language')}
      </label>
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground"
      >
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
        <path
          d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"
          stroke="currentColor"
          strokeWidth="2"
        />
      </svg>
      <select
        id="site-language"
        value={lang}
        onChange={(e) => choose(e.target.value as Lang)}
        className="h-10 rounded-md border border-border bg-background pl-8 pr-2 text-sm font-medium text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {LANGS.map((code) => (
          <option key={code} value={code} lang={code}>
            {LANG_NAMES[code]}
          </option>
        ))}
      </select>
    </div>
  )
}
