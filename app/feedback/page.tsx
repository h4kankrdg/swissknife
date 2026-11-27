import type { Metadata } from 'next'
import Link from 'next/link'
import { FeedbackForm } from '@/components/feedback-form'
import { CONTACT_EMAIL } from '@/lib/feedback'

export const metadata: Metadata = {
  title: 'Email us',
  description: 'Send feedback or contact The Swiss Knife Project.',
}

export default function FeedbackPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        The Swiss Knife Project
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
        Email us
      </h1>
      <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
        Found a problem, have a tool idea, or want to help improve Swiss Knife?
        Send us a message below, or email{' '}
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="font-medium text-primary underline underline-offset-4 hover:no-underline"
        >
          {CONTACT_EMAIL}
        </a>{' '}
        directly.
      </p>

      <div className="mt-8">
        <FeedbackForm />
      </div>

      <div className="mt-10 rounded-lg border border-border bg-muted/40 p-5 text-[15px] leading-relaxed text-muted-foreground">
        <h2 className="text-lg font-semibold text-foreground">What to include</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>What you were trying to do.</li>
          <li>What happened and what you expected instead.</li>
          <li>The tool or page you were using.</li>
          <li>Your browser and device, if you are reporting a bug.</li>
          <li>For tool ideas: the problem it would solve and the result you need.</li>
        </ul>
      </div>

      <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
        Please do not send passwords, private files, or sensitive personal
        information. You do not need an account to contact us. Messages are
        delivered by email; see the{' '}
        <Link href="/privacy" className="font-medium text-primary hover:underline">
          privacy page
        </Link>
        .
      </p>

      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Want to contribute code, design, testing, or documentation? Visit{' '}
        <Link href="/build" className="font-medium text-primary hover:underline">
          Build for Swiss Knife
        </Link>
        .
      </p>
    </div>
  )
}
