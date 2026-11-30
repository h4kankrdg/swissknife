'use client'

import { useEffect, useRef, useState } from 'react'
import { FilePicker } from '@/components/file-picker'
import { useT } from '@/components/i18n'
import { formatBytes } from '@/lib/format'
import {
  FOUND,
  MetadataError,
  cleanImage,
  detectImage,
  inspectImage,
  type MetadataGroup,
  type MetadataItem,
} from '@/lib/metadata'
import { btnGhost, btnPrimary } from '@/lib/ui'

const MAX_BYTES = 100 * 1024 * 1024

const GROUPS: { id: MetadataGroup; label: string }[] = [
  { id: 'location', label: 'Location' },
  { id: 'date', label: 'Dates' },
  { id: 'camera', label: 'Camera' },
  { id: 'text', label: 'Names and text' },
  { id: 'software', label: 'Software' },
  { id: 'other', label: 'Other data' },
]

const TYPES = {
  jpeg: { mime: 'image/jpeg', extension: 'jpg', names: /\.(jpe?g|jfif)$/i },
  png: { mime: 'image/png', extension: 'png', names: /\.a?png$/i },
  webp: { mime: 'image/webp', extension: 'webp', names: /\.webp$/i },
  pdf: { mime: 'application/pdf', extension: 'pdf', names: /\.pdf$/i },
}
type Format = keyof typeof TYPES

interface Report {
  format: Format
  items: MetadataItem[]
  rotated: boolean
  signed: boolean
}

async function inspect(bytes: Uint8Array): Promise<Report> {
  const format = detectImage(bytes)
  if (format) {
    const { items, orientation } = await inspectImage(bytes, format)
    return { format, items, rotated: orientation > 1, signed: false }
  }
  // Only people who choose a PDF download the code that reads them.
  const pdf = await import('@/lib/pdf-metadata')
  if (!pdf.looksLikePdf(bytes)) {
    throw new MetadataError('Choose a JPEG, PNG, WebP or PDF file. HEIC photos are not supported yet.')
  }
  return { format: 'pdf', rotated: false, ...(await pdf.inspectPdf(bytes)) }
}

async function clean(bytes: Uint8Array, format: Format): Promise<Uint8Array> {
  const result =
    format === 'pdf'
      ? await (await import('@/lib/pdf-metadata')).cleanPdf(bytes)
      : await cleanImage(bytes, format)
  // Never offer a file that still has hidden data.
  if ((await inspect(result)).items.length > 0) {
    throw new MetadataError('Some hidden data could not be removed, so no file was made.')
  }
  return result
}

const readFile = async (file: File) => new Uint8Array(await file.arrayBuffer())

