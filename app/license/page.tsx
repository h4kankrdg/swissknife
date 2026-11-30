import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'License',
  description: 'Swiss Knife licensing status.',
}

export default function LicensePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        The Swiss Knife Project
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
        License
      </h1>
      <div className="mt-8 rounded-lg border border-border bg-muted/40 p-5 text-[15px] leading-relaxed text-muted-foreground">
        <p className="font-medium text-foreground">License decision pending</p>
        <p className="mt-2">
          MIT has been discussed as a likely option, but the project has not yet made
          a final license decision. Until the final license text is published, do not
          assume this source code is released under a specific open-source license.
        </p>
      </div>

      <section className="mt-8 text-[15px] leading-relaxed text-muted-foreground">
        <h2 className="text-xl font-semibold text-foreground">Software and AI models we use</h2>
        <p className="mt-2">
          Swiss Knife is built with open-source software, and its AI tools use
          openly licensed models: ORMBG by schirrmacher for the Background
          Remover, and Whisper by OpenAI for the Transcriber. These projects do
          not run or endorse Swiss Knife.
        </p>
        <a
          href="/third-party-notices.txt"
          className="mt-3 inline-block font-medium text-primary hover:underline"
        >
          Read the third-party notices
        </a>
      </section>
    </div>
  )
}
