'use client'

import { useT } from '@/components/i18n'
import { useMemo, useState } from 'react'
import { btnPrimary, btnSecondary, btnGhost } from '@/lib/ui'
import { createQr, qrToSvg, QrTooLongError, QUIET_ZONE, type ErrorCorrection } from '@/lib/qr'

const LEVELS: { id: ErrorCorrection; label: string; maxBytes: number }[] = [
  { id: 'L', label: 'Low (7%)', maxBytes: 2953 },
  { id: 'M', label: 'Medium (15%)', maxBytes: 2331 },
  { id: 'Q', label: 'Quartile (25%)', maxBytes: 1663 },
  { id: 'H', label: 'High (30%)', maxBytes: 1273 },
]

const PNG_SIZES = [256, 512, 1024, 2048]

interface Result {
  svg: string
  svgUrl: string
  modules: number
  dark: boolean[][]
}

function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function QrGenerator() {
  const t = useT()
  const [input, setInput] = useState('')
  const [level, setLevel] = useState<ErrorCorrection>('M')
  const [pngSize, setPngSize] = useState(512)
  const [result, setResult] = useState<Result | null>(null)
  const [error, setError] = useState<string | null>(null)

  const bytes = useMemo(() => new TextEncoder().encode(input).length, [input])
  const maxBytes = LEVELS.find((l) => l.id === level)!.maxBytes

  function clearResult() {
    setResult(null)
    setError(null)
  }

  function generate() {
    if (!input) {
      setError('Enter text or a link first.')
      setResult(null)
      return
    }
    try {
      const matrix = createQr(input, level)
      const svg = qrToSvg(matrix)
      setResult({
        svg,
        svgUrl: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
        modules: matrix.size,
        dark: matrix.dark,
      })
      setError(null)
    } catch (e) {
      setResult(null)
      setError(
        e instanceof QrTooLongError
          ? `This is ${bytes} bytes; a QR code at this error correction level holds at most ${maxBytes}. Shorten the text or choose a lower level.`
          : 'Could not create a QR code from this text.',
      )
    }
  }

  function downloadSvg() {
    if (result) downloadBlob(new Blob([result.svg], { type: 'image/svg+xml' }), 'qr-code.svg')
  }

  function downloadPng() {
    if (!result) return
    const total = result.modules + QUIET_ZONE * 2
    // Whole pixels per module keep the edges sharp; the image is as close
    // to the chosen size as that allows.
    const scale = Math.max(1, Math.round(pngSize / total))
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = total * scale
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      setError('Your browser could not create a PNG. Download the SVG instead.')
      return
    }
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = '#000000'
    result.dark.forEach((row, r) =>
      row.forEach((isDark, c) => {
        if (isDark) ctx.fillRect((c + QUIET_ZONE) * scale, (r + QUIET_ZONE) * scale, scale, scale)
      }),
    )
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, 'qr-code.png')
      else setError('Your browser could not create a PNG. Download the SVG instead.')
    }, 'image/png')
  }

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="qr-input" className="mb-1.5 block text-sm font-medium text-foreground">
          {t('Text or link')}
        </label>
        <textarea
          id="qr-input"
          value={input}
          onChange={(e) => {
            setInput(e.target.value)
            clearResult()
          }}
          rows={4}
          placeholder={t('https://example.com')}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'qr-error qr-count' : 'qr-count'}
          className="w-full rounded-md border border-border bg-card p-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
        />
        <p
          id="qr-count"
          className={`mt-1 text-xs ${bytes > maxBytes ? 'text-destructive' : 'text-muted-foreground'}`}
        >
          {t('{0} of {1} bytes', bytes, maxBytes)}
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="qr-level" className="mb-1.5 block text-sm font-medium text-foreground">
            {t('Error correction')}
          </label>
          <select
            id="qr-level"
            value={level}
            onChange={(e) => {
              setLevel(e.target.value as ErrorCorrection)
              clearResult()
            }}
            className="h-10 rounded-md border border-border bg-card px-3 text-sm text-foreground outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
          >
            {LEVELS.map((l) => (
              <option key={l.id} value={l.id}>
                {t(l.label)}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className={btnPrimary} onClick={generate}>
          {t('Generate QR code')}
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
      <p className="text-xs text-muted-foreground">
        {t('Higher error correction keeps the code readable if it is damaged or partly covered, but makes it denser.')}
      </p>

      <div aria-live="polite">
        {error && (
          <p id="qr-error" role="alert" className="text-sm text-destructive">
            {t(error)}
          </p>
        )}
      </div>

      {result && (
        <div className="space-y-4" aria-live="polite">
          {/* eslint-disable-next-line @next/next/no-img-element -- generated SVG data URL */}
          <img
            src={result.svgUrl}
            alt={t('QR code for: {0}', input.length > 80 ? `${input.slice(0, 80)}…` : input)}
            width={256}
            height={256}
            className="rounded-md border border-border"
          />
          <p className="text-sm text-muted-foreground">
            {t('{0}×{1} modules. Test it with your phone camera before printing.', result.modules, result.modules)}
          </p>
          <div className="flex flex-wrap items-end gap-3">
            <button type="button" className={btnPrimary} onClick={downloadSvg}>
              {t('Download SVG')}
            </button>
            <div className="flex items-end gap-2">
              <div>
                <label htmlFor="qr-png-size" className="mb-1.5 block text-sm font-medium text-foreground">
                  {t('PNG size')}
                </label>
                <select
                  id="qr-png-size"
                  value={pngSize}
                  onChange={(e) => setPngSize(Number(e.target.value))}
                  className="h-10 rounded-md border border-border bg-card px-3 text-sm text-foreground outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
                >
                  {PNG_SIZES.map((s) => (
                    <option key={s} value={s}>
                      {t('about {0}px', s)}
                    </option>
                  ))}
                </select>
              </div>
              <button type="button" className={btnSecondary} onClick={downloadPng}>
                {t('Download PNG')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
