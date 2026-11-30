'use client'

import { useT } from '@/components/i18n'
import { useState } from 'react'
import { CopyButton } from '@/components/copy-button'
import { btnPrimary, btnGhost } from '@/lib/ui'
import { convertCase, type CaseId } from '@/lib/text-case'

const OPTIONS: { id: CaseId; label: string }[] = [
  { id: 'sentence', label: 'Sentence case' },
  { id: 'title', label: 'Title Case' },
  { id: 'upper', label: 'UPPERCASE' },
  { id: 'lower', label: 'lowercase' },
  { id: 'camel', label: 'camelCase' },
  { id: 'kebab', label: 'kebab-case' },
  { id: 'snake', label: 'snake_case' },
]

export function TextCaseConverter() {
  const t = useT()
  const [input, setInput] = useState('')
  const [mode, setMode] = useState<CaseId>('sentence')
  const [output, setOutput] = useState('')
  const [error, setError] = useState<string | null>(null)

  function run() {
    if (!input.trim()) {
      setError('Enter some text to convert.')
      setOutput('')
      return
    }
    const result = convertCase(input, mode)
    if (!result) {
      // Identifier cases drop everything except letters and numbers.
      setError('There are no letters or numbers to convert.')
      setOutput('')
      return
    }
    setError(null)
    setOutput(result)
  }

  // A result that no longer matches the input or chosen case is cleared.
  function clearResult() {
    setOutput('')
    setError(null)
  }

  return (
    <div className="space-y-5">
      <div>
        <label
          htmlFor="case-input"
          className="mb-1.5 block text-sm font-medium text-foreground"
        >
          {t('Text')}
        </label>
        <textarea
          id="case-input"
          value={input}
          onChange={(e) => {
            setInput(e.target.value)
            clearResult()
          }}
          rows={6}
          placeholder={t('Type or paste text')}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'case-error' : undefined}
          className="w-full rounded-md border border-border bg-card p-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
        />
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label
            htmlFor="case-mode"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            {t('Convert to')}
          </label>
          <select
            id="case-mode"
            value={mode}
            onChange={(e) => {
              setMode(e.target.value as CaseId)
              clearResult()
            }}
            className="h-10 rounded-md border border-border bg-card px-3 text-sm text-foreground outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
          >
            {OPTIONS.map((o) => (
              <option key={o.id} value={o.id}>
                {t(o.label)}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className={btnPrimary} onClick={run}>
          {t('Convert text')}
        </button>
        <button
          type="button"
          className={btnGhost}
          onClick={() => {
            setInput('')
            clearResult()
          }}
        >
          {t('Reset')}
        </button>
      </div>

      <div aria-live="polite">
        {error && (
          <p id="case-error" role="alert" className="text-sm text-destructive">
            {t(error)}
          </p>
        )}
      </div>

      {output && (
        <div aria-live="polite">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label htmlFor="case-output" className="text-sm font-medium text-foreground">
              {t('Result')}
            </label>
            <CopyButton value={output} className="h-9 px-3" />
          </div>
          <textarea
            id="case-output"
            readOnly
            value={output}
            rows={6}
            className="w-full rounded-md border border-border bg-muted/40 p-3 text-sm text-foreground outline-none"
          />
        </div>
      )}
    </div>
  )
}
