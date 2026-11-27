import 'server-only'
import { createHash, randomBytes } from 'node:crypto'
import { cache } from 'react'
import { cookies, headers } from 'next/headers'
import { after } from 'next/server'
import { redirect } from 'next/navigation'
import { getSql } from '@/lib/db'
import { sendEmail } from '@/lib/email'

/*
 * Admin sign-in by one-time email link.
 *
 * - Only addresses listed in ADMIN_EMAILS (comma-separated) can sign in.
 *   Removing an address ends its sessions on their next request.
 * - Link tokens and session cookies are 256-bit random values; only their
 *   SHA-256 hashes are stored, so a database leak cannot be used to sign in.
 * - A link works once, for 15 minutes. Sessions last 7 days.
 * - Every request gets the same answer, sent in the same time, whether or
 *   not the address is an admin, so the form cannot reveal admin addresses.
 * - The link's origin comes from configuration, never from the request's
 *   Host header, so it cannot be pointed at another site.
 */

export const SESSION_COOKIE = '__Host-sk-admin'
const SESSION_DAYS = 7
const MAX_LINKS_PER_IP = 5 // per 15 minutes
const MAX_LINKS_PER_EMAIL = 3 // per 15 minutes

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex')
const randomToken = () => randomBytes(32).toString('base64url')
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/

export function adminEmails(): Set<string> {
  return new Set(
    (process.env.ADMIN_EMAILS ?? '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  )
}

function siteUrl(): string {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/+$/, '')
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  return 'http://localhost:3000'
}

async function clientIp(): Promise<string> {
  const h = await headers()
  return h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
}

export type LinkRequestResult = 'ok' | 'rate-limited' | 'unavailable'

export async function requestLoginLink(rawEmail: string): Promise<LinkRequestResult> {
  const sql = getSql()
  // Checked before the address, so the answer never depends on who asked.
  if (!sql || !process.env.RESEND_API_KEY) return 'unavailable'

  const email = rawEmail.trim().toLowerCase().slice(0, 254)
  const ip = await clientIp()
  const [counts] = (await sql`
    SELECT count(*) FILTER (WHERE ip = ${ip}) AS by_ip,
           count(*) FILTER (WHERE email = ${email}) AS by_email
    FROM admin_login_requests
    WHERE created_at > now() - interval '15 minutes'`) as { by_ip: string; by_email: string }[]
  if (Number(counts.by_ip) >= MAX_LINKS_PER_IP || Number(counts.by_email) >= MAX_LINKS_PER_EMAIL) {
    return 'rate-limited'
  }
  await sql`INSERT INTO admin_login_requests (ip, email) VALUES (${ip}, ${email})`

  if (adminEmails().has(email)) {
    // Create and send the link after the response, so admins and non-admins
    // get their answer after exactly the same work.
    after(async () => {
      const token = randomToken()
      await sql`
        INSERT INTO admin_login_tokens (token_hash, email, expires_at)
        VALUES (${sha256(token)}, ${email}, now() + interval '15 minutes')`
      const link = `${siteUrl()}/admin/login/verify?token=${token}`
      await sendEmail({
        to: email,
        subject: 'Your Swiss Knife admin sign-in link',
        text: [
          'Use this link to sign in to the Swiss Knife admin panel:',
          '',
          link,
          '',
          'It works once and expires in 15 minutes.',
          'If you did not ask for it, ignore this email; nobody can sign in without it.',
        ].join('\n'),
      })
    })
  }

  after(async () => {
    await sql`DELETE FROM admin_login_requests WHERE created_at < now() - interval '1 day'`
    await sql`DELETE FROM admin_login_tokens WHERE expires_at < now() - interval '1 day'`
  })
  return 'ok'
}

/** Use a login link: valid once, unexpired, and still an admin address. */
export async function signInWithToken(token: string): Promise<boolean> {
  const sql = getSql()
  if (!sql || !TOKEN_PATTERN.test(token)) return false

  // Marking it used and reading it in one statement makes reuse impossible.
  const rows = (await sql`
    UPDATE admin_login_tokens SET used_at = now()
    WHERE token_hash = ${sha256(token)} AND used_at IS NULL AND expires_at > now()
    RETURNING email`) as { email: string }[]
  const email = rows[0]?.email
  if (!email || !adminEmails().has(email)) return false

  const session = randomToken()
  await sql`
    INSERT INTO admin_sessions (session_hash, email, expires_at)
    VALUES (${sha256(session)}, ${email}, now() + make_interval(days => ${SESSION_DAYS}))`
  ;(await cookies()).set(SESSION_COOKIE, session, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  })
  after(async () => {
    await sql`DELETE FROM admin_sessions WHERE expires_at < now()`
  })
  return true
}

/** The signed-in admin's email, or null. */
export const getAdminEmail = cache(async (): Promise<string | null> => {
  const value = (await cookies()).get(SESSION_COOKIE)?.value
  const sql = getSql()
  if (!value || !sql || !TOKEN_PATTERN.test(value)) return null
  const rows = (await sql`
    SELECT email FROM admin_sessions
    WHERE session_hash = ${sha256(value)} AND expires_at > now()`) as { email: string }[]
  const email = rows[0]?.email
  return email && adminEmails().has(email) ? email : null
})

/** Call at the top of every admin page and server action. */
export async function requireAdmin(): Promise<string> {
  const email = await getAdminEmail()
  if (!email) redirect('/admin/login')
  return email
}

export async function signOut(): Promise<void> {
  const jar = await cookies()
  const value = jar.get(SESSION_COOKIE)?.value
  const sql = getSql()
  if (value && sql && TOKEN_PATTERN.test(value)) {
    await sql`DELETE FROM admin_sessions WHERE session_hash = ${sha256(value)}`
  }
  // __Host- cookies can only be replaced with Secure + Path=/, so expire it explicitly.
  jar.set(SESSION_COOKIE, '', { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: 0 })
}
