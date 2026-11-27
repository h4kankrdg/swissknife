import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Build for Swiss Knife',
  description:
    'Help make complicated things simple. Build a tool, fix a bug, improve the interface, or suggest an idea.',
}

const CONTRIBUTIONS = [
  'Build a tool',
  'Fix a bug',
  'Improve an existing tool',
  'Improve accessibility',
  'Improve performance',
  'Write documentation',
  'Test on devices and browsers',
  'Suggest a tool or feature',
  'Help review ideas',
]

const WORKFLOW = [
  'Idea',
  'Discussion',
  'Development',
  'Pull Request',
  'Automated checks',
  'Technical and security review',
  'Community review or vote',
  'Maintainer merge',
  'Swiss Knife',
]

const GOVERNANCE = [
  'Contributors are community members, not employees.',
  'No one can directly deploy a tool to Swiss Knife.',
  'Community interest matters, but popularity alone does not make a tool safe.',
  'Technical review and security review are mandatory.',
  'Maintainers can reject, disable, or remove unsafe tools.',
  'Trusted contributors may become maintainers over time.',
  'The project lead selects trusted maintainers.',
]

export default function BuildPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:py-10">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground text-balance">
        Help make complicated things simple.
      </h1>
      <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground text-pretty">
        Swiss Knife is built by people who want useful tools to exist. You can
        build a tool, fix a bug, improve the interface, write documentation,
        test, review proposals, or suggest an idea.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          disabled
          title="Source code coming soon"
          className="inline-flex h-10 cursor-not-allowed items-center rounded-md border border-border bg-muted px-4 text-sm font-medium text-muted-foreground"
        >
          View source code on GitHub — coming soon
        </button>
        <Link
          href="/feedback?type=tool-request"
          className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Propose a tool
        </Link>
        <Link
          href="/docs"
          className="inline-flex h-10 items-center rounded-md border border-border bg-background px-4 text-sm font-medium text-foreground hover:bg-muted"
        >
          Read contribution guide
        </Link>
      </div>

      <section className="mt-10" aria-labelledby="ways-heading">
        <h2 id="ways-heading" className="text-lg font-semibold text-foreground">
          Ways to contribute
        </h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {CONTRIBUTIONS.map((item) => (
            <li
              key={item}
              className="flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2.5 text-sm text-foreground"
            >
              <span className="size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10" aria-labelledby="workflow-heading">
        <h2 id="workflow-heading" className="text-lg font-semibold text-foreground">
          How a tool gets in
        </h2>
        <ol className="mt-3 space-y-0">
          {WORKFLOW.map((step, i) => (
            <li key={step} className="flex flex-col">
              <div className="flex items-center gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-border bg-card text-xs font-medium text-muted-foreground">
                  {i + 1}
                </span>
                <span className="text-sm font-medium text-foreground">{step}</span>
              </div>
              {i < WORKFLOW.length - 1 && (
                <span
                  aria-hidden="true"
                  className="ml-3 h-4 w-px bg-border"
                />
              )}
            </li>
          ))}
        </ol>
        <p className="mt-3 text-sm text-muted-foreground">
          Community voting does not override security or technical review.
        </p>
      </section>

      <section className="mt-10" aria-labelledby="governance-heading">
        <h2 id="governance-heading" className="text-lg font-semibold text-foreground">
          How review works
        </h2>
        <ul className="mt-3 space-y-2">
          {GOVERNANCE.map((line) => (
            <li key={line} className="flex items-start gap-2 text-sm leading-relaxed text-muted-foreground">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-border" aria-hidden="true" />
              {line}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10 rounded-lg border border-border bg-muted/40 p-5" aria-labelledby="contract-heading">
        <h2 id="contract-heading" className="text-base font-semibold text-foreground">
          The tool contract
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          A tool proposal should describe the user problem, inputs, output,
          privacy model, browser support, safety risks, and why it belongs in
          Swiss Knife.
        </p>
      </section>
    </div>
  )
}
