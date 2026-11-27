import { TOOLS, getCategory, type Tool } from './tools'

export interface SearchResult {
  tool: Tool
  /** A matching alias phrase, when the match came from an alias. */
  matchedPhrase?: string
}

function normalize(value: string): string {
  return value.toLowerCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim()
}

/**
 * Task-based tool search. Matches against the tool name, description,
 * category, and aliases so natural phrases like "make image smaller"
 * resolve to the right tool. Runs entirely in the browser.
 */
export function searchTools(query: string): SearchResult[] {
  const q = normalize(query)
  if (!q) return []

  const terms = q.split(' ').filter(Boolean)

  const scored = TOOLS.map((tool): { result: SearchResult; score: number } => {
    const name = normalize(tool.name)
    const description = normalize(tool.description)
    const categoryName = normalize(getCategory(tool.category)?.name ?? '')
    const aliases = tool.aliases.map(normalize)

    let score = 0
    let matchedPhrase: string | undefined

    // Strong signals: full-query matches.
    if (name === q) score += 120
    if (name.includes(q)) score += 60
    if (name.startsWith(q)) score += 20

    for (let i = 0; i < aliases.length; i++) {
      const alias = aliases[i]
      if (alias === q) {
        score += 90
        matchedPhrase = tool.aliases[i]
      } else if (alias.includes(q) || q.includes(alias)) {
        score += 45
        matchedPhrase = matchedPhrase ?? tool.aliases[i]
      }
    }

    if (description.includes(q)) score += 25
    if (categoryName.includes(q)) score += 15

    // Per-term partial matches for loose natural phrases.
    for (const term of terms) {
      if (term.length < 2) continue
      if (name.includes(term)) score += 8
      if (description.includes(term)) score += 4
      if (categoryName.includes(term)) score += 3
      for (let i = 0; i < aliases.length; i++) {
        if (aliases[i].includes(term)) {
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
