'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { getSql } from '@/lib/db'
import { requestLoginLink, requireAdmin, signInWithToken, signOut } from '@/lib/admin-auth'
import { TOOLS } from '@/lib/tools'
import { validateToolText, type ToolTextErrors } from '@/lib/tool-text'
import { validateDisplaySettings, type DisplaySettings } from '@/lib/display-settings'
import { isId, removeFile } from '@/lib/stored-files'

// Server actions are public endpoints: every action that changes data calls
// requireAdmin() first. Next.js also rejects actions posted from other origins.

export interface FormState {
  status: 'idle' | 'success' | 'error'
  message: string
  errors?: ToolTextErrors
}

export async function requestLinkAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get('email') ?? '')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return { status: 'error', message: 'Enter a valid email address.' }
  }
  const result = await requestLoginLink(email)
  if (result === 'unavailable') {
    return { status: 'error', message: 'Sign-in is not available right now. The database or email service is not set up.' }
  }
  if (result === 'rate-limited') {
    return { status: 'error', message: 'Too many sign-in requests. Wait 15 minutes and try again.' }
  }
  return {
    status: 'success',
    message: 'If that address belongs to an admin, a sign-in link is on its way. It expires in 15 minutes.',
  }
}

export async function verifyLinkAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const ok = await signInWithToken(String(formData.get('token') ?? ''))
  if (!ok) {
    return { status: 'error', message: 'This link is invalid, expired or already used. Ask for a new one.' }
  }
  redirect('/admin')
}

export async function signOutAction(): Promise<void> {
  await signOut()
  redirect('/admin/login')
}

function knownTool(id: string) {
  return TOOLS.some((t) => t.id === id)
}

/** Rebuild public pages so a change shows without a redeploy. */
function refreshSite() {
  revalidatePath('/', 'layout')
  revalidatePath('/sitemap.xml')
}

export async function saveToolAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin()
  const toolId = String(formData.get('toolId') ?? '')
  const sql = getSql()
  if (!knownTool(toolId) || !sql) return { status: 'error', message: 'This tool cannot be edited.' }

  const result = validateToolText({
    name: formData.get('name'),
    description: formData.get('description'),
    aliases: formData.get('aliases'),
  })
  if (!result.ok) return { status: 'error', message: 'Please fix the highlighted fields.', errors: result.errors }
  const { name, description, aliases } = result.value

  await sql.transaction([
    sql`INSERT INTO tool_content (tool_id, name, description, aliases, updated_at, updated_by)
        VALUES (${toolId}, ${name}, ${description}, ${aliases}, now(), ${admin})
        ON CONFLICT (tool_id) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description,
          aliases = EXCLUDED.aliases, updated_at = now(), updated_by = EXCLUDED.updated_by`,
    sql`INSERT INTO tool_content_history (tool_id, name, description, aliases, action, changed_by)
        VALUES (${toolId}, ${name}, ${description}, ${aliases}, 'edit', ${admin})`,
  ])
  refreshSite()
  return { status: 'success', message: 'Saved. The site shows the new text now.' }
}

export async function restoreVersionAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin()
  const toolId = String(formData.get('toolId') ?? '')
  const historyId = Number(formData.get('historyId'))
  const sql = getSql()
  if (!knownTool(toolId) || !sql || !Number.isSafeInteger(historyId)) return

  const rows = (await sql`
    SELECT name, description, aliases FROM tool_content_history
    WHERE id = ${historyId} AND tool_id = ${toolId}`) as {
    name: string | null
    description: string | null
    aliases: string[] | null
  }[]
  const version = rows[0]
  if (!version) return

  if (version.name === null) {
    // That version was the built-in text.
    await resetTool(sql, toolId, admin)
  } else {
    await sql.transaction([
      sql`INSERT INTO tool_content (tool_id, name, description, aliases, updated_at, updated_by)
          VALUES (${toolId}, ${version.name}, ${version.description}, ${version.aliases}, now(), ${admin})
          ON CONFLICT (tool_id) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description,
            aliases = EXCLUDED.aliases, updated_at = now(), updated_by = EXCLUDED.updated_by`,
      sql`INSERT INTO tool_content_history (tool_id, name, description, aliases, action, changed_by)
          VALUES (${toolId}, ${version.name}, ${version.description}, ${version.aliases}, 'restore', ${admin})`,
    ])
  }
  refreshSite()
}

