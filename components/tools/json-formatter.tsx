'use client'

import { useState } from 'react'
import { CopyButton } from '@/components/copy-button'
import { btnPrimary, btnSecondary, btnGhost } from '@/lib/ui'

export function JsonFormatter() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [valid, setValid] = useState(false)

  function process(compact: boolean) {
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

  function reset() {
    setInput('')
    setOutput('')
    setError(null)
    setValid(false)
  }

  return (
    <div className="space-y-5">
      <div>
        <label
          htmlFor="json-input"
          className="mb-1.5 block text-sm font-medium text-foreground"
        >
          JSON input
        </label>
        <textarea
          id="json-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          spellCheck={false}
          rows={10}
          placeholder='{"hello": "world"}'
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'json-error' : undefined}
          className="w-full rounded-md border border-border bg-card p-3 font-mono text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" className={btnPrimary} onClick={() => process(false)}>
          Format JSON
        </button>
        <button type="button" className={btnSecondary} onClick={() => process(true)}>
          Compact JSON
        </button>
        <button type="button" className={btnGhost} onClick={reset}>
          Reset
        </button>
      </div>

      <div aria-live="polite">
        {error && (
          <p
            id="json-error"
            role="alert"
            className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {error}
          </p>
        )}
        {valid && !error && (
          <p className="text-sm font-medium text-success">Valid JSON.</p>
        )}
      </div>

      {output && (
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label htmlFor="json-output" className="text-sm font-medium text-foreground">
              Result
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
