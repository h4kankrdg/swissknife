'use client'

import { useT } from '@/components/i18n'
import { useState } from 'react'
import { CopyButton } from '@/components/copy-button'
import { btnPrimary, btnSecondary, btnGhost } from '@/lib/ui'
import { findJsonDataLoss } from '@/lib/json-check'

const MAX_LISTED = 3

function listSome(items: string[]): string {
  const shown = items.slice(0, MAX_LISTED).join(', ')
  return items.length > MAX_LISTED ? `${shown} and ${items.length - MAX_LISTED} more` : shown
}

export function JsonFormatter() {
  const t = useT()
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [valid, setValid] = useState(false)
  const [warnings, setWarnings] = useState<string[]>([])

  function process(compact: boolean) {
    setWarnings([])
    if (!input.trim()) {
      setError('Enter some JSON first.')
      setOutput('')
      setValid(false)
      return
    }
    try {
      const parsed = JSON.parse(input)
      const result = compact
        ? JSON.stringify(parsed)
        : JSON.stringify(parsed, null, 2)
      setOutput(result)
      setError(null)
      setValid(true)

      // JSON.parse accepts these but changes them; say so instead of
      // silently returning different data.
      const loss = findJsonDataLoss(input)
      const notes: string[] = []
      if (loss.changedNumbers.length > 0) {
        notes.push(
          `Some numbers cannot be stored exactly in a browser and were changed in the result: ${listSome(
            loss.changedNumbers.map((n) => `${n.original} → ${n.result}`),
          )}.`,
        )
      }
      if (loss.duplicateKeys.length > 0) {
        notes.push(
          `Some keys appear more than once in the same object; only the last value is kept: ${listSome(
            loss.duplicateKeys.map((k) => JSON.stringify(k)),
          )}.`,
        )
      }
      setWarnings(notes)
    } catch (e) {
      // Keep the user's input; only report the problem.
      setError(
        `That is not valid JSON.${
          e instanceof Error ? ` ${e.message}` : ''
        }`,
      )
      setOutput('')
      setValid(false)
    }
  }

  function clearResult() {
    setOutput('')
    setError(null)
    setValid(false)
    setWarnings([])
  }

  function reset() {
    setInput('')
    clearResult()
  }

  return (
    <div className="space-y-5">
      <div>
        <label
          htmlFor="json-input"
          className="mb-1.5 block text-sm font-medium text-foreground"
        >
          {t('JSON input')}
        </label>
        <textarea
          id="json-input"
          value={input}
          onChange={(e) => {
            setInput(e.target.value)
            clearResult()
          }}
          spellCheck={false}
          rows={10}
          placeholder={t('{"hello": "world"}')}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'json-error' : undefined}
          className="w-full rounded-md border border-border bg-card p-3 font-mono text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" className={btnPrimary} onClick={() => process(false)}>
          {t('Format JSON')}
        </button>
        <button type="button" className={btnSecondary} onClick={() => process(true)}>
          {t('Compact JSON')}
        </button>
        <button type="button" className={btnGhost} onClick={reset}>
          {t('Reset')}
        </button>
      </div>

      <div aria-live="polite">
        {error && (
          <p
            id="json-error"
            role="alert"
            className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {t(error)}
          </p>
        )}
        {valid && !error && (
          <p className="text-sm font-medium text-success">{t('Valid JSON.')}</p>
        )}
        {warnings.length > 0 && (
          <div
            id="json-warning"
            role="status"
            className="mt-2 space-y-1 rounded-md border border-border bg-muted/40 px-3 py-2 text-sm text-foreground"
          >
            {warnings.map((w) => (
              <p key={w}>
                <span className="font-semibold">{t('Check the result:')}</span> {t(w)}
              </p>
            ))}
          </div>
        )}
      </div>

      {output && (
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label htmlFor="json-output" className="text-sm font-medium text-foreground">
              {t('Result')}
            </label>
            <CopyButton value={output} className="h-9 px-3" />
          </div>
          <textarea
            id="json-output"
            readOnly
            value={output}
            rows={10}
            className="w-full rounded-md border border-border bg-muted/40 p-3 font-mono text-sm text-foreground outline-none"
          />
        </div>
      )}
    </div>
  )
}
