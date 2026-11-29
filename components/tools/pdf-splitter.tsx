'use client'

import { useEffect, useRef, useState } from 'react'
import { FilePicker } from '@/components/file-picker'
import { btnGhost, btnPrimary, fieldBase } from '@/lib/ui'
import { formatBytes } from '@/lib/format'
import { parsePageRanges } from '@/lib/page-ranges'
import { countPdfPages, extractPdfPages, PdfFileError } from '@/lib/pdf-merge'

const MAX_BYTES = 200 * 1024 * 1024

interface Result {
  url: string
  size: number
  pages: number
  name: string
}

export function PdfSplitter() {
  const [file, setFile] = useState<{ file: File; pages: number } | null>(null)
  const [ranges, setRanges] = useState('')
  const [result, setResult] = useState<Result | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState<'reading' | 'splitting' | null>(null)
  // Work started for an earlier file or page selection is ignored.
  const run = useRef(0)

  useEffect(() => {
    return () => {
      if (result) URL.revokeObjectURL(result.url)
    }
  }, [result])

  function clearResult() {
    run.current++
    setResult(null)
    setError(null)
    setBusy(null)
  }

  const read = async (f: File) => ({ name: f.name, bytes: new Uint8Array(await f.arrayBuffer()) })
  const describe = (e: unknown, f: File) =>
    e instanceof PdfFileError ? e.message : `"${f.name}" could not be read.`

  async function choose([chosen]: File[]) {
    clearResult()
    setFile(null)
    if (chosen.size > MAX_BYTES) {
      setError(`This file is ${formatBytes(chosen.size)}. The limit is ${formatBytes(MAX_BYTES)}.`)
      return
    }
    const id = run.current
    setBusy('reading')
    try {
      const pages = await countPdfPages(await read(chosen))
      if (id === run.current) setFile({ file: chosen, pages })
    } catch (e) {
      if (id === run.current) setError(describe(e, chosen))
    } finally {
      if (id === run.current) setBusy(null)
    }
  }

  async function split() {
    clearResult()
    if (!file) {
      setError('Choose a PDF first.')
      return
    }
    const selection = parsePageRanges(ranges, file.pages)
    if (!selection.ok) {
      setError(selection.message)
      return
    }
    const id = run.current
    setBusy('splitting')
    try {
      const bytes = await extractPdfPages(await read(file.file), selection.pages)
      if (id !== run.current) return
      const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' })
      setResult({
        url: URL.createObjectURL(blob),
        size: blob.size,
        pages: selection.pages.length,
        name: `${file.file.name.replace(/\.pdf$/i, '')}-pages.pdf`,
      })
    } catch (e) {
      if (id === run.current) setError(describe(e, file.file))
    } finally {
      if (id === run.current) setBusy(null)
    }
  }

  return (
    <div className="space-y-5">
      <FilePicker
        id="split-file"
        label={file ? file.file.name : 'Choose a PDF'}
        hint={
          file
            ? `${file.pages} ${file.pages === 1 ? 'page' : 'pages'} · ${formatBytes(file.file.size)} · click or drop to replace`
            : `Up to ${formatBytes(MAX_BYTES)}. Click or drop a file here.`
        }
        accept="application/pdf,.pdf"
        onFiles={choose}
        describedBy={error ? 'split-error' : undefined}
      />
      {busy === 'reading' && <p className="text-sm text-muted-foreground">Reading the PDF…</p>}

      <div>
        <label htmlFor="split-pages" className="mb-1.5 block text-sm font-medium text-foreground">
          Pages to keep
        </label>
        <input
          id="split-pages"
          type="text"
          value={ranges}
          maxLength={500}
          autoComplete="off"
          placeholder="1-3, 5, 8-"
          onChange={(e) => {
            setRanges(e.target.value)
            clearResult()
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'split-error split-help' : 'split-help'}
          className={`${fieldBase} h-10 w-full max-w-sm`}
        />
        <p id="split-help" className="mt-1 text-xs text-muted-foreground">
          The new PDF uses the order you type. &ldquo;8-&rdquo; means page 8 to the end.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" className={btnPrimary} onClick={split} disabled={busy !== null}>
          {busy === 'splitting' ? 'Creating…' : 'Create new PDF'}
        </button>
        <button
          type="button"
          className={btnGhost}
          onClick={() => {
            clearResult()
            setFile(null)
            setRanges('')
          }}
        >
          Reset
        </button>
      </div>

      <div aria-live="polite">
        {error && (
          <p id="split-error" role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        {result && (
          <div className="space-y-3">
            <p className="rounded-md border border-border bg-muted/40 p-3 text-sm text-foreground">
              Your new PDF has {result.pages} {result.pages === 1 ? 'page' : 'pages'} (
              {formatBytes(result.size)}). The original is unchanged.
            </p>
            <a href={result.url} download={result.name} className={btnPrimary}>
              Download PDF
            </a>
          </div>
        )}
      </div>
    </div>
  )
}
