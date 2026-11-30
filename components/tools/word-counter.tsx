'use client'

import { useLang, useT } from '@/components/i18n'
import { useDeferredValue, useMemo, useState } from 'react'
import { btnGhost, fieldBase } from '@/lib/ui'
import { countText, formatReadingTime } from '@/lib/word-count'

export function WordCounter() {
  const t = useT()
  const lang = useLang()
  const [text, setText] = useState('')
  // Typing stays smooth in long texts because counting can wait.
  const deferred = useDeferredValue(text)
  const stats = useMemo(() => countText(deferred), [deferred])

  const rows: [string, string][] = [
    ['Words', stats.words.toLocaleString(lang)],
    ['Characters', stats.characters.toLocaleString(lang)],
    ['Characters without spaces', stats.charactersNoSpaces.toLocaleString(lang)],
    ['Sentences', stats.sentences.toLocaleString(lang)],
    ['Paragraphs', stats.paragraphs.toLocaleString(lang)],
    ['Reading time', formatReadingTime(stats.readingMinutes)],
  ]

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="count-input" className="mb-1.5 block text-sm font-medium text-foreground">
          {t('Text')}
        </label>
        <textarea
          id="count-input"
          value={text}
          rows={10}
          placeholder={t('Type or paste text')}
          onChange={(e) => setText(e.target.value)}
          aria-describedby="count-help"
          className={`${fieldBase} w-full py-2.5`}
        />
      </div>

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3">
        {rows.map(([label, value]) => (
          <div key={t(label)} className="flex flex-col-reverse justify-end bg-card p-3">
            <dt className="text-xs text-muted-foreground">{t(label)}</dt>
            <dd className="text-xl font-semibold text-foreground">{t(value)}</dd>
          </div>
        ))}
      </dl>
      <p id="count-help" className="text-xs text-muted-foreground">
        {t('Counts update as you type. Sentences are an estimate, because abbreviations such as “Dr.” can look like the end of a sentence. Reading time assumes 200 words a minute.')}
      </p>

      <button type="button" className={btnGhost} onClick={() => setText('')}>
        {t('Reset')}
      </button>
    </div>
  )
}
