/** Validation for admin-edited tool text. Pure, so it can be tested on its own. */

export const NAME_MAX = 60
export const DESCRIPTION_MAX = 200
export const ALIAS_MAX = 40
export const ALIASES_MAX = 20

export interface ToolText {
  name: string
  description: string
  aliases: string[]
}

export type ToolTextErrors = Partial<Record<keyof ToolText, string>>

/** Search words come one per line or comma-separated. */
export function parseAliases(raw: string): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const part of raw.split(/[\n,]/)) {
    const alias = part.trim().replace(/\s+/g, ' ')
    const key = alias.toLowerCase()
    if (alias && !seen.has(key)) {
      seen.add(key)
      out.push(alias)
    }
  }
  return out
}

export function validateToolText(raw: {
  name: unknown
  description: unknown
  aliases: unknown
}): { ok: true; value: ToolText } | { ok: false; errors: ToolTextErrors } {
  const name = String(raw.name ?? '').trim().replace(/\s+/g, ' ')
  const description = String(raw.description ?? '').trim().replace(/\s+/g, ' ')
  const aliases = parseAliases(String(raw.aliases ?? ''))

  const errors: ToolTextErrors = {}
  if (!name) errors.name = 'Enter a name.'
  else if (name.length > NAME_MAX) errors.name = `Keep the name under ${NAME_MAX} characters.`
  if (!description) errors.description = 'Enter a description.'
  else if (description.length > DESCRIPTION_MAX)
    errors.description = `Keep the description under ${DESCRIPTION_MAX} characters.`
  if (aliases.length > ALIASES_MAX) errors.aliases = `Use at most ${ALIASES_MAX} search words.`
  else if (aliases.some((a) => a.length > ALIAS_MAX))
    errors.aliases = `Each search word or phrase must be under ${ALIAS_MAX} characters.`

  if (Object.keys(errors).length) return { ok: false, errors }
  return { ok: true, value: { name, description, aliases } }
}
