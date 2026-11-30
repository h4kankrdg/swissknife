import type { Lang } from '@/lib/i18n'
import { getTranslate } from '@/lib/messages'
import type { HelpText } from '@/lib/tool-help'

/** Instructions and answers below a tool. Made on the server, with no extra code to load. */
export function ToolHelp({ help, lang }: { help: HelpText; lang: Lang }) {
  const t = getTranslate(lang)
  return (
    <div className="mt-12 space-y-8 border-t border-border pt-8 text-[15px] leading-relaxed text-muted-foreground">
      <section aria-labelledby="help-steps">
        <h2 id="help-steps" className="text-lg font-semibold text-foreground">
          {t('How to use it')}
        </h2>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5">
          {help.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="help-questions">
        <h2 id="help-questions" className="text-lg font-semibold text-foreground">
          {t('Questions and answers')}
        </h2>
        <div className="mt-3 space-y-4">
          {help.faq.map(([question, answer]) => (
            <div key={question}>
              <h3 className="font-medium text-foreground">{question}</h3>
              <p className="mt-1">{answer}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
