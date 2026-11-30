import { getTranslate } from '@/lib/messages'
import type { Lang } from '@/lib/i18n'
import { rich } from '@/lib/rich-text'
import { DonateLink } from '@/components/donate-link'
import { DONATION_URL, FOUNDER_URL, GITHUB_URL } from '@/lib/site'
import { btnPrimary } from '@/lib/ui'

const CONTACT_EMAIL = 'theswissknifeproject@gmail.com'

function Section({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children: React.ReactNode
}) {
  return (
    <section aria-labelledby={id} className="border-t border-border pt-6">
      <h2 id={id} className="text-lg font-semibold text-foreground">
        {title}
      </h2>
      <div className="mt-2 space-y-2 text-[15px] leading-relaxed text-muted-foreground">
        {children}
      </div>
    </section>
  )
}

export function AboutView({ lang }: { lang: Lang }) {
  const t = getTranslate(lang)
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:py-10">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">
        {t('About Swiss Knife')}
      </h1>
      <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
        {t('Swiss Knife is a free, open-source collection of useful tools built by the community of The Swiss Knife Project.')}
      </p>

      <div className="mt-8 space-y-8">
        <Section id="story" title={t('Our story')}>
          <p>
            {rich(t('The Swiss Knife Project was founded by {0} in Istanbul, Turkey. The idea was simple: make things simpler, not more complicated.'), <a href={FOUNDER_URL} className="text-primary hover:underline">
              Hakan Karadağ
            </a>)}
          </p>
        </Section>

        <Section id="goal" title={t('Our goal')}>
          <p>{t('Make complicated things simple.')}</p>
        </Section>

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
              <p>
                {t('This opens Buy Me a Coffee, which handles the payment. Swiss Knife never sees your card details.')}
              </p>
            </>
          )}
          <p className="font-medium text-foreground">
            {t('Donations never unlock features or privileges.')}
          </p>
          <p>
            {t('If community support improves infrastructure, those improvements are for everyone.')}
          </p>
        </Section>

        <Section id="open-source" title={t('Open source')}>
          <p>
            {t('Development, documentation, and contribution are public. The project is intended to be easy to inspect, improve, and eventually self-host.')}
          </p>
        </Section>

        <Section id="contact" title={t('Contact')}>
          <p>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="text-primary hover:underline"
            >
              {CONTACT_EMAIL}
            </a>
          </p>
        </Section>
      </div>
    </div>
  )
}
