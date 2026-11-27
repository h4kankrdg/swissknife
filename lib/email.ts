import 'server-only'

export type SendResult = 'sent' | 'not-configured' | 'failed'

/**
 * Send a plain-text email through Resend's HTTP API. Returns 'not-configured'
 * when RESEND_API_KEY is missing. Logs only the HTTP status on failure, never
 * the email content.
 */
export async function sendEmail(email: {
  to: string
  subject: string
  text: string
  replyTo?: string
}): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) return 'not-configured'
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        // Resend's shared sender works until a domain is verified; it can only
        // deliver to the email address of the Resend account owner.
        from: process.env.FEEDBACK_FROM_EMAIL || 'Swiss Knife <onboarding@resend.dev>',
        to: [email.to],
        reply_to: email.replyTo || undefined,
        subject: email.subject,
        text: email.text,
      }),
      signal: AbortSignal.timeout(10_000),
    })
    if (!res.ok) {
      console.error('Swiss Knife: Resend rejected an email', res.status)
      return 'failed'
    }
    return 'sent'
  } catch {
    console.error('Swiss Knife: could not reach Resend')
    return 'failed'
  }
}
