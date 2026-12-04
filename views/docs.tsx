import { Link } from '@/components/i18n'
import { getTranslate } from '@/lib/messages'
import type { Lang } from '@/lib/i18n'
import { btnPrimary, btnSecondary } from '@/lib/ui'

export function DocsView({ lang }: { lang: Lang }) {
  const t = getTranslate(lang)
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {t('The Swiss Knife Project')}
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
        {t('Documentation')}
      </h1>
      <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
        {t('Swiss Knife is a free, open-source collection of useful tools. The goal is simple: make complicated things simple.')}
      </p>

      <div className="mt-10 space-y-9 text-[15px] leading-relaxed text-muted-foreground">
        <section>
          <h2 className="text-xl font-semibold text-foreground">{t('Using tools')}</h2>
          <p className="mt-2">
            {t('No account is required. Each tool clearly says whether it processes input locally in your browser or requires server processing. Current available tools process input locally. File Sharing also uploads the file you choose, encrypted, or sends it straight to another person. The AI tools also download a model the first time you use them. The Background Remover and Transcriber get theirs from Hugging Face and say so on their pages. The Photo Upscaler gets its model from this site.')}
          </p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-foreground">{t('Privacy')}</h2>
          <p className="mt-2">
            {t('Swiss Knife processes data locally whenever technically possible. Tool input is not collected for analytics. Do not include passwords, private files, or sensitive information in feedback messages.')}
          </p>
          <Link href="/privacy" className="mt-3 inline-block font-medium text-primary hover:underline">
            {t('Read the privacy page')}
          </Link>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-foreground">{t('Contributing')}</h2>
          <p className="mt-2">
            {t('You can propose tools, fix bugs, improve accessibility, test, write documentation, or help review ideas. New tools require automated checks, technical and security review, community review where appropriate, and a maintainer merge.')}
          </p>
          <Link href="/build" className="mt-3 inline-block font-medium text-primary hover:underline">
            {t('Build for Swiss Knife')}
          </Link>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-foreground">{t('Funding')}</h2>
          <p className="mt-2">
            {t('Swiss Knife has no paid tools, premium tier, subscriptions, or ads. Donations are optional: they help the project improve, but they never unlock features or privileges.')}
          </p>
        </section>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/tools" className={btnPrimary}>{t('Browse tools')}</Link>
        <Link href="/feedback" className={btnSecondary}>{t('Email us')}</Link>
      </div>
    </div>
  )
}
