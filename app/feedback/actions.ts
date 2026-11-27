'use server'

import { headers } from 'next/headers'
import {
  buildFeedbackEmail,
  CONTACT_EMAIL,
  createRateLimiter,
  validateFeedback,
  type FeedbackState,
} from '@/lib/feedback'

// Submissions faster than this after the page loaded are almost certainly bots.
const MIN_FILL_MS = 3000
const allow = createRateLimiter(5, 10 * 60 * 1000) // 5 messages per 10 minutes per IP

const SENT: FeedbackState = { status: 'success', message: 'Thanks, your message was sent.' }

export async function sendFeedback(
  _prev: FeedbackState,
  formData: FormData,
): Promise<FeedbackState> {
  // Spam traps: pretend success so bots get no signal.
  if (String(formData.get('website') ?? '').trim()) return SENT
  const started = Number(formData.get('started'))
  if (started > 0 && Date.now() - started < MIN_FILL_MS) return SENT

  const result = validateFeedback({
    type: formData.get('type'),
    message: formData.get('message'),
    email: formData.get('email'),
  })
  if (!result.ok) {
    return { status: 'error', message: 'Please fix the highlighted fields.', fieldErrors: result.fieldErrors }
  }

  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  if (!allow(ip)) {
    return {
      status: 'error',
      message: `You have sent several messages in a short time. Please wait a few minutes, or email us at ${CONTACT_EMAIL}.`,
    }
  }

  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    return {
      status: 'error',
      message: `Sending from this form is not set up yet. Please email us at ${CONTACT_EMAIL}.`,
    }
  }

  const { subject, text } = buildFeedbackEmail(result.value)
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        // Resend's shared sender works until a domain is verified; it can only
        // deliver to the email address of the Resend account owner.
        from: process.env.FEEDBACK_FROM_EMAIL || 'Swiss Knife Feedback <onboarding@resend.dev>',
        to: [process.env.FEEDBACK_TO_EMAIL || CONTACT_EMAIL],
        reply_to: result.value.email || undefined,
        subject,
        text,
      }),
      signal: AbortSignal.timeout(10_000),
    })
    if (!res.ok) {
      // Log the status only; never log the visitor's message.
      console.error('Swiss Knife: Resend rejected feedback email', res.status)
      return {
        status: 'error',
        message: `Your message could not be sent right now. Please email us at ${CONTACT_EMAIL}.`,
      }
    }
    return SENT
  } catch {
    console.error('Swiss Knife: could not reach Resend')
    return {
      status: 'error',
      message: `Your message could not be sent right now. Please email us at ${CONTACT_EMAIL}.`,
    }
  }
}
