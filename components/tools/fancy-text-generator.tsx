'use client'

import { useT } from '@/components/i18n'
import { useDeferredValue, useMemo, useState } from 'react'
import { CopyButton } from '@/components/copy-button'
import { btnPrimary, btnSecondary, fieldBase } from '@/lib/ui'
import { FANCY_STYLES, type FancyGroup } from '@/lib/fancy-text'

const MAX_LENGTH = 500
const EXAMPLE = 'Your text here'
const GROUPS: ('All' | FancyGroup)[] = ['All', 'Letters', 'Lines', 'Spaced', 'Decorated']

export function FancyTextGenerator() {
  const t = useT()
  const [input, setInput] = useState('')
  const [group, setGroup] = useState<(typeof GROUPS)[number]>('All')

  // Keeps typing smooth while more than 100 previews update.
  const text = useDeferredValue(input)
  const isExample = !text.trim()

  const results = useMemo(
    () =>
      FANCY_STYLES.filter((s) => group === 'All' || s.group === group).map((s) => ({
        id: s.id,
        name: s.name,
        output: s.apply(isExample ? t(EXAMPLE) : text),
      })),
    [text, isExample, group, t],
  )

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="fancy-input" className="mb-1.5 block text-sm font-medium text-foreground">
          {t('Text')}
        </label>
        <textarea
          id="fancy-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={2}
          maxLength={MAX_LENGTH}
          placeholder={t(EXAMPLE)}
          aria-describedby="fancy-help"
          className={`${fieldBase} w-full py-3`}
        />
        <p id="fancy-help" className="mt-1.5 text-sm text-muted-foreground">
          {t("Up to {0} characters. Turkish and other accented letters work too. Letters a style doesn't have stay as they are.", MAX_LENGTH)}
        </p>
      </div>

      <div role="group" aria-label={t('Type of style')} className="flex flex-wrap gap-2">
        {GROUPS.map((g) => (
          <button
            key={g}
            type="button"
            aria-pressed={group === g}
            className={group === g ? btnPrimary : btnSecondary}
            onClick={() => setGroup(g)}
          >
            {t(g)}
          </button>
        ))}
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        {isExample
          ? t('{0} styles. Type something above to copy it.', results.length)
          : t('{0} styles', results.length)}
      </p>

      <ul className="divide-y divide-border rounded-lg border border-border">
        {results.map((r) => (
          <li key={r.id} className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">{t(r.name)}</p>
              <p className="mt-1 text-lg break-words whitespace-pre-wrap text-foreground">{r.output}</p>
            </div>
            <CopyButton
              value={r.output}
              label={t('Copy')}
              itemName={t(r.name)}
              disabled={isExample}
              className="shrink-0 px-3"
            />
          </li>
        ))}
      </ul>

      <p className="text-sm text-muted-foreground">
        {t('These are special characters, not real fonts, so they keep their look when pasted. Some apps and older devices show empty boxes for certain styles. Screen readers often read styled text badly or skip it, so avoid it for anything important.')}
      </p>
    </div>
  )
}
