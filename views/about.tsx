import { getTranslate } from '@/lib/messages'
import type { Lang } from '@/lib/i18n'
import { rich } from '@/lib/rich-text'
import { AboutTimeline, type Milestone } from '@/components/about-timeline'
import { DonateLink } from '@/components/donate-link'
import { Link } from '@/components/i18n'
import { DONATION_URL, FOUNDER_URL, GITHUB_URL } from '@/lib/site'
import { btnPrimary } from '@/lib/ui'

const CONTACT_EMAIL = 'theswissknifeproject@gmail.com'
const LOCALES = { en: 'en-GB', tr: 'tr-TR', es: 'es-ES' } as const

/** A section under a heavy rule, as on the homepage. */
function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid gap-4 border-t-2 border-foreground pt-6 md:grid-cols-[1fr_2fr] md:gap-12">
      <h2 id={id} className="text-2xl font-medium tracking-tight text-foreground">
        {title}
      </h2>
      <div className="space-y-3 text-base leading-relaxed text-muted-foreground">{children}</div>
    </section>
  )
}

export function AboutView({ lang }: { lang: Lang }) {
  const t = getTranslate(lang)
  const day = (date: string) =>
    new Intl.DateTimeFormat(LOCALES[lang], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(date))
  const month = (date: string) =>
    new Intl.DateTimeFormat(LOCALES[lang], { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(date))

  // Real dates and tool counts from the project's history.
  const milestones: Milestone[] = [
    {
      date: month('2026-08-01'),
      tools: 4,
      title: t('The early version'),
      text: t('By August 2026, the site had four tools: a JSON Formatter, a UUID Generator, a SHA-256 Hash Generator and a Text Case Converter.'),
    },
    {
      date: day('2026-11-27'),
      tools: 7,
      title: t('Open source and online'),
      text: t('The code went public on GitHub and the site went live. The Image Compressor, QR Generator and PDF Merger arrived the same day.'),
    },
    {
      date: day('2026-11-29'),
      tools: 16,
      title: t('Nine new tools in one evening'),
      text: t('From a PDF Splitter and an Audio Cutter to a Password Generator, plus a Fancy Text Generator with 104 styles.'),
    },
    {
      date: day('2026-11-30'),
      tools: 21,
      title: t('AI that runs on your device'),
      text: t('A Background Remover, a Transcriber for 57 languages and a Photo Upscaler, plus a Video Converter and a Metadata Remover. The site also learned Turkish and Spanish.'),
    },
    {
      date: day('2026-12-01'),
      tools: 23,
      title: t('Tools for builders and senders'),
      text: t('The Web Toolkit, with 41 effects for websites, and a way to send files straight to another browser. The code moved to the MIT License.'),
    },
    {
      date: day('2026-12-04'),
      tools: 23,
      title: t('Files you can share by link'),
      text: t('Uploads are encrypted in your browser and their links work for 7 days, with an optional virus scan.'),
    },
    {
      date: day('2026-12-05'),
      tools: 23,
      title: t('A new look'),
      text: t('A Swiss poster design, a pocket knife drawn in characters, and dark mode.'),
    },
  ]

  return (
    <div className="mx-auto max-w-6xl px-4 md:px-8">
      <section className="pt-12 pb-16 md:pt-16 md:pb-20" aria-labelledby="about-heading">
        <p className="text-sm text-muted-foreground">{t('The Swiss Knife Project')}</p>
        {/* The project's goal, as the headline. */}
        <h1
          id="about-heading"
          className="mt-3 max-w-4xl text-4xl font-medium tracking-tight text-foreground text-balance md:text-6xl"
        >
          {t('Make complicated things simple.')}
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          {t('Swiss Knife is a free, open-source collection of useful tools built by the community of The Swiss Knife Project.')}
        </p>
      </section>

      <section className="border-t-2 border-foreground pt-6 pb-20" aria-labelledby="history-heading">
        <h2 id="history-heading" className="text-2xl font-medium tracking-tight text-foreground">
          {t('Our story so far')}
        </h2>
        <p className="mt-2 max-w-2xl text-base leading-relaxed text-muted-foreground">
          {rich(t('The Swiss Knife Project was founded by {0} in Istanbul, Turkey. The idea was simple: make things simpler, not more complicated.'), <a href={FOUNDER_URL} className="text-primary hover:underline">
            Hakan Karadağ
          </a>)}
        </p>
        <div className="mt-12">
          <AboutTimeline milestones={milestones} />
        </div>
        <p className="mt-12 text-base text-muted-foreground">
          {rich(t('What comes next is up to you. {0}'), <Link href="/feedback" className="font-medium text-primary hover:underline">
            {t('Suggest a tool')}
          </Link>)}
        </p>
      </section>

      <div className="space-y-16 pb-20">
        <section id="faq" aria-labelledby="faq-heading" className="grid scroll-mt-24 gap-4 border-t-2 border-foreground pt-6 md:grid-cols-[1fr_2fr] md:gap-12">
          <h2 id="faq-heading" className="text-2xl font-medium tracking-tight text-foreground">
            {t('Frequently asked questions')}
          </h2>
          <div className="divide-y divide-border border-y border-border">
            {(
              [
                [t('Was AI used in the development of this website?'), t('Yes. Swiss Knife was built with a lot of help from AI. Most of its code, design and translations were written with Anthropic’s Claude models, Claude Opus 5.5 and Claude Fable 5, while Hakan decided what to build and tried the results. The AI tools on the site don’t use Claude: they run open AI models on your own device.')],
                [t('Is Swiss Knife really free?'), t('Yes. There are no paid features, subscriptions or ads, and you don’t need an account.')],
                [t('Are my files uploaded?'), t('Most tools work entirely in your browser, so your files never leave your device. File Sharing is the exception: it encrypts files on your device before uploading them, or sends them straight to another person. The Privacy page explains every case.')],
                [t('Why are the AI tools slow the first time?'), t('The first time, your browser downloads the AI model, which can be tens of megabytes. Your browser usually keeps it, so later uses are much faster.')],
                [t('Is the code open source?'), t('Yes. The code is on GitHub under the MIT License, so you can read it, use it and help improve it.')],
                [t('How can I suggest a tool or report a problem?'), t('Use the Email us page, or open an issue on GitHub. If something breaks, tell us which device and browser you use.')],
              ] as const
            ).map(([question, answer]) => (
              <details key={question} className="group">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-4 text-base font-medium text-foreground hover:text-primary [&::-webkit-details-marker]:hidden">
                  {question}
                  {/* A plus that turns into a cross when open. */}
                  <span aria-hidden="true" className="mt-0.5 font-mono text-lg leading-none text-muted-foreground transition-transform duration-200 group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="pb-4 text-base leading-relaxed text-muted-foreground">{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <Section id="privacy" title={t('Privacy')}>
          <p>
            {t('Swiss Knife processes data locally whenever technically possible. If a tool needs server processing, it will say so clearly before you use it.')}
          </p>
        </Section>

        <Section id="free" title={t('Free forever')}>
          <p>
            {t('Swiss Knife does not sell access to tools. There are no paid features, subscriptions, or premium tiers: every tool is free for everyone.')}
          </p>
        </Section>

        <Section id="support" title={t('Optional support')}>
          <p>
            {DONATION_URL ? (
              t('Buy us a coffee if you want to help improve Swiss Knife. If you do not want to donate, use Swiss Knife anyway.')
            ) : (
              <>
                {rich(t('No donation needed for now, but {0} would help!'), <a href={GITHUB_URL} className="text-primary hover:underline">
                  {t('a star on GitHub')}
                </a>)}
              </>
            )}
          </p>
          {DONATION_URL && (
            <>
              <DonateLink className={btnPrimary} />
              <p>{t('This opens Buy Me a Coffee, which handles the payment. Swiss Knife never sees your card details.')}</p>
            </>
          )}
          <p className="font-medium text-foreground">{t('Donations never unlock features or privileges.')}</p>
          <p>{t('If community support improves infrastructure, those improvements are for everyone.')}</p>
        </Section>

        <Section id="open-source" title={t('Open source')}>
          <p>
            {t('Development, documentation, and contribution are public. The project is intended to be easy to inspect, improve, and eventually self-host.')}
          </p>
        </Section>

        <Section id="contact" title={t('Contact')}>
          <p>
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary hover:underline">
              {CONTACT_EMAIL}
            </a>
          </p>
        </Section>
      </div>
    </div>
  )
}
