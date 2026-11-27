/** Shared, side-effect-free feedback logic used by the form and the server action. */

export const CONTACT_EMAIL = 'theswissknifeproject@gmail.com'

export const FEEDBACK_TYPES = [
  { id: 'bug', label: 'Bug' },
  { id: 'tool-request', label: 'Tool request' },
  { id: 'improvement', label: 'Improvement' },
  { id: 'design', label: 'Design' },
  { id: 'performance', label: 'Performance' },
  { id: 'other', label: 'Other' },
] as const

export type FeedbackTypeId = (typeof FEEDBACK_TYPES)[number]['id']

export const MESSAGE_MIN = 10
export const MESSAGE_MAX = 5000
const EMAIL_MAX = 254

export interface FeedbackInput {
  type: FeedbackTypeId
  message: string
  email: string
}

export interface FieldErrors {
  message?: string
  email?: string
}

export interface FeedbackState {
  status: 'idle' | 'success' | 'error'
  message: string
  fieldErrors?: FieldErrors
}

export const INITIAL_FEEDBACK_STATE: FeedbackState = { status: 'idle', message: '' }

export function validateFeedback(raw: {
  type: unknown
  message: unknown
  email: unknown
}): { ok: true; value: FeedbackInput } | { ok: false; fieldErrors: FieldErrors } {
  const typeId = String(raw.type ?? '')
  const type = (FEEDBACK_TYPES.find((t) => t.id === typeId)?.id ?? 'other') as FeedbackTypeId
  const message = String(raw.message ?? '').trim()
  const email = String(raw.email ?? '').trim()

  const fieldErrors: FieldErrors = {}
  if (message.length < MESSAGE_MIN) {
    fieldErrors.message = `Please write at least ${MESSAGE_MIN} characters.`
  } else if (message.length > MESSAGE_MAX) {
    fieldErrors.message = `Please keep it under ${MESSAGE_MAX} characters.`
  }
  if (email && (email.length > EMAIL_MAX || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email))) {
    fieldErrors.email = 'That email address does not look valid.'
  }

  if (fieldErrors.message || fieldErrors.email) return { ok: false, fieldErrors }
  return { ok: true, value: { type, message, email } }
}

/** Plain-text email so nothing in a message can inject HTML. */
export function buildFeedbackEmail(input: FeedbackInput): { subject: string; text: string } {
  const label = FEEDBACK_TYPES.find((t) => t.id === input.type)!.label
  return {
    subject: `Swiss Knife feedback: ${label}`,
    text: [
      `Type: ${label}`,
      `Reply to: ${input.email || 'not given (anonymous)'}`,
      '',
      input.message,
    ].join('\n'),
  }
}

/**
 * Fixed-window rate limiter kept in memory. On serverless hosting each
 * running instance keeps its own counts, so this slows down floods from
 * one address rather than enforcing an exact global limit.
 */
export function createRateLimiter(limit: number, windowMs: number) {
  const hits = new Map<string, { count: number; resetAt: number }>()
  return function allow(key: string, now = Date.now()): boolean {
    if (hits.size > 10_000) {
      for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k)
    }
    const entry = hits.get(key)
    if (!entry || entry.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + windowMs })
      return true
    }
    entry.count++
    return entry.count <= limit
  }
}
