import { Link } from '@/components/i18n'
import { getTranslate } from '@/lib/messages'
import type { Lang } from '@/lib/i18n'
import { rich } from '@/lib/rich-text'
import { FeedbackForm } from '@/components/feedback-form'
import { CONTACT_EMAIL } from '@/lib/feedback'

export function FeedbackView({ lang }: { lang: Lang }) {
  const t = getTranslate(lang)
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {t('The Swiss Knife Project')}
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
        {t('Email us')}
      </h1>
      <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
        {rich(t('Found a problem, have a tool idea, or want to help improve Swiss Knife? Send us a message below, or email {0} directly.'), <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="font-medium text-primary underline underline-offset-4 hover:no-underline"
        >
          {CONTACT_EMAIL}
        </a>)}
      </p>

      <div className="mt-8">
        <FeedbackForm />
      </div>

      <div className="mt-10 rounded-lg border border-border bg-muted/40 p-5 text-[15px] leading-relaxed text-muted-foreground">
        <h2 className="text-lg font-semibold text-foreground">{t('What to include')}</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>{t('What you were trying to do.')}</li>
          <li>{t('What happened and what you expected instead.')}</li>
          <li>{t('The tool or page you were using.')}</li>
          <li>{t('Your browser and device, if you are reporting a bug.')}</li>
          <li>{t('For tool ideas: the problem it would solve and the result you need.')}</li>
        </ul>
      </div>

      <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
        {rich(t('Please do not send passwords, private files, or sensitive personal information. You do not need an account to contact us. Messages are delivered by email; see the {0}.'), <Link href="/privacy" className="font-medium text-primary hover:underline">
          {t('privacy page')}
        </Link>)}
      </p>

      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        {rich(t('Want to contribute code, design, testing, or documentation? Visit {0}.'), <Link href="/build" className="font-medium text-primary hover:underline">
          {t('Build for Swiss Knife')}
        </Link>)}
      </p>
    </div>
  )
}
