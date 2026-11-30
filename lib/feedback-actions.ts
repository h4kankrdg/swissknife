'use server'

import { headers } from 'next/headers'
import { sendEmail } from '@/lib/email'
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

  const { subject, text } = buildFeedbackEmail(result.value)
  const sent = await sendEmail({
    to: process.env.FEEDBACK_TO_EMAIL || CONTACT_EMAIL,
    replyTo: result.value.email,
    subject,
    text,
  })
  if (sent === 'not-configured') {
    return {
      status: 'error',
      message: `Sending from this form is not set up yet. Please email us at ${CONTACT_EMAIL}.`,
    }
  }
  if (sent === 'failed') {
    return {
      status: 'error',
      message: `Your message could not be sent right now. Please email us at ${CONTACT_EMAIL}.`,
    }
  }
  return SENT
}
