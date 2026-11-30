'use client'

import { useT } from '@/components/i18n'
import { useEffect, useRef, useState } from 'react'
import { FilePicker } from '@/components/file-picker'
import { moveItem, OrderedFileList } from '@/components/ordered-file-list'
import { btnGhost, btnPrimary, fieldBase } from '@/lib/ui'
import { formatBytes } from '@/lib/format'
import { imagesToPdf, type PageSize, type PreparedImage } from '@/lib/images-to-pdf'

const MAX_FILES = 50
const MAX_TOTAL_BYTES = 200 * 1024 * 1024
// Larger images are scaled down, which is still sharp when printed on A4.
const MAX_PIXELS = 24_000_000
const ACCEPT = ['image/jpeg', 'image/png', 'image/webp']
const ACCEPT_NAME = /\.(jpe?g|png|webp)$/i

const SIZES: { id: PageSize; label: string }[] = [
  { id: 'a4', label: 'A4' },
  { id: 'letter', label: 'US Letter' },
  { id: 'image', label: 'Same size as each image' },
]

class ImageError extends Error {}

/**
 * Redraw the image before adding it. This turns phone photos the right way
 * up (PDFs ignore the rotation saved in a photo) and converts WebP, which
 * PDFs cannot hold. PNGs stay lossless and keep transparency.
 */
async function prepare(file: File): Promise<PreparedImage> {
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new ImageError(`"${file.name}" could not be read. It may be damaged.`)
  }
  try {
    const scale = Math.min(1, Math.sqrt(MAX_PIXELS / (bitmap.width * bitmap.height)))
    const width = Math.max(1, Math.floor(bitmap.width * scale))
    const height = Math.max(1, Math.floor(bitmap.height * scale))
    const isPng = file.type === 'image/png' || (!file.type && /\.png$/i.test(file.name))
    const type = isPng ? 'image/png' : 'image/jpeg'

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new ImageError(`Your browser could not prepare "${file.name}".`)
    if (type === 'image/jpeg') {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, width, height)
    }
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(bitmap, 0, 0, width, height)
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.92))
    // Free the canvas memory now; there may be many images.
    canvas.width = canvas.height = 0
    if (!blob || blob.type !== type) {
      throw new ImageError(`Your browser could not prepare "${file.name}".`)
    }
    return { type, width, height, bytes: new Uint8Array(await blob.arrayBuffer()) }
  } finally {
    bitmap.close()
  }
}

