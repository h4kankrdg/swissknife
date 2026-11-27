import 'server-only'
import { cache } from 'react'
import { getSql } from '@/lib/db'
import {
  CATEGORIES,
  POPULAR_TOOL_IDS,
  TOOLS,
  type Category,
  type CategoryId,
  type Tool,
} from '@/lib/tools'

/**
 * The tool list with any admin-edited text applied. lib/tools.ts holds the
 * built-in defaults; the tool_content table overrides name, description and
 * search words. If the database is missing or unreachable, the defaults are
 * used so the public site never breaks because of it.
 */
export const getTools = cache(async (): Promise<Tool[]> => {
  const sql = getSql()
  if (!sql) return TOOLS
  try {
    const rows = (await sql`SELECT tool_id, name, description, aliases FROM tool_content`) as {
      tool_id: string
      name: string
      description: string
      aliases: string[]
    }[]
    const byId = new Map(rows.map((r) => [r.tool_id, r]))
    return TOOLS.map((tool) => {
      const o = byId.get(tool.id)
      return o ? { ...tool, name: o.name, description: o.description, aliases: o.aliases } : tool
    })
  } catch (e) {
    console.error('Swiss Knife: could not load tool text, using defaults', e instanceof Error ? e.message : e)
    return TOOLS
  }
})

export async function getToolById(id: string): Promise<Tool | undefined> {
  return (await getTools()).find((t) => t.id === id)
}

export async function getToolsInCategory(id: CategoryId): Promise<Tool[]> {
  return (await getTools()).filter((t) => t.category === id)
}

export async function getPopularToolList(): Promise<Tool[]> {
  const tools = await getTools()
  return POPULAR_TOOL_IDS.map((id) => tools.find((t) => t.id === id)).filter(
    (t): t is Tool => t?.status === 'available',
  )
}

export function getCategory(id: string): Category | undefined {
  return CATEGORIES.find((c) => c.id === id)
}
