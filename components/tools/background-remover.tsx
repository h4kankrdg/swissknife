'use client'

import { useT } from '@/components/i18n'
import { useEffect, useRef, useState } from 'react'
import { AiProgressBar } from '@/components/ai-progress'
import { FilePicker } from '@/components/file-picker'
import { btnGhost, btnPrimary, fieldBase } from '@/lib/ui'
import { formatBytes } from '@/lib/format'
import {
  CPU_FAILED,
  DOWNLOAD_FAILED,
  GPU_FAILED,
  canLoadEarly,
  detectDevice,
  type AiDevice,
} from '@/lib/ai-client'
import {
  MASK_SIZE,
  MODEL,
  isMaskEmpty,
  type RemoveRequest,
  type RemoveResponse,
} from '@/lib/background-remover'

const MAX_FILE_BYTES = 50 * 1024 * 1024
// Larger photos are scaled down so phones don't run out of memory.
const MAX_PIXELS = 24_000_000
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const ACCEPTED_EXTENSIONS = /\.(jpe?g|png|webp)$/i

type Background = 'transparent' | 'white' | 'black' | 'custom'

type Progress =
  | { step: 'starting' }
  | { step: 'download'; loaded: number; total: number }
  | { step: 'working' }

class RemoveError extends Error {}

function makeCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new RemoveError('Your browser could not prepare the photo.')
  ctx.imageSmoothingQuality = 'high'
  return { canvas, ctx }
}

/** Open the photo the right way up, scaled down if it is very large. */
async function openPhoto(file: File) {
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new RemoveError(
      'This photo could not be read. It may be damaged or in a format your browser does not support.',
    )
  }
  try {
    const scale = Math.min(1, Math.sqrt(MAX_PIXELS / (bitmap.width * bitmap.height)))
    const width = Math.max(1, Math.floor(bitmap.width * scale))
    const height = Math.max(1, Math.floor(bitmap.height * scale))
    const { canvas, ctx } = makeCanvas(width, height)
    ctx.drawImage(bitmap, 0, 0, width, height)
    return { canvas, scaledDown: scale < 1 }
  } finally {
    bitmap.close()
  }
}

/** The square version of the photo that the model looks at. */
function modelPixels(photo: HTMLCanvasElement): Uint8ClampedArray {
  const { ctx } = makeCanvas(MASK_SIZE, MASK_SIZE)
  ctx.fillStyle = '#ffffff' // areas that are already transparent
  ctx.fillRect(0, 0, MASK_SIZE, MASK_SIZE)
  ctx.drawImage(photo, 0, 0, MASK_SIZE, MASK_SIZE)
  return ctx.getImageData(0, 0, MASK_SIZE, MASK_SIZE).data
}

/** Keep only the parts of the photo that the mask marks as the subject. */
function cutOut(photo: HTMLCanvasElement, mask: Uint8ClampedArray): HTMLCanvasElement {
  const maskCanvas = makeCanvas(MASK_SIZE, MASK_SIZE)
  const image = maskCanvas.ctx.createImageData(MASK_SIZE, MASK_SIZE)
  for (let i = 0; i < mask.length; i++) image.data[i * 4 + 3] = mask[i]
  maskCanvas.ctx.putImageData(image, 0, 0)

  const { canvas, ctx } = makeCanvas(photo.width, photo.height)
  ctx.drawImage(photo, 0, 0)
  ctx.globalCompositeOperation = 'destination-in'
  ctx.drawImage(maskCanvas.canvas, 0, 0, photo.width, photo.height)
  return canvas
}

async function toPng(cutout: HTMLCanvasElement, color: string | null): Promise<Blob | null> {
  let canvas = cutout
  if (color) {
    const filled = makeCanvas(cutout.width, cutout.height)
    filled.ctx.fillStyle = color
    filled.ctx.fillRect(0, 0, cutout.width, cutout.height)
    filled.ctx.drawImage(cutout, 0, 0)
    canvas = filled.canvas
  }
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
}