export function ImagesToPdf() {
  const t = useT()
  const pageCount = (n: number) => (n === 1 ? t('1 page') : t('{0} pages', n))
  const [items, setItems] = useState<{ id: number; file: File }[]>([])
  const [size, setSize] = useState<PageSize>('a4')
  const [errors, setErrors] = useState<string[]>([])
  const [result, setResult] = useState<{ url: string; size: number; pages: number } | null>(null)
  const [progress, setProgress] = useState<number | null>(null)
  const nextId = useRef(1)
  // Work started for an earlier list or setting is ignored.
  const run = useRef(0)

  useEffect(() => {
    return () => {
      if (result) URL.revokeObjectURL(result.url)
    }
  }, [result])

  function clearResult() {
    run.current++
    setResult(null)
    setErrors([])
    setProgress(null)
  }

  function add(files: File[]) {
    clearResult()
    const problems: string[] = []
    const added: { id: number; file: File }[] = []
    let bytes = items.reduce((sum, i) => sum + i.file.size, 0)
    for (const file of files) {
      if (!ACCEPT.includes(file.type) && (file.type || !ACCEPT_NAME.test(file.name))) {
        problems.push(`"${file.name}" is not a JPEG, PNG or WebP image.`)
      } else if (items.length + added.length >= MAX_FILES) {
        problems.push(`"${file.name}" was not added. The limit is ${MAX_FILES} images.`)
      } else if (bytes + file.size > MAX_TOTAL_BYTES) {
        problems.push(`"${file.name}" was not added. The limit is ${formatBytes(MAX_TOTAL_BYTES)} in total.`)
      } else {
        added.push({ id: nextId.current++, file })
        bytes += file.size
      }
    }
    setItems([...items, ...added])
    setErrors(problems)
  }

  async function create() {
    clearResult()
    if (items.length === 0) {
      setErrors(['Add at least one image.'])
      return
    }
    const id = run.current
    const files = items.map((i) => i.file)
    setProgress(0)

    // One image at a time, so they are not all in memory at once.
    async function* prepared() {
      for (let i = 0; i < files.length; i++) {
        if (id !== run.current) throw new ImageError('Cancelled.')
        setProgress(i + 1)
        yield await prepare(files[i])
      }
    }

    try {
      const bytes = await imagesToPdf(prepared(), size)
      if (id !== run.current) return
      const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' })
      setResult({ url: URL.createObjectURL(blob), size: blob.size, pages: files.length })
    } catch (e) {
      if (id === run.current) {
        setErrors([e instanceof ImageError ? e.message : 'The PDF could not be created.'])
      }
    } finally {
      if (id === run.current) setProgress(null)
    }
  }

  const busy = progress !== null

  return (
    <div className="space-y-5">
      <FilePicker
        id="pdf-images"
        label={t('Add images')}
        hint={t('JPEG, PNG or WebP. Up to {0} images, {1} in total.', MAX_FILES, formatBytes(MAX_TOTAL_BYTES))}
        accept={ACCEPT.join(',')}
        multiple
        onFiles={add}
        describedBy={errors.length ? 'pdf-images-errors' : undefined}
      />

      {items.length > 0 && (
        <div>
          <h2 className="mb-2 text-sm font-medium text-foreground">
            {t('Page order ({0})', pageCount(items.length))}
          </h2>
          <OrderedFileList
            items={items.map(({ id, file }) => ({ id, name: file.name, detail: formatBytes(file.size) }))}
            disabled={busy}
            onMove={(index, delta) => {
              clearResult()
              setItems((prev) => moveItem(prev, index, delta))
            }}
            onRemove={(id) => {
              clearResult()
              setItems((prev) => prev.filter((i) => i.id !== id))
            }}
          />
        </div>
      )}

      <div>
        <label htmlFor="pdf-page-size" className="mb-1.5 block text-sm font-medium text-foreground">
          {t('Page size')}
        </label>
        <select
          id="pdf-page-size"
          value={size}
          onChange={(e) => {
            setSize(e.target.value as PageSize)
            clearResult()
          }}
          className={`${fieldBase} h-10`}
        >
          {SIZES.map((s) => (
            <option key={s.id} value={s.id}>
              {t(s.label)}
            </option>
          ))}
        </select>
        <p className="mt-1 text-xs text-muted-foreground">
          {t('Each image gets its own page. On A4 and Letter, wide images use sideways pages. Images are never cropped or stretched, but very large ones are scaled down.')}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" className={btnPrimary} onClick={create} disabled={busy}>
          {busy ? t('Adding image {0} of {1}…', Math.max(1, progress), items.length) : t('Create PDF')}
        </button>
        <button
          type="button"
          className={btnGhost}
          onClick={() => {
            clearResult()
            setItems([])
            setSize('a4')
          }}
        >
          {t('Reset')}
        </button>
      </div>

      <div aria-live="polite">
        {errors.length > 0 && (
          <ul id="pdf-images-errors" role="alert" className="space-y-1 text-sm text-destructive">
            {errors.map((e, i) => (
              <li key={i}>{t(e)}</li>
            ))}
          </ul>
        )}
        {result && (
          <div className="space-y-3">
            <p className="rounded-md border border-border bg-muted/40 p-3 text-sm text-foreground">
              {t('Your PDF is ready: {0}, {1}.', pageCount(result.pages), formatBytes(result.size))}
            </p>
            <a href={result.url} download="images.pdf" className={btnPrimary}>
              {t('Download PDF')}
            </a>
          </div>
        )}
      </div>
    </div>
  )
}
