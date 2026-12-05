import { Link } from '@/components/i18n'
import { getTranslate } from '@/lib/messages'
import { LANGS, type Lang } from '@/lib/i18n'
import { GITHUB_URL } from '@/lib/site'
import { getTools } from '@/lib/tool-content'
import { btnPrimary, btnSecondary } from '@/lib/ui'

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

/** What would help most right now. Keep this list true. */
const NEEDED = [
  ['Check the Turkish and Spanish', 'They were written with AI, so a fluent speaker would catch what sounds wrong.'],
  ['Test on an iPhone, Safari or Firefox', 'Most testing so far was in Chrome on a Windows laptop.'],
  ['Suggest the tool you wish existed', 'The next tools come from what people ask for.'],
] as const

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

/** A section under a heavy rule, as on the homepage. */
function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid gap-6 border-t-2 border-foreground pt-6 md:grid-cols-[1fr_2fr] md:gap-12">
      <h2 id={id} className="text-2xl font-medium tracking-tight text-foreground">
        {title}
      </h2>
      <div>{children}</div>
    </section>
  )
}

export async function BuildView({ lang }: { lang: Lang }) {
  const t = getTranslate(lang)
  const tools = (await getTools()).filter((tool) => tool.status === 'available').length
  const facts = [
    [String(tools), t('tools, all free')],
    [String(LANGS.length), t('languages')],
    ['MIT', t('License')],
    ['0', t('ads or accounts')],
  ]

  return (
    <div className="mx-auto max-w-6xl px-4 md:px-8">
      <section className="pt-12 pb-16 md:pt-16" aria-labelledby="build-heading">
        <p className="text-sm text-muted-foreground">{t('Build for Swiss Knife')}</p>
        <h1
          id="build-heading"
          className="mt-3 max-w-4xl text-4xl font-medium tracking-tight text-foreground text-balance md:text-6xl"
        >
          {t('Help make complicated things simple.')}
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground text-pretty">
          {t('Swiss Knife is built by people who want useful tools to exist. You can build a tool, fix a bug, improve the interface, write documentation, test, review proposals, or suggest an idea.')}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link href="/feedback" className={btnPrimary}>
            {t('Propose a tool')}
          </Link>
          <a href={GITHUB_URL} className={btnSecondary}>
            {t('View source code on GitHub')}
          </a>
          <Link href="/docs" className="px-2 text-sm font-medium text-primary hover:underline">
            {t('Read contribution guide')}
          </Link>
        </div>

        {/* Real numbers, as on a poster. */}
        <dl className="mt-16 grid grid-cols-2 gap-y-8 border-t border-border pt-8 md:grid-cols-4">
          {facts.map(([value, label]) => (
            <div key={label}>
              <dt className="sr-only">{label}</dt>
              <dd className="font-mono text-5xl font-medium tabular-nums tracking-tight text-foreground md:text-6xl">
                {value}
              </dd>
              <dd className="mt-2 text-sm text-muted-foreground">{label}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="space-y-16 pb-20">
        <Section id="needed-heading" title={t('Where you can help now')}>
          <ol className="divide-y divide-border border-y border-border">
            {NEEDED.map(([title, text], i) => (
              <li key={title} className="flex gap-4 py-4">
                <span className="w-6 shrink-0 pt-0.5 font-mono text-xs tabular-nums text-primary">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span>
                  <span className="block text-base font-medium text-foreground">{t(title)}</span>
                  <span className="mt-1 block text-base leading-relaxed text-muted-foreground">{t(text)}</span>
                </span>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="ways-heading" title={t('Ways to contribute')}>
          <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {CONTRIBUTIONS.map((item, i) => (
              <li key={item} className="flex gap-3 border-t border-border py-3 text-base text-foreground">
                <span className="w-6 shrink-0 pt-1 font-mono text-xs tabular-nums text-muted-foreground">
                  {String(i + 1).padStart(2, '0')}
                </span>
                {t(item)}
              </li>
            ))}
          </ul>
        </Section>

        <Section id="workflow-heading" title={t('How a tool gets in')}>
          <ol className="grid gap-x-8 sm:grid-cols-3">
            {WORKFLOW.map((step, i) => (
              <li key={step} className="border-t border-border py-3">
                <span className="block font-mono text-xs tabular-nums text-muted-foreground">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span
                  className={
                    i === WORKFLOW.length - 1
                      ? 'mt-1 block text-base font-medium text-primary'
                      : 'mt-1 block text-base text-foreground'
                  }
                >
                  {t(step)}
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-base text-muted-foreground">
            {t('Community voting does not override security or technical review.')}{' '}
            {t('Right now, the project lead reviews every change.')}
          </p>
        </Section>

        <Section id="governance-heading" title={t('How review works')}>
          <ul className="space-y-3">
            {GOVERNANCE.map((line) => (
              <li key={line} className="border-l-2 border-border pl-4 text-base leading-relaxed text-muted-foreground">
                {t(line)}
              </li>
            ))}
          </ul>
        </Section>

        <Section id="contract-heading" title={t('The tool contract')}>
          <p className="border-l-2 border-primary pl-4 text-lg leading-relaxed text-foreground">
            {t('A tool proposal should describe the user problem, inputs, output, privacy model, browser support, safety risks, and why it belongs in Swiss Knife.')}
          </p>
        </Section>
      </div>
    </div>
  )
}
