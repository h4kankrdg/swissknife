'use client'

import { useState } from 'react'
import { CopyButton } from '@/components/copy-button'
import { btnPrimary, btnGhost } from '@/lib/ui'

type CaseId =
  | 'sentence'
  | 'title'
  | 'upper'
  | 'lower'
  | 'camel'
  | 'kebab'
  | 'snake'

const OPTIONS: { id: CaseId; label: string }[] = [
  { id: 'sentence', label: 'Sentence case' },
  { id: 'title', label: 'Title Case' },
  { id: 'upper', label: 'UPPERCASE' },
  { id: 'lower', label: 'lowercase' },
  { id: 'camel', label: 'camelCase' },
  { id: 'kebab', label: 'kebab-case' },
  { id: 'snake', label: 'snake_case' },
]

function words(text: string): string[] {
  return text
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .split(/[\s_-]+/)
    .filter(Boolean)
}

function convert(text: string, mode: CaseId): string {
  switch (mode) {
    case 'upper':
      return text.toUpperCase()
    case 'lower':
      return text.toLowerCase()
    case 'sentence': {
      const lower = text.toLowerCase()
      return lower.replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase())
    }
    case 'title':
      return words(text)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(' ')
    case 'camel':
      return words(text)
        .map((w, i) =>
          i === 0
            ? w.toLowerCase()
            : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(),
        )
        .join('')
    case 'kebab':
      return words(text)
        .map((w) => w.toLowerCase())
        .join('-')
    case 'snake':
      return words(text)
        .map((w) => w.toLowerCase())
        .join('_')
    default:
      return text
  }
}

export function TextCaseConverter() {
  const [input, setInput] = useState('')
  const [mode, setMode] = useState<CaseId>('sentence')
  const [output, setOutput] = useState('')

  function run() {
    setOutput(convert(input, mode))
  }

  return (
    <div className="space-y-5">
      <div>
        <label
          htmlFor="case-input"
          className="mb-1.5 block text-sm font-medium text-foreground"
        >
          Text
        </label>
        <textarea
          id="case-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={6}
          placeholder="Type or paste text"
          className="w-full rounded-md border border-border bg-card p-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
        />
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label
            htmlFor="case-mode"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Convert to
          </label>
          <select
            id="case-mode"
            value={mode}
            onChange={(e) => setMode(e.target.value as CaseId)}
            className="h-10 rounded-md border border-border bg-card px-3 text-sm text-foreground outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
          >
            {OPTIONS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className={btnPrimary} onClick={run}>
          Convert text
        </button>
        <button
          type="button"
          className={btnGhost}
          onClick={() => {
            setInput('')
            setOutput('')
          }}
        >
          Reset
        </button>
      </div>

      {output && (
        <div aria-live="polite">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label htmlFor="case-output" className="text-sm font-medium text-foreground">
              Result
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
