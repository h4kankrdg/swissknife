import 'server-only'
import { cache } from 'react'
import { getSql, readWithRetry } from '@/lib/db'
import { cleanIds, visiblePopularIds, type DisplaySettings } from '@/lib/display-settings'
import { POPULAR_TOOL_IDS, TOOLS, type CategoryId, type Tool } from '@/lib/tools'

/*
 * The tools as the site should show them: lib/tools.ts holds the built-in
 * defaults, and the database adds admin changes (text, hidden tools and the
 * Popular list). The public site must never break because of the database,
 * so each read is retried and then falls back to the defaults.
 */

const TOOL_IDS = TOOLS.map((t) => t.id)

export const DEFAULT_DISPLAY: DisplaySettings = { hidden: [], popular: POPULAR_TOOL_IDS }

function logFallback(what: string, e: unknown) {
  console.error(`Swiss Knife: could not load ${what}, using defaults`, e instanceof Error ? e.message : e)
}

/** Every tool with admin-edited text applied, including hidden ones. For admin pages. */
export const getAllTools = cache(async (): Promise<Tool[]> => {
  const sql = getSql()
  if (!sql) return TOOLS
  try {
    const rows = (await readWithRetry(
      () => sql`SELECT tool_id, name, description, aliases FROM tool_content`,
    )) as { tool_id: string; name: string; description: string; aliases: string[] }[]
    const byId = new Map(rows.map((r) => [r.tool_id, r]))
    return TOOLS.map((tool) => {
      const o = byId.get(tool.id)
      return o ? { ...tool, name: o.name, description: o.description, aliases: o.aliases } : tool
    })
  } catch (e) {
    logFallback('tool text', e)
    return TOOLS
  }
})

/**
 * The saved display settings. Throws when the database cannot be read, so
 * the admin form never shows defaults that a save would then make real.
 */
export async function loadDisplaySettings(): Promise<DisplaySettings> {
  const sql = getSql()
  if (!sql) throw new Error('The database is not connected.')
  const rows = (await readWithRetry(
    () => sql`SELECT hidden, popular FROM display_settings`,
  )) as DisplaySettings[]
  const saved = rows[0]
  if (!saved) return DEFAULT_DISPLAY
  // Ignore tools that have since been removed from the code.
  return { hidden: cleanIds(saved.hidden, TOOL_IDS), popular: cleanIds(saved.popular, TOOL_IDS) }
}

/** Display settings for public pages: falls back to the defaults. */
const getDisplaySettings = cache(async (): Promise<DisplaySettings> => {
  if (!getSql()) return DEFAULT_DISPLAY
  try {
    return await loadDisplaySettings()
  } catch (e) {
    logFallback('display settings', e)
    return DEFAULT_DISPLAY
  }
})

/** The tools visitors can see. Use this for everything public. */
export const getTools = cache(async (): Promise<Tool[]> => {
  const [tools, { hidden }] = await Promise.all([getAllTools(), getDisplaySettings()])
  return tools.filter((t) => !hidden.includes(t.id))
})

/** A visible tool, or undefined if it is hidden or does not exist. */
export async function getToolById(id: string): Promise<Tool | undefined> {
  return (await getTools()).find((t) => t.id === id)
}

export async function getToolsInCategory(id: CategoryId): Promise<Tool[]> {
  return (await getTools()).filter((t) => t.category === id)
}

export async function getPopularToolList(): Promise<Tool[]> {
  const [tools, settings] = await Promise.all([getTools(), getDisplaySettings()])
  return visiblePopularIds(settings)
    .map((id) => tools.find((t) => t.id === id))
    .filter((t): t is Tool => t?.status === 'available')
}
