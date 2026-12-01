import { getTranslate } from '@/lib/messages'
import type { Lang } from '@/lib/i18n'
import { GITHUB_URL } from '@/lib/site'

export function LicenseView({ lang }: { lang: Lang }) {
  const t = getTranslate(lang)
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {t('The Swiss Knife Project')}
      </p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
        {t('License')}
      </h1>
      <div className="mt-8 rounded-lg border border-border bg-muted/40 p-5 text-[15px] leading-relaxed text-muted-foreground">
        <p className="font-medium text-foreground">{t('MIT License')}</p>
        <p className="mt-2">
          {t('The source code made for Swiss Knife uses the MIT License. You can use, change, share and sell it, as long as you include the copyright and license notice with copies or large parts of it. It comes as is, with no guarantees. Software and AI models made by others keep their own licenses.')}
        </p>
        <p className="mt-2">Copyright © 2026 Hakan Karadağ</p>
        <a
          href={`${GITHUB_URL}/blob/main/LICENSE`}
          className="mt-3 inline-block font-medium text-primary hover:underline"
        >
          {t('Read the MIT License')}
        </a>
      </div>

      <section className="mt-8 text-[15px] leading-relaxed text-muted-foreground">
        <h2 className="text-xl font-semibold text-foreground">{t('Web Toolkit code')}</h2>
        <p className="mt-2">
          {t('You can use, change and share the HTML and CSS that Web Toolkit gives you for free, without credit, including in commercial projects. It comes as is, with no guarantees. This extra permission covers only that HTML and CSS. The rest of the code made for Swiss Knife uses the MIT License.')}
        </p>
      </section>

      <section className="mt-8 text-[15px] leading-relaxed text-muted-foreground">
        <h2 className="text-xl font-semibold text-foreground">{t('Software and AI models we use')}</h2>
        <p className="mt-2">
          {t('Swiss Knife is built with open-source software, and its AI tools use openly licensed models: ORMBG by schirrmacher for the Background Remover, Whisper by OpenAI for the Transcriber, and Real-ESRGAN by Xintao Wang for the Photo Upscaler. These projects do not run or endorse Swiss Knife.')}
        </p>
        <a
          href="/third-party-notices.txt"
          className="mt-3 inline-block font-medium text-primary hover:underline"
        >
          {t('Read the third-party notices')}
        </a>
      </section>
    </div>
  )
}
