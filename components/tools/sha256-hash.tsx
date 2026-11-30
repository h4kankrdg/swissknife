'use client'

import { useT } from '@/components/i18n'
import { rich } from '@/lib/rich-text'
import { useRef, useState } from 'react'
import { CopyButton } from '@/components/copy-button'
import { btnPrimary, btnGhost } from '@/lib/ui'

async function sha256(text: string): Promise<string> {
  const data = new TextEncoder().encode(text)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export function Sha256Hash() {
  const t = useT()
  const [input, setInput] = useState('')
  const [hash, setHash] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  // Incremented whenever the input changes, so a hash that finishes after
  // the text was edited is discarded instead of shown for the wrong input.
  const requestId = useRef(0)

  function clearResult() {
    requestId.current++
    setHash('')
    setError(null)
    setPending(false)
  }

  async function generate() {
    if (!input) {
      setError('Enter some text to hash.')
      setHash('')
      return
    }
    const id = ++requestId.current
    setPending(true)
    setError(null)
    try {
      const result = await sha256(input)
      if (id === requestId.current) setHash(result)
    } catch {
      if (id === requestId.current) {
        setError('Could not generate a hash in this browser.')
        setHash('')
      }
    } finally {
      if (id === requestId.current) setPending(false)
    }
  }

  return (
    <div className="space-y-5">
      <p className="rounded-md border border-border bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
        {rich(t('This tool hashes {0}, not files, in this version.'), <span className="font-medium text-foreground">{t('text')}</span>)}
      </p>

      <div>
        <label
          htmlFor="hash-input"
          className="mb-1.5 block text-sm font-medium text-foreground"
        >
          {t('Text to hash')}
        </label>
        <textarea
          id="hash-input"
          value={input}
          onChange={(e) => {
            setInput(e.target.value)
            clearResult()
          }}
          rows={6}
          placeholder={t('Type or paste text')}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'hash-error' : undefined}
          className="w-full rounded-md border border-border bg-card p-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" className={btnPrimary} onClick={generate} disabled={pending}>
          {pending ? t('Generating…') : t('Generate SHA-256')}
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
          <p id="hash-error" role="alert" className="text-sm text-destructive">
            {t(error)}
          </p>
        )}
      </div>

      {hash && (
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-foreground">{t('SHA-256')}</span>
            <CopyButton value={hash} className="h-9 px-3" />
          </div>
          <p className="break-all rounded-md border border-border bg-muted/40 p-3 font-mono text-sm text-foreground">
            {hash}
          </p>
        </div>
      )}
    </div>
  )
}
