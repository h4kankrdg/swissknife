'use client'

import { useT } from '@/components/i18n'
import { rich } from '@/lib/rich-text'
import { useEffect, useState } from 'react'
import { FilePicker } from '@/components/file-picker'
import { btnPrimary, btnGhost } from '@/lib/ui'
import { formatBytes } from '@/lib/format'

const MAX_FILE_BYTES = 50 * 1024 * 1024
// Browsers cap canvas size; staying under ~50 megapixels keeps this reliable.
const MAX_OUTPUT_PIXELS = 50_000_000
const MAX_SIDE_LIMIT = 20000
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const ACCEPTED_EXTENSIONS = /\.(jpe?g|png|webp)$/i

type OutputFormat = 'image/jpeg' | 'image/webp'

const FORMATS: { id: OutputFormat; label: string; ext: string }[] = [
  { id: 'image/jpeg', label: 'JPEG', ext: 'jpg' },
  { id: 'image/webp', label: 'WebP', ext: 'webp' },
]

interface Result {
  url: string
  size: number
  width: number
  height: number
  originalWidth: number
  originalHeight: number
  name: string
}

class CompressError extends Error {}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality))
}

async function compressImage(
  file: File,
  format: OutputFormat,
  quality: number,
  maxSide: number | null,
) {
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new CompressError(
      'This image could not be read. It may be damaged or in a format your browser does not support.',
    )
  }
  try {
    const originalWidth = bitmap.width
    const originalHeight = bitmap.height
    let width = originalWidth
    let height = originalHeight
    if (maxSide && Math.max(width, height) > maxSide) {
      const scale = maxSide / Math.max(width, height)
      width = Math.max(1, Math.round(width * scale))
      height = Math.max(1, Math.round(height * scale))
    }
    if (width * height > MAX_OUTPUT_PIXELS) {
      throw new CompressError(
        'This image is too large to process in the browser. Set a maximum size to scale it down.',
      )
    }

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new CompressError('Your browser could not prepare the image.')
    if (format === 'image/jpeg') {
      // JPEG has no transparency; paint white instead of letting it turn black.
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, width, height)
    }
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(bitmap, 0, 0, width, height)

    const blob = await canvasToBlob(canvas, format, quality)
    if (!blob) throw new CompressError('The image could not be compressed.')
    // Browsers that cannot encode a format silently fall back to PNG.
    if (blob.type !== format) {
      throw new CompressError(
        `Your browser cannot create ${format === 'image/webp' ? 'WebP' : 'JPEG'} images. Choose another format.`,
      )
    }
    return { blob, width, height, originalWidth, originalHeight }
  } finally {
    bitmap.close()
  }
}

function outputName(original: string, ext: string): string {
  const base = original.replace(/\.[^.]+$/, '') || 'image'
  return `${base}-compressed.${ext}`
}