export function MetadataRemover() {
  const t = useT()
  const [file, setFile] = useState<File | null>(null)
  const [report, setReport] = useState<Report | null>(null)
  const [busy, setBusy] = useState<'reading' | 'cleaning' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<{ url: string; size: number; name: string } | null>(null)
  // Work started for an earlier file is ignored.
  const run = useRef(0)

  useEffect(() => {
    return () => {
      if (result) URL.revokeObjectURL(result.url)
    }
  }, [result])

  function reset() {
    run.current++
    setFile(null)
    setReport(null)
    setBusy(null)
    setError(null)
    setResult(null)
  }

  const describe = (e: unknown) =>
    e instanceof MetadataError ? e.message : 'This file could not be read. It may be damaged.'

  async function choose([chosen]: File[]) {
    reset()
    if (chosen.size > MAX_BYTES) {
      setError(`This file is ${formatBytes(chosen.size)}. The limit is ${formatBytes(MAX_BYTES)}.`)
      return
    }
    const id = run.current
    setBusy('reading')
    try {
      const found = await inspect(await readFile(chosen))
      if (id !== run.current) return
      setFile(chosen)
      setReport(found)
    } catch (e) {
      if (id === run.current) setError(describe(e))
    } finally {
      if (id === run.current) setBusy(null)
    }
  }

  async function removeAll() {
    if (!file || !report) return
    const id = ++run.current
    setResult(null)
    setError(null)
    setBusy('cleaning')
    try {
      const bytes = await clean(await readFile(file), report.format)
      if (id !== run.current) return
      const { mime, extension, names } = TYPES[report.format]
      // Keeps a correct ending, and fixes a wrong one.
      const ending = names.exec(file.name)?.[0] ?? `.${extension}`
      const base = file.name.replace(/\.[^.]+$/, '') || 'file'
      const blob = new Blob([bytes as BlobPart], { type: mime })
      setResult({ url: URL.createObjectURL(blob), size: blob.size, name: `${base}-clean${ending}` })
    } catch (e) {
      if (id === run.current) setError(describe(e))
    } finally {
      if (id === run.current) setBusy(null)
    }
  }

  const hasLocation = report?.items.some((item) => item.group === 'location')

  return (
    <div className="space-y-5">
      <FilePicker
        id="metadata-file"
        label={file ? file.name : t('Choose a photo or PDF')}
        hint={
          file
            ? t('{0} · click or drop to replace', formatBytes(file.size))
            : t('JPEG, PNG, WebP or PDF, up to 100 MB. Click or drop a file here.')
        }
        accept="image/jpeg,image/png,image/webp,application/pdf"
        onFiles={choose}
        describedBy={error ? 'metadata-error' : undefined}
      />

      <div aria-live="polite" className="space-y-5">
        {busy === 'reading' && (
          <p className="text-sm text-muted-foreground">{t('Reading the file')}…</p>
        )}

        {error && (
          <p id="metadata-error" role="alert" className="text-sm text-destructive">
            {t(error)}
          </p>
        )}

        {report && (
          <>
            {hasLocation && (
              <p className="rounded-md border border-destructive/40 p-3 text-sm font-medium text-destructive">
                {t('This file may show where you were.')}
              </p>
            )}

            {report.items.length === 0 ? (
              <p className="rounded-md border border-border bg-muted/40 p-3 text-sm text-foreground">
                {t('No hidden data was found in this file.')}
              </p>
            ) : (
              <div className="space-y-4 rounded-lg border border-border p-4">
                <h2 className="text-base font-semibold text-foreground">
                  {t('Hidden data in this file')}
                </h2>
                {GROUPS.map((group) => {
                  const items = report.items.filter((item) => item.group === group.id)
                  if (items.length === 0) return null
                  return (
                    <section key={group.id}>
                      <h3 className="text-sm font-semibold text-foreground">{t(group.label)}</h3>
                      <dl className="mt-1 divide-y divide-border">
                        {items.map((item, i) => (
                          <div key={i} className="py-2 text-sm sm:flex sm:gap-4">
                            <dt className="break-words text-muted-foreground sm:w-48 sm:shrink-0">
                              {t(item.label)}
                            </dt>
                            <dd className="min-w-0 break-words whitespace-pre-wrap text-foreground">
                              {item.value === FOUND ? t(FOUND) : item.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </section>
                  )
                })}
              </div>
            )}

            {report.signed && (
              <p className="text-sm font-medium text-destructive">
                {t(
                  'This PDF has a digital signature. Removing its hidden data makes the signature invalid.',
                )}
              </p>
            )}
            {report.rotated && (
              <p className="text-sm text-muted-foreground">
                {t('The rotation setting is kept, so the photo stays the right way up.')}
              </p>
            )}
          </>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={btnPrimary}
          onClick={removeAll}
          disabled={!report || report.items.length === 0 || busy !== null}
        >
          {busy === 'cleaning' ? t('Removing…') : t('Remove hidden data')}
        </button>
        <button type="button" className={btnGhost} onClick={reset}>
          {t('Reset')}
        </button>
      </div>

      <div aria-live="polite">
        {result && (
          <div className="space-y-3">
            <p className="rounded-md border border-border bg-muted/40 p-3 text-sm text-foreground">
              {t(
                'Your clean file is ready ({0}). It was checked again, and no hidden data was found.',
                formatBytes(result.size),
              )}
            </p>
            <a href={result.url} download={result.name} className={btnPrimary}>
              {t('Download clean file')}
            </a>
          </div>
        )}
      </div>

      <div className="space-y-2 text-sm text-muted-foreground">
        <p>
          {t(
            'Photos keep their exact quality, because the picture is not saved again. Color information stays, but extras such as a motion photo video or HDR data are removed.',
          )}
        </p>
        <p>
          {t(
            'This does not change what you can see, the file name or invisible watermarks. In PDFs, text, comments, form entries and attachments stay, and so can hidden data inside attachments and some pictures. For a video, use the Video Converter, which leaves out its location and other details.',
          )}
        </p>
      </div>
    </div>
  )
}
