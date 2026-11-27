import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Privacy',
  description: 'How Swiss Knife handles data and privacy.',
}

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        The Swiss Knife Project
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
        Privacy
      </h1>
      <div className="mt-8 space-y-9 text-[15px] leading-relaxed text-muted-foreground">
        <section>
          <h2 className="text-xl font-semibold text-foreground">Local-first by default</h2>
          <p className="mt-2">
            Swiss Knife processes files and text locally in your browser whenever it
            is technically possible. Local tools do not send their input to Swiss
            Knife servers.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-foreground">No account required</h2>
          <p className="mt-2">
            You do not need to create an account to use Swiss Knife tools. The site
            may store small browser-only preferences when you choose to use them.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-foreground">No analytics by default</h2>
          <p className="mt-2">
            This version does not include an analytics SDK or collect tool inputs,
            filenames, or private content for analytics.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-foreground">Feedback</h2>
          <p className="mt-2">
            The contact page provides the project email address. Choosing that link
            opens your own email application; nothing is sent until you write and
            send the email yourself. Do not include passwords, private files, or
            sensitive content.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-foreground">Future server tools</h2>
          <p className="mt-2">
            If a future tool needs server processing, Swiss Knife will disclose that
            before input is provided and explain why, the applicable limits, and
            temporary retention/deletion behavior.
          </p>
        </section>
      </div>
    </div>
  )
}
