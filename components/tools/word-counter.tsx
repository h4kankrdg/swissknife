'use client'

import { useDeferredValue, useMemo, useState } from 'react'
import { btnGhost, fieldBase } from '@/lib/ui'
import { countText, formatReadingTime } from '@/lib/word-count'

export function WordCounter() {
  const [text, setText] = useState('')
  // Typing stays smooth in long texts because counting can wait.
  const deferred = useDeferredValue(text)
  const stats = useMemo(() => countText(deferred), [deferred])

  const rows: [string, string][] = [
    ['Words', stats.words.toLocaleString('en')],
    ['Characters', stats.characters.toLocaleString('en')],
    ['Characters without spaces', stats.charactersNoSpaces.toLocaleString('en')],
    ['Sentences', stats.sentences.toLocaleString('en')],
    ['Paragraphs', stats.paragraphs.toLocaleString('en')],
    ['Reading time', formatReadingTime(stats.readingMinutes)],
  ]

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="count-input" className="mb-1.5 block text-sm font-medium text-foreground">
          Text
        </label>
        <textarea
          id="count-input"
          value={text}
          rows={10}
          placeholder="Type or paste text"
          onChange={(e) => setText(e.target.value)}
          aria-describedby="count-help"
          className={`${fieldBase} w-full py-2.5`}
        />
      </div>

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3">
        {rows.map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse justify-end bg-card p-3">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-xl font-semibold text-foreground">{value}</dd>
          </div>
        ))}
      </dl>
      <p id="count-help" className="text-xs text-muted-foreground">
        Counts update as you type. Sentences are an estimate, because abbreviations such as
        &ldquo;Dr.&rdquo; can look like the end of a sentence. Reading time assumes 200 words a minute.
      </p>

      <button type="button" className={btnGhost} onClick={() => setText('')}>
        Reset
      </button>
    </div>
  )
}
