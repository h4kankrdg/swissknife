'use client'

import { useT } from '@/components/i18n'
import { useState } from 'react'
import { CopyButton } from '@/components/copy-button'
import { btnGhost, btnPrimary, btnSecondary, fieldBase } from '@/lib/ui'
import { CsvError, csvToJson, detectDelimiter, jsonToCsv, type Delimiter } from '@/lib/csv'
import { findJsonDataLoss } from '@/lib/json-check'

type Direction = 'csv-to-json' | 'json-to-csv'

const DELIMITERS: { id: Delimiter; label: string }[] = [
  { id: ',', label: 'Comma (,)' },
  { id: ';', label: 'Semicolon (;)' },
  { id: '\t', label: 'Tab' },
]
const delimiterName = (d: Delimiter) => DELIMITERS.find((x) => x.id === d)!.label.toLowerCase()

interface Result {
  text: string
  summary: string
  notes: string[]
}

function listSome(items: string[]): string {
  const shown = items.slice(0, 3).join(', ')
  return items.length > 3 ? `${shown} and ${items.length - 3} more` : shown
}

function convert(input: string, direction: Direction, choice: Delimiter | 'auto'): Result {
  if (!input.trim()) {
    throw new CsvError(direction === 'csv-to-json' ? 'Enter some CSV first.' : 'Enter some JSON first.')
  }
  if (direction === 'csv-to-json') {
    const delimiter = choice === 'auto' ? detectDelimiter(input) : choice
    const { json, rows, notes } = csvToJson(input, delimiter)
    return {
      text: json,
      summary: `Converted ${rows} ${rows === 1 ? 'row' : 'rows'}, using ${delimiterName(delimiter)} as the separator.`,
      notes,
    }
  }
  const { csv, rows, notes } = jsonToCsv(input, choice === 'auto' ? ',' : choice)
  // JSON.parse changes some valid data without saying so; tell the user.
  const loss = findJsonDataLoss(input)
  if (loss.changedNumbers.length > 0) {
    notes.push(
      `Some numbers are too large or precise for a browser and were changed: ${listSome(loss.changedNumbers.map((n) => `${n.original} → ${n.result}`))}.`,
    )
  }
  if (loss.duplicateKeys.length > 0) {
    notes.push(
      `Some names appear more than once in the same object, so only the last value was kept: ${listSome(loss.duplicateKeys.map((k) => JSON.stringify(k)))}.`,
    )
  }
  return { text: csv, summary: `Converted ${rows} ${rows === 1 ? 'row' : 'rows'}.`, notes }
}

export function CsvJsonConverter() {
  const t = useT()
  const [direction, setDirection] = useState<Direction>('csv-to-json')
  const [delimiter, setDelimiter] = useState<Delimiter | 'auto'>('auto')
  const [input, setInput] = useState('')
  const [result, setResult] = useState<Result | null>(null)
  const [error, setError] = useState<string | null>(null)

  function clearResult() {
    setResult(null)
    setError(null)
  }

  function run() {
    try {
      setResult(convert(input, direction, delimiter))
      setError(null)
    } catch (e) {
      setResult(null)
      setError(e instanceof CsvError ? e.message : 'This could not be converted.')
    }
  }

  function download() {
    if (!result) return
    const toJson = direction === 'csv-to-json'
    // The mark at the start of the CSV lets Excel read non-English letters.
    const blob = new Blob([toJson ? result.text : `﻿${result.text}`], {
      type: toJson ? 'application/json' : 'text/csv;charset=utf-8',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = toJson ? 'converted.json' : 'converted.csv'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const toJson = direction === 'csv-to-json'

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-4">
        <div>
          <label htmlFor="csv-direction" className="mb-1.5 block text-sm font-medium text-foreground">
            {t('Convert')}
          </label>
          <select
            id="csv-direction"
            value={direction}
            onChange={(e) => {
              setDirection(e.target.value as Direction)
              clearResult()
            }}
            className={`${fieldBase} h-10`}
          >
            <option value="csv-to-json">{t('CSV to JSON')}</option>
            <option value="json-to-csv">{t('JSON to CSV')}</option>
          </select>
        </div>
        <div>
          <label htmlFor="csv-delimiter" className="mb-1.5 block text-sm font-medium text-foreground">
            {t('CSV separator')}
          </label>
          <select
            id="csv-delimiter"
            value={delimiter}
            onChange={(e) => {
              setDelimiter(e.target.value as Delimiter | 'auto')
              clearResult()
            }}
            className={`${fieldBase} h-10`}
          >
            <option value="auto">{toJson ? t('Detect automatically') : t('Automatic (comma)')}</option>
            {DELIMITERS.map((d) => (
              <option key={d.id} value={d.id}>
                {t(d.label)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="csv-input" className="mb-1.5 block text-sm font-medium text-foreground">
          {toJson ? t('CSV input') : t('JSON input')}
        </label>
        <textarea
          id="csv-input"
          value={input}
          rows={9}
          spellCheck={false}
          placeholder={toJson ? t('name,city\nAda,London') : t('[{"name": "Ada", "city": "London"}]')}
          onChange={(e) => {
            setInput(e.target.value)
            clearResult()
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'csv-error csv-help' : 'csv-help'}
          className={`${fieldBase} w-full py-2.5 font-mono`}
        />
        <p id="csv-help" className="mt-1 text-xs text-muted-foreground">
          {toJson
            ? t('The first row must be the column names. Every value stays as text, so 007 keeps its zeros.')
            : t('Use an object or a list of objects. Some versions of Excel need a semicolon as the separator.')}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" className={btnPrimary} onClick={run}>
          {toJson ? t('Convert to JSON') : t('Convert to CSV')}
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
          <p id="csv-error" role="alert" className="text-sm text-destructive">
            {t(error)}
          </p>
        )}
        {result && (
          <div className="space-y-3">
            <p className="text-sm font-medium text-success">{t(result.summary)}</p>
            {result.notes.length > 0 && (
              <ul className="space-y-1 rounded-md border border-border bg-muted/40 px-3 py-2 text-sm text-foreground">
                {result.notes.map((note) => (
                  <li key={note} className="break-words">
                    {t(note)}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {result && (
        <div>
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="csv-output" className="text-sm font-medium text-foreground">
              {t('Result')}
            </label>
            <div className="flex flex-wrap gap-2">
              <CopyButton value={result.text} className="h-9 px-3" />
              <button type="button" className={`${btnSecondary} h-9 px-3`} onClick={download}>
                {t('Download')}
              </button>
            </div>
          </div>
          <textarea
            id="csv-output"
            readOnly
            value={result.text}
            rows={10}
            className="w-full rounded-md border border-border bg-muted/40 p-3 font-mono text-sm text-foreground outline-none"
          />
        </div>
      )}
    </div>
  )
}