export function ImageCompressor() {
  const t = useT()
  const [file, setFile] = useState<File | null>(null)
  const [format, setFormat] = useState<OutputFormat>('image/jpeg')
  const [quality, setQuality] = useState(80)
  const [maxSide, setMaxSide] = useState('')
  const [result, setResult] = useState<Result | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  // Release the previous result's object URL when it is replaced.
  useEffect(() => {
    return () => {
      if (result) URL.revokeObjectURL(result.url)
    }
  }, [result])

  function clearResult() {
    setResult(null)
    setError(null)
  }

  function chooseFile(files: File[]) {
    const f = files[0]
    clearResult()
    if (!ACCEPTED_TYPES.includes(f.type) && !ACCEPTED_EXTENSIONS.test(f.name)) {
      setFile(null)
      setError('Choose a JPEG, PNG or WebP image.')
      return
    }
    if (f.size > MAX_FILE_BYTES) {
      setFile(null)
      setError(`This file is ${formatBytes(f.size)}. The limit is ${formatBytes(MAX_FILE_BYTES)}.`)
      return
    }
    setFile(f)
    setFormat(f.type === 'image/webp' ? 'image/webp' : 'image/jpeg')
  }

  async function run() {
    if (!file) {
      setError('Choose an image first.')
      return
    }
    let side: number | null = null
    if (maxSide.trim()) {
      side = Number(maxSide)
      if (!Number.isInteger(side) || side < 1 || side > MAX_SIDE_LIMIT) {
        setError(`Maximum size must be a whole number from 1 to ${MAX_SIDE_LIMIT}, or empty.`)
        return
      }
    }
    setPending(true)
    clearResult()
    try {
      const out = await compressImage(file, format, quality / 100, side)
      const ext = FORMATS.find((f) => f.id === format)!.ext
      setResult({
        url: URL.createObjectURL(out.blob),
        size: out.blob.size,
        width: out.width,
        height: out.height,
        originalWidth: out.originalWidth,
        originalHeight: out.originalHeight,
        name: outputName(file.name, ext),
      })
    } catch (e) {
      setError(e instanceof CompressError ? e.message : 'The image could not be compressed.')
    } finally {
      setPending(false)
    }
  }

  function reset() {
    setFile(null)
    setMaxSide('')
    setQuality(80)
    setFormat('image/jpeg')
    clearResult()
  }

  const saved = result && file ? 1 - result.size / file.size : 0

  return (
    <div className="space-y-5">
      <FilePicker
        id="image-file"
        label={file ? file.name : t('Choose an image')}
        hint={file ? t('{0} · click or drop to replace', formatBytes(file.size)) : t('JPEG, PNG or WebP, up to 50 MB. Click or drop a file here.')}
        accept={ACCEPTED_TYPES.join(',')}
        onFiles={chooseFile}
        describedBy={error ? 'image-error' : undefined}
      />

      <div className="flex flex-wrap items-end gap-4">
        <div>
          <label htmlFor="image-format" className="mb-1.5 block text-sm font-medium text-foreground">
            {t('Format')}
          </label>
          <select
            id="image-format"
            value={format}
            onChange={(e) => {
              setFormat(e.target.value as OutputFormat)
              clearResult()
            }}
            className="h-10 rounded-md border border-border bg-card px-3 text-sm text-foreground outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
          >
            {FORMATS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </select>
        </div>

        <div className="min-w-48 flex-1">
          <label htmlFor="image-quality" className="mb-1.5 block text-sm font-medium text-foreground">
            {t('Quality: {0}%', quality)}
          </label>
          <input
            id="image-quality"
            type="range"
            min={10}
            max={100}
            step={5}
            value={quality}
            onChange={(e) => {
              setQuality(Number(e.target.value))
              clearResult()
            }}
            className="h-10 w-full accent-primary"
          />
        </div>

        <div>
          <label htmlFor="image-max" className="mb-1.5 block text-sm font-medium text-foreground">
            {rich(t('Max size (px) {0}'), <span className="font-normal text-muted-foreground">{t('(optional)')}</span>)}
          </label>
          <input
            id="image-max"
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_SIDE_LIMIT}
            placeholder={t('Keep size')}
            value={maxSide}
            onChange={(e) => {
              setMaxSide(e.target.value)
              clearResult()
            }}
            className="h-10 w-32 rounded-md border border-border bg-card px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
          />
        </div>
      </div>

      {file?.type === 'image/png' && format === 'image/jpeg' && (
        <p className="text-sm text-muted-foreground">
          {t('JPEG has no transparency: transparent areas become white. Choose WebP to keep them.')}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <button type="button" className={btnPrimary} onClick={run} disabled={pending}>
          {pending ? t('Compressing…') : t('Compress image')}
        </button>
        <button type="button" className={btnGhost} onClick={reset}>
          {t('Reset')}
        </button>
      </div>

      <div aria-live="polite">
        {error && (
          <p id="image-error" role="alert" className="text-sm text-destructive">
            {t(error)}
          </p>
        )}
      </div>

      {result && file && (
        <div className="space-y-3" aria-live="polite">
          <div className="rounded-md border border-border bg-muted/40 p-3 text-sm text-foreground">
            <p>
              {rich(t('Original: {0} ({1}×{2}) → Result: {3} ({4}×{5})'), formatBytes(file.size), result.originalWidth, result.originalHeight, <span className="font-semibold">{formatBytes(result.size)}</span>, result.width, result.height)}
            </p>
            <p className="mt-1 font-medium">
              {saved > 0
                ? t('{0}% smaller.', Math.min(99, Math.round(saved * 100)))
                : t('The result is not smaller than the original. Try a lower quality, a smaller max size, or keep the original.')}
            </p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
          <img
            src={result.url}
            alt={t('Preview of the compressed image')}
            className="max-h-80 rounded-md border border-border bg-muted/40 object-contain"
          />
          <div className="flex flex-wrap items-center gap-3">
            <a href={result.url} download={result.name} className={btnPrimary}>
              {t('Download image')}
            </a>
            <span className="break-all text-sm text-muted-foreground">{result.name}</span>
          </div>
        </div>
      )}
    </div>
  )
}