export function BackgroundRemover() {
  const t = useT()
  const [file, setFile] = useState<File | null>(null)
  const [device, setDevice] = useState<AiDevice | null>(null)
  const [modelReady, setModelReady] = useState(false)
  /** The model download that starts when a photo is chosen. */
  const [early, setEarly] = useState<{ loaded: number; total: number } | null>(null)
  const [progress, setProgress] = useState<Progress | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [cutout, setCutout] = useState<{ canvas: HTMLCanvasElement; scaledDown: boolean } | null>(null)
  const [background, setBackground] = useState<Background>('transparent')
  const [customColor, setCustomColor] = useState('#d52b1e')
  const [result, setResult] = useState<{ url: string; size: number } | null>(null)

  const worker = useRef<Worker | null>(null)
  const run = useRef(0)

  useEffect(() => {
    let active = true
    detectDevice().then((d) => active && setDevice(d))
    return () => {
      active = false
      run.current++
      worker.current?.terminate()
      worker.current = null
    }
  }, [])

  const color =
    background === 'transparent'
      ? null
      : background === 'custom'
        ? customColor
        : background === 'white'
          ? '#ffffff'
          : '#000000'

  // Make the PNG again when the photo or background changes.
  useEffect(() => {
    if (!cutout) return
    let active = true
    let url: string | null = null
    // Waiting a moment avoids a new PNG for every step of the color picker.
    const timer = setTimeout(async () => {
      const blob = await toPng(cutout.canvas, color).catch(() => null)
      if (!active) return
      if (!blob) {
        setCutout(null)
        setError('The result could not be saved as a PNG. Try a smaller photo.')
        return
      }
      url = URL.createObjectURL(blob)
      setResult({ url, size: blob.size })
    }, 100)
    return () => {
      active = false
      clearTimeout(timer)
      if (url) URL.revokeObjectURL(url)
      setResult(null)
    }
  }, [cutout, color])

  // After an engine error a worker repeats that error, so it is always replaced.
  function stopWorker() {
    run.current++
    worker.current?.terminate()
    worker.current = null
    setModelReady(false)
    setEarly(null)
    setProgress(null)
  }

  function getWorker(): Worker {
    worker.current ??= new Worker(new URL('../../workers/background-remover.ts', import.meta.url), {
      type: 'module',
    })
    return worker.current
  }

  /** Start getting the model while the visitor is still deciding. */
  function loadEarly() {
    if (!device || worker.current || !canLoadEarly()) return
    const w = getWorker()
    // If this fails, the button starts again with a new worker and shows any error.
    const giveUp = () => {
      if (worker.current !== w) return
      w.terminate()
      worker.current = null
      setEarly(null)
    }
    w.onerror = giveUp
    w.onmessage = (event: MessageEvent<RemoveResponse>) => {
      if (worker.current !== w) return
      const message = event.data
      if (message.type === 'download') {
        setEarly({ loaded: message.loaded, total: message.total })
      } else if (message.type === 'ready') {
        setModelReady(true)
        setEarly(null)
      } else if (message.type === 'error') {
        giveUp()
      }
    }
    w.postMessage({ pixels: null, device } satisfies RemoveRequest)
  }

  function clearResult() {
    setCutout(null)
    setError(null)
  }

  function chooseFile(files: File[]) {
    const f = files[0]
    if (progress) stopWorker()
    clearResult()
    if (!ACCEPTED_TYPES.includes(f.type) && !ACCEPTED_EXTENSIONS.test(f.name)) {
      setFile(null)
      setError('Choose a JPEG, PNG or WebP photo.')
      return
    }
    if (f.size > MAX_FILE_BYTES) {
      setFile(null)
      setError(`This file is ${formatBytes(f.size)}. The limit is ${formatBytes(MAX_FILE_BYTES)}.`)
      return
    }
    setFile(f)
    loadEarly()
  }

  function askWorker(
    request: RemoveRequest & { pixels: Uint8ClampedArray },
    current: number,
  ): Promise<Extract<RemoveResponse, { type: 'done' | 'error' }>> {
    // If the model is already on its way, this waits for that download.
    const w = getWorker()
    setEarly(null)
    return new Promise((resolve) => {
      // This only happens if the worker's own files can't be loaded.
      w.onerror = () => resolve({ type: 'error', reason: 'download' })
      w.onmessage = (event: MessageEvent<RemoveResponse>) => {
        const message = event.data
        if (message.type === 'done' || message.type === 'error') {
          resolve(message)
        } else if (run.current !== current) {
          return
        } else if (message.type === 'working') {
          setModelReady(true)
          setProgress({ step: 'working' })
        } else if (message.type === 'download') {
          setProgress({ step: 'download', loaded: message.loaded, total: message.total })
        }
      }
      w.postMessage(request, [request.pixels.buffer as ArrayBuffer])
    })
  }

  async function removeBackground() {
    if (!file) {
      setError('Choose a photo first.')
      return
    }
    if (!device) return
    clearResult()
    setProgress({ step: 'starting' })
    const current = ++run.current
    try {
      const photo = await openPhoto(file)
      if (run.current !== current) return
      const answer = await askWorker({ pixels: modelPixels(photo.canvas), device }, current)
      if (run.current !== current) return
      if (answer.type === 'error') {
        stopWorker()
        if (answer.reason === 'download') {
          setError(DOWNLOAD_FAILED)
        } else if (device === 'webgpu') {
          setDevice('wasm')
          setError(GPU_FAILED)
        } else {
          setError(CPU_FAILED)
        }
        return
      }
      setProgress(null)
      if (isMaskEmpty(answer.mask)) {
        setError('No clear subject was found. Try a photo where the subject stands out more.')
        return
      }
      setCutout({ canvas: cutOut(photo.canvas, answer.mask), scaledDown: photo.scaledDown })
    } catch (e) {
      if (run.current !== current) return
      setProgress(null)
      setError(e instanceof RemoveError ? e.message : 'The background could not be removed.')
    }
  }

  function reset() {
    if (early) stopWorker()
    setFile(null)
    setBackground('transparent')
    clearResult()
  }

  const size = device ? MODEL.downloads[device].megabytes : null

  return (
    <div className="space-y-5">
      <FilePicker
        id="background-file"
        label={file ? file.name : t('Choose a photo')}
        hint={
          file
            ? t('{0} · click or drop to replace', formatBytes(file.size))
            : t('JPEG, PNG or WebP, up to 50 MB. Click or drop a file here.')
        }
        accept={ACCEPTED_TYPES.join(',')}
        onFiles={chooseFile}
        describedBy={error ? 'background-error' : 'background-download'}
      />

      <p id="background-download" className="text-sm text-muted-foreground">
        {size === null
          ? t('Checking what your device can use…')
          : modelReady
            ? t('The AI model is loaded, so your next photo needs no download.')
            : t('The first time, your browser downloads an AI model ({0} MB) from Hugging Face and its engine (about 6 MB) from this site. This can start as soon as you choose a photo. It normally keeps them for next time. {1}', size, device === 'webgpu'
                  ? t('The model runs on your graphics card, usually in a few seconds.')
                  : t('The model runs on your processor, which can take 20 seconds or more per photo.'))}
      </p>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={btnPrimary}
          onClick={removeBackground}
          disabled={!device || progress !== null}
        >
          {progress ? t('Removing…') : t('Remove background')}
        </button>
        {progress ? (
          <button type="button" className={btnGhost} onClick={stopWorker}>
            {t('Cancel')}
          </button>
        ) : (
          <button type="button" className={btnGhost} onClick={reset}>
            {t('Reset')}
          </button>
        )}
      </div>

      {progress?.step === 'download' && progress.loaded < progress.total ? (
        <AiProgressBar
          label={t('Getting the AI model')}
          loaded={progress.loaded}
          total={progress.total}
          showBytes
        />
      ) : progress ? (
        <AiProgressBar
          label={progress.step === 'working' ? t('Removing the background') : t('Starting the AI model')}
        />
      ) : early ? (
        <AiProgressBar
          label={t('Getting the AI model. You can press the button now')}
          loaded={early.loaded}
          total={early.total}
          showBytes
        />
      ) : null}

      <div aria-live="polite">
        {error && (
          <p id="background-error" role="alert" className="text-sm text-destructive">
            {t(error)}
          </p>
        )}
      </div>

      {cutout && file && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label
                htmlFor="background-fill"
                className="mb-1.5 block text-sm font-medium text-foreground"
              >
                {t('New background')}
              </label>
              <select
                id="background-fill"
                value={background}
                onChange={(e) => setBackground(e.target.value as Background)}
                className={`${fieldBase} h-10`}
              >
                <option value="transparent">{t('Transparent')}</option>
                <option value="white">{t('White')}</option>
                <option value="black">{t('Black')}</option>
                <option value="custom">{t('Choose a color')}</option>
              </select>
            </div>
            {background === 'custom' && (
              <div>
                <label
                  htmlFor="background-color"
                  className="mb-1.5 block text-sm font-medium text-foreground"
                >
                  {t('Color')}
                </label>
                <input
                  id="background-color"
                  type="color"
                  value={customColor}
                  onChange={(e) => setCustomColor(e.target.value)}
                  className="h-10 w-16 rounded-md border border-border bg-card p-1"
                />
              </div>
            )}
          </div>

          <div aria-live="polite">
            {result ? (
              <div className="space-y-3">
                {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
                <img
                  src={result.url}
                  alt={t('Your photo with the background removed')}
                  className="max-h-96 max-w-full rounded-md border border-border object-contain"
                  // The checkerboard shows which parts are transparent.
                  style={{
                    background:
                      'repeating-conic-gradient(#d4d4d4 0% 25%, #ffffff 0% 50%) 0 0 / 20px 20px',
                  }}
                />
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={result.url}
                    download={`${file.name.replace(/\.[^.]+$/, '') || 'photo'}-no-background.png`}
                    className={btnPrimary}
                  >
                    {t('Download PNG')}
                  </a>
                  <span className="text-sm text-muted-foreground">
                    {cutout.canvas.width}×{cutout.canvas.height} · {formatBytes(result.size)}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">{t('Preparing the PNG…')}</p>
            )}
          </div>

          {cutout.scaledDown && (
            <p className="text-sm text-muted-foreground">
              {t('This photo was very large, so the result was scaled down to about 24 megapixels.')}
            </p>
          )}
        </div>
      )}

      <p className="text-sm text-muted-foreground">
        {t('Works best with people. Pets and simple objects often work too, but patterned or shiny products, glass and busy scenes may have missing or see-through parts. Check the result before using it.')}
      </p>
    </div>
  )
}
