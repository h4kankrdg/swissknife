import type { Metadata } from 'next'
import { DONATION_URL } from '@/lib/site'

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
          <h2 className="text-xl font-semibold text-foreground">AI tools</h2>
          <p className="mt-2">
            The Background Remover and the Audio &amp; Video Transcriber run their
            AI on your device. Your photos, recordings and results are not
            uploaded. The first time you use one, your browser downloads its AI
            model from Hugging Face, a separate service with its own privacy
            policy. Like any website, Hugging Face can see your IP address,
            browser details and which model you download, but not your files.
            The download can start as soon as you choose a file, so there is less
            waiting later. If your browser says you are on mobile data or have
            data saver on, it waits until you press the tool&apos;s button. Not
            all browsers share this. The code that runs the models comes from this
            site. Your browser may keep the models for next time. Clearing this
            site&apos;s data removes them.
          </p>
          <p className="mt-2">
            The AI Photo Upscaler also runs on your device, but its AI model comes
            from this site, so it contacts no other service. Your photos and results
            are not uploaded.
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
            When you use the form on the Email us page, your message, the feedback
            type, and the email address you give (if any, so we can reply) are sent
            to the project inbox through Resend, an email delivery service. Swiss
            Knife does not store them in a database. You can instead email the
            project address directly from your own email application. Do not
            include passwords, private files, or sensitive content.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-foreground">Donations</h2>
          <p className="mt-2">
            {DONATION_URL
              ? 'Donations are optional and made on Buy Me a Coffee, a separate service with its own privacy policy. Swiss Knife never receives your card details. Buy Me a Coffee may share other details with the project, such as your name, email address, message and amount. Nothing is loaded from Buy Me a Coffee unless you open its link.'
              : 'Donations are not open yet, so Swiss Knife does not collect any donation information.'}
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