export async function resetToolAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin()
  const toolId = String(formData.get('toolId') ?? '')
  const sql = getSql()
  if (!knownTool(toolId) || !sql) return
  await resetTool(sql, toolId, admin)
  refreshSite()
}

async function resetTool(sql: NonNullable<ReturnType<typeof getSql>>, toolId: string, admin: string) {
  await sql.transaction([
    sql`DELETE FROM tool_content WHERE tool_id = ${toolId}`,
    sql`INSERT INTO tool_content_history (tool_id, action, changed_by) VALUES (${toolId}, 'reset', ${admin})`,
  ])
}

// ---- Hidden tools and the Popular list ----

type Sql = NonNullable<ReturnType<typeof getSql>>

const TOOL_IDS = TOOLS.map((t) => t.id)

async function writeDisplay(
  sql: Sql,
  { hidden, popular }: DisplaySettings,
  action: 'edit' | 'restore',
  admin: string,
) {
  await sql.transaction([
    sql`INSERT INTO display_settings (id, hidden, popular, updated_at, updated_by)
        VALUES (true, ${hidden}::text[], ${popular}::text[], now(), ${admin})
        ON CONFLICT (id) DO UPDATE SET hidden = EXCLUDED.hidden, popular = EXCLUDED.popular,
          updated_at = now(), updated_by = EXCLUDED.updated_by`,
    sql`INSERT INTO display_settings_history (hidden, popular, action, changed_by)
        VALUES (${hidden}::text[], ${popular}::text[], ${action}, ${admin})`,
  ])
}

async function resetDisplay(sql: Sql, admin: string) {
  await sql.transaction([
    sql`DELETE FROM display_settings`,
    sql`INSERT INTO display_settings_history (action, changed_by) VALUES ('reset', ${admin})`,
  ])
}

export async function saveDisplayAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const admin = await requireAdmin()
  const sql = getSql()
  if (!sql) return { status: 'error', message: 'The database is not connected.' }

  const result = validateDisplaySettings(
    { hidden: formData.getAll('hidden'), popular: formData.getAll('popular') },
    TOOL_IDS,
  )
  if (!result.ok) return { status: 'error', message: result.message }

  await writeDisplay(sql, result.value, 'edit', admin)
  refreshSite()
  return { status: 'success', message: 'Saved. The site is updated.' }
}

export async function restoreDisplayAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin()
  const historyId = Number(formData.get('historyId'))
  const sql = getSql()
  if (!sql || !Number.isSafeInteger(historyId)) return

  const rows = (await sql`
    SELECT hidden, popular FROM display_settings_history WHERE id = ${historyId}`) as {
    hidden: string[] | null
    popular: string[] | null
  }[]
  const version = rows[0]
  if (!version) return

  if (version.hidden === null || version.popular === null) {
    // That version was the original settings.
    await resetDisplay(sql, admin)
  } else {
    // Check again: tools may have been removed from the code since then.
    const result = validateDisplaySettings(
      { hidden: version.hidden, popular: version.popular },
      TOOL_IDS,
    )
    if (!result.ok) return
    await writeDisplay(sql, result.value, 'restore', admin)
  }
  refreshSite()
}

export async function resetDisplayAction(): Promise<void> {
  const admin = await requireAdmin()
  const sql = getSql()
  if (!sql) return
  await resetDisplay(sql, admin)
  refreshSite()
}

export async function deleteFileAction(formData: FormData): Promise<void> {
  await requireAdmin()
  const id = formData.get('id')
  const sql = getSql()
  if (!sql || !isId(id)) return
  await removeFile(sql, id)
  revalidatePath('/admin/files')
}

export async function unblockFileAction(formData: FormData): Promise<void> {
  await requireAdmin()
  const id = formData.get('id')
  const sql = getSql()
  if (!sql || !isId(id)) return
  await sql`UPDATE shared_files SET status = 'ready', reports = 0, reasons = '{}' WHERE id = ${id} AND status = 'blocked'`
  revalidatePath('/admin/files')
}
