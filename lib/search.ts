import { getCategory, type Tool } from './tools'

export interface SearchResult {
  tool: Tool
  /** A matching alias phrase, when the match came from an alias. */
  matchedPhrase?: string
}

/** Ignores capitals and accents, so "sikistir" finds "sıkıştır". */
function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/ı/g, 'i')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * True when `query` appears in `text` starting at a word boundary, so
 * "comp" matches "compress" but "id" does not match "validate".
 */
function matchesWordStart(text: string, query: string): boolean {
  return ` ${text}`.includes(` ${query}`)
}

/** True when `phrase` appears in `text` as whole words. */
function containsWords(text: string, phrase: string): boolean {
  return ` ${text} `.includes(` ${phrase} `)
}

/**
 * Task-based tool search. Matches against the tool name, description,
 * category, and aliases so natural phrases like "make image smaller"
 * resolve to the right tool. Runs entirely in the browser. `tools` is the
 * list to search, including any admin-edited text, in the page's language.
 * `t` translates category names.
 */
export function searchTools(
  query: string,
  tools: Tool[],
  t: (text: string) => string = (text) => text,
): SearchResult[] {
  const q = normalize(query)
  if (!q) return []

  const terms = q.split(' ').filter(Boolean)

  const scored = tools.map((tool): { result: SearchResult; score: number } => {
    const name = normalize(tool.name)
    const description = normalize(tool.description)
    const categoryName = normalize(t(getCategory(tool.category)?.name ?? ''))
    const aliases = tool.aliases.map(normalize)

    let score = 0
    let matchedPhrase: string | undefined

    // Strong signals: full-query matches.
    if (name === q) score += 120
    if (matchesWordStart(name, q)) score += 60
    if (name.startsWith(q)) score += 20

    for (let i = 0; i < aliases.length; i++) {
      const alias = aliases[i]
      if (alias === q) {
        score += 90
        matchedPhrase = tool.aliases[i]
      } else if (matchesWordStart(alias, q) || containsWords(q, alias)) {
        score += 45
        matchedPhrase = matchedPhrase ?? tool.aliases[i]
      }
    }

    if (matchesWordStart(description, q)) score += 25
    if (matchesWordStart(categoryName, q)) score += 15

    // Per-term partial matches for loose natural phrases. Terms match at
    // the start of a word so short terms like "id" do not hit "validate".
    for (const term of terms) {
      if (term.length < 2) continue
      if (matchesWordStart(name, term)) score += 8
      if (matchesWordStart(description, term)) score += 4
      if (matchesWordStart(categoryName, term)) score += 3
      for (let i = 0; i < aliases.length; i++) {
        if (matchesWordStart(aliases[i], term)) {
          score += 6
          matchedPhrase = matchedPhrase ?? tool.aliases[i]
        }
      }
    }

    return { result: { tool, matchedPhrase }, score }
  })

  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((s) => s.result)
}
