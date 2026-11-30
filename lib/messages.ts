import 'server-only'
import { createTranslate, type Lang, type Messages, type Translate } from '@/lib/i18n'
import type { Tool } from '@/lib/tools'
import es from '@/messages/es'
import { SEARCH_WORDS } from '@/messages/search-words'
import tr from '@/messages/tr'

const MESSAGES: Record<Lang, Messages> = { en: {}, tr, es }

const TRANSLATE: Record<Lang, Translate> = {
  en: createTranslate(null),
  tr: createTranslate(tr),
  es: createTranslate(es),
}

/** Translates text in server components. Client components use useT(). */
export function getTranslate(lang: Lang): Translate {
  return TRANSLATE[lang]
}

/**
 * A tool in the page's language. Text that an admin has changed has no
 * translation, so it is shown exactly as they wrote it.
 */
export function localizeTool(tool: Tool, lang: Lang): Tool {
  if (lang === 'en') return tool
  const exact = (text: string) => (Object.hasOwn(MESSAGES[lang], text) ? MESSAGES[lang][text] : text)
  return {
    ...tool,
    name: exact(tool.name),
    description: exact(tool.description),
    aliases: [...(SEARCH_WORDS[lang][tool.id] ?? []), ...tool.aliases],
  }
}
