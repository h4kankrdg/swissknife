'use client'

import { useT } from '@/components/i18n'
import { useEffect, useRef, useState } from 'react'
import { FilePicker } from '@/components/file-picker'
import { moveItem, OrderedFileList } from '@/components/ordered-file-list'
import { btnPrimary, btnGhost } from '@/lib/ui'
import { formatBytes } from '@/lib/format'
import { countPdfPages, mergePdfs, PdfFileError } from '@/lib/pdf-merge'

const MAX_FILES = 50
const MAX_TOTAL_BYTES = 200 * 1024 * 1024

interface Item {
  id: number
  file: File
  pages: number
}

interface Result {
  url: string
  size: number
  pages: number
  files: number
}

export function PdfMerger() {
  const t = useT()
  const pageCount = (n: number) => (n === 1 ? t('1 page') : t('{0} pages', n))
  const [items, setItems] = useState<Item[]>([])
  const [errors, setErrors] = useState<string[]>([])
  const [result, setResult] = useState<Result | null>(null)
  const [busy, setBusy] = useState<'reading' | 'merging' | null>(null)
  const nextId = useRef(1)

  useEffect(() => {
    return () => {
      if (result) URL.revokeObjectURL(result.url)
    }
  }, [result])

  const totalBytes = items.reduce((sum, i) => sum + i.file.size, 0)
  const totalPages = items.reduce((sum, i) => sum + i.pages, 0)

  async function addFiles(files: File[]) {
    setResult(null)
    setBusy('reading')
    const problems: string[] = []
    const added: Item[] = []
    let count = items.length
    let bytes = totalBytes
    for (const file of files) {
      if (count >= MAX_FILES) {
        problems.push(`Only ${MAX_FILES} files can be merged at once; "${file.name}" was not added.`)
        continue
      }
      if (bytes + file.size > MAX_TOTAL_BYTES) {
        problems.push(
          `"${file.name}" was not added: the files would exceed ${formatBytes(MAX_TOTAL_BYTES)} in total.`,
        )
        continue
      }
      try {
        const pages = await countPdfPages({
          name: file.name,
          bytes: new Uint8Array(await file.arrayBuffer()),
        })
        added.push({ id: nextId.current++, file, pages })
        count++
        bytes += file.size
      } catch (e) {
        problems.push(e instanceof PdfFileError ? e.message : `"${file.name}" could not be read.`)
      }
    }
    setItems((prev) => [...prev, ...added])
    setErrors(problems)
    setBusy(null)
  }

  function move(index: number, delta: -1 | 1) {
    setResult(null)
    setItems((prev) => moveItem(prev, index, delta))
  }

  function remove(id: number) {
    setResult(null)
    setErrors([])
    setItems((prev) => prev.filter((i) => i.id !== id))
  }

  async function merge() {
    if (items.length < 2) {
      setErrors(['Add at least two PDF files to merge.'])
      return
    }
    setBusy('merging')
    setErrors([])
    setResult(null)
    try {
      const inputs = await Promise.all(
        items.map(async (i) => ({ name: i.file.name, bytes: new Uint8Array(await i.file.arrayBuffer()) })),
      )
      const merged = await mergePdfs(inputs)
      const blob = new Blob([merged as BlobPart], { type: 'application/pdf' })
      setResult({ url: URL.createObjectURL(blob), size: blob.size, pages: totalPages, files: items.length })
    } catch (e) {
      setErrors([e instanceof PdfFileError ? e.message : 'The files could not be merged.'])
    } finally {
      setBusy(null)
    }
  }

  function reset() {
    setItems([])
    setErrors([])
    setResult(null)
  }

  return (
    <div className="space-y-5">
      <FilePicker
        id="pdf-files"
        label={t('Add PDF files')}
        hint={t('Choose or drop PDFs. Up to {0} files, {1} in total.', MAX_FILES, formatBytes(MAX_TOTAL_BYTES))}
        accept="application/pdf,.pdf"
        multiple
        onFiles={addFiles}
        describedBy={errors.length ? 'pdf-errors' : undefined}
      />

      {busy === 'reading' && <p className="text-sm text-muted-foreground">{t('Reading files…')}</p>}

      {items.length > 0 && (
        <div>
          <h2 className="mb-2 text-sm font-medium text-foreground">
            {t(
              'Merge order ({0}, {1})',
              items.length === 1 ? t('1 file') : t('{0} files', items.length),
              pageCount(totalPages),
            )}
          </h2>
          <OrderedFileList
            items={items.map(({ id, file, pages }) => ({
              id,
              name: file.name,
              detail: `${pageCount(pages)} · ${formatBytes(file.size)}`,
            }))}
            disabled={busy !== null}
            onMove={move}
            onRemove={remove}
          />
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button type="button" className={btnPrimary} onClick={merge} disabled={busy !== null}>
          {busy === 'merging' ? t('Merging…') : t('Merge PDFs')}
        </button>
        <button type="button" className={btnGhost} onClick={reset} disabled={busy !== null}>
          {t('Reset')}
        </button>
      </div>

      <div aria-live="polite">
        {errors.length > 0 && (
          <ul id="pdf-errors" role="alert" className="space-y-1 text-sm text-destructive">
            {errors.map((e) => (
              <li key={e}>{t(e)}</li>
            ))}
          </ul>
        )}
      </div>

      {result && (
        <div className="space-y-3" aria-live="polite">
          <p className="rounded-md border border-border bg-muted/40 p-3 text-sm text-foreground">
            {t('Merged {0} files into one PDF: {1}, {2}.', result.files, pageCount(result.pages), formatBytes(result.size))}
          </p>
          <a href={result.url} download="merged.pdf" className={btnPrimary}>
            {t('Download merged.pdf')}
          </a>
        </div>
      )}
    </div>
  )
}
