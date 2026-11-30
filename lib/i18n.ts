/**
 * Languages. English text stays in the code and is also the key for its
 * translations in messages/. Text without a translation is shown in English.
 * Pure, so it can be tested on its own.
 */

export const LANGS = ['en', 'tr', 'es'] as const
export type Lang = (typeof LANGS)[number]
/** English pages have no prefix: /tools, /tr/tools, /es/tools. */
export type OtherLang = Exclude<Lang, 'en'>
export const OTHER_LANGS: readonly OtherLang[] = ['tr', 'es']

export const LANG_NAMES: Record<Lang, string> = {
  en: 'English',
  tr: 'Türkçe',
  es: 'Español',
}

export function isOtherLang(value: string): value is OtherLang {
  return (OTHER_LANGS as readonly string[]).includes(value)
}

/** "/tr/tools" is Turkish "/tools", and "/tools" is English. */
export function splitPath(pathname: string): { lang: Lang; path: string } {
  const [, first = '', ...rest] = pathname.split('/')
  return isOtherLang(first)
    ? { lang: first, path: `/${rest.join('/')}` }
    : { lang: 'en', path: pathname || '/' }
}

/** Admin pages and files exist only once, without a language. */
function hasLanguages(path: string): boolean {
  return /^\/(?!\/)/.test(path) && !/^\/admin(\/|$)/.test(path) && !/\.[a-z]+$/.test(path)
}

/** The address of an English page, such as "/tools", in another language. */
export function localPath(lang: Lang, path: string): string {
  if (lang === 'en' || !hasLanguages(path)) return path
  return path === '/' ? `/${lang}` : `/${lang}${path}`
}

export type Messages = Record<string, string>
export type Value = string | number

/** Replace {0}, {1} and so on. */
export function fillIn(text: string, values: readonly Value[]): string {
  return text.replace(/\{(\d)\}/g, (all, n) => (n in values ? String(values[Number(n)]) : all))
}

interface Pattern {
  regex: RegExp
  order: number[]
  translation: string
  /** Letters that must match exactly. The most specific pattern wins. */
  fixed: number
}

const MIN_FIXED = 10

function toPattern(key: string, translation: string): Pattern {
  const order: number[] = []
  const source = key.replace(/\{(\d)\}|[.*+?^${}()|[\]\\]/g, (found, n) => {
    if (n === undefined) return `\\${found}`
    order.push(Number(n))
    return '(.+?)'
  })
  return {
    regex: new RegExp(`^${source}$`, 's'),
    order,
    translation,
    fixed: key.replace(/\{\d\}/g, '').length,
  }
}

/**
 * Make a function that translates text. Values fill in {0}, {1} and so on.
 *
 * Messages made outside components, such as "This file is 3 MB.", already
 * have their values in them. They are matched against keys with
 * placeholders, such as "This file is {0}."
 */
export function createTranslate(messages: Messages | null) {
  let patterns: Pattern[] | null = null

  function findByPattern(text: string): string | null {
    if (!messages) return null
    patterns ??= Object.entries(messages)
      .filter(([key]) => /\{\d\}/.test(key))
      .map(([key, translation]) => toPattern(key, translation))
      // Short keys, such as "{0} of {1}", could match unrelated text.
      .filter((pattern) => pattern.fixed >= MIN_FIXED)
      .sort((a, b) => b.fixed - a.fixed)
    for (const { regex, order, translation } of patterns) {
      const match = regex.exec(text)
      if (!match) continue
      const values: string[] = []
      order.forEach((n, i) => (values[n] = match[i + 1]))
      return fillIn(translation, values)
    }
    return null
  }

  return (text: string, ...values: Value[]): string => {
    if (messages && Object.hasOwn(messages, text)) return fillIn(messages[text], values)
    if (values.length > 0) return fillIn(text, values)
    return findByPattern(text) ?? text
  }
}

export type Translate = ReturnType<typeof createTranslate>
