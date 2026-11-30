import 'server-only'
import en from '@/content/help/en'
import es from '@/content/help/es'
import tr from '@/content/help/tr'
import type { Lang } from '@/lib/i18n'

export interface HelpText {
  /** The page's title in search results, which adds "— Swiss Knife". */
  title: string
  steps: string[]
  /** Questions and their answers. */
  faq: [question: string, answer: string][]
}

const HELP: Record<Lang, Record<string, HelpText>> = { en, tr, es }

export function getHelp(lang: Lang, toolId: string): HelpText | undefined {
  return Object.hasOwn(HELP[lang], toolId) ? HELP[lang][toolId] : undefined
}
