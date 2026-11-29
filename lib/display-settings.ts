/** Rules for which tools are shown and which are Popular. Pure, so it can be tested on its own. */

export interface DisplaySettings {
  /** Tools hidden from the whole site. Tools not listed are shown. */
  hidden: string[]
  /** Tools under "Popular tools" on the homepage, in order. */
  popular: string[]
}

/** Keep known tool IDs only, without duplicates, in their original order. */
export function cleanIds(ids: readonly unknown[], knownIds: readonly string[]): string[] {
  const known = new Set(knownIds)
  const kept = new Set<string>()
  for (const id of ids) {
    if (typeof id === 'string' && known.has(id)) kept.add(id)
  }
  return [...kept]
}

export function validateDisplaySettings(
  raw: { hidden: readonly unknown[]; popular: readonly unknown[] },
  knownIds: readonly string[],
): { ok: true; value: DisplaySettings } | { ok: false; message: string } {
  const hidden = cleanIds(raw.hidden, knownIds)
  const popular = cleanIds(raw.popular, knownIds)
  if (hidden.length >= knownIds.length) {
    return { ok: false, message: 'Keep at least one tool visible.' }
  }
  return { ok: true, value: { hidden, popular } }
}

/** Popular tools stay in the list while hidden, so they return to their place when shown again. */
export function visiblePopularIds(settings: DisplaySettings): string[] {
  const hidden = new Set(settings.hidden)
  return settings.popular.filter((id) => !hidden.has(id))
}
