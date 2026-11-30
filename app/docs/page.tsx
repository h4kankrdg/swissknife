import type { Metadata } from 'next'
import Link from 'next/link'
import { btnPrimary, btnSecondary } from '@/lib/ui'

export const metadata: Metadata = {
  title: 'Documentation',
  description: 'How Swiss Knife works and how to contribute.',
}

export default function DocumentationPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        The Swiss Knife Project
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
        Documentation
      </h1>
      <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
        Swiss Knife is a free, open-source collection of useful tools. The goal is
        simple: make complicated things simple.
      </p>

      <div className="mt-10 space-y-9 text-[15px] leading-relaxed text-muted-foreground">
        <section>
          <h2 className="text-xl font-semibold text-foreground">Using tools</h2>
          <p className="mt-2">
            No account is required. Each tool clearly says whether it processes
            input locally in your browser or requires server processing. Current
            available tools process input locally. The AI tools also download a
            model from Hugging Face the first time you use them, and say so on
            their pages.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-foreground">Privacy</h2>
          <p className="mt-2">
            Swiss Knife processes data locally whenever technically possible. Tool
            input is not collected for analytics. Do not include passwords, private
            files, or sensitive information in feedback messages.
          </p>
          <Link href="/privacy" className="mt-3 inline-block font-medium text-primary hover:underline">
            Read the privacy page
          </Link>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-foreground">Contributing</h2>
          <p className="mt-2">
            You can propose tools, fix bugs, improve accessibility, test, write
            documentation, or help review ideas. New tools require automated checks,
            technical and security review, community review where appropriate, and a
            maintainer merge.
          </p>
          <Link href="/build" className="mt-3 inline-block font-medium text-primary hover:underline">
            Build for Swiss Knife
          </Link>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-foreground">Funding</h2>
          <p className="mt-2">
            Swiss Knife has no paid tools, premium tier, subscriptions, or ads.
            Donations are optional: they help the project improve, but they never
            unlock features or privileges.
          </p>
        </section>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/tools" className={btnPrimary}>Browse tools</Link>
        <Link href="/feedback" className={btnSecondary}>Email us</Link>
      </div>
    </div>
  )
}
