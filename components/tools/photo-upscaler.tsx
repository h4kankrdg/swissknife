'use client'

import { useT } from '@/components/i18n'
import { useEffect, useRef, useState } from 'react'
import { AiProgressBar } from '@/components/ai-progress'
import { FilePicker } from '@/components/file-picker'
import { btnGhost, btnPrimary, btnSecondary, fieldBase } from '@/lib/ui'
import { formatBytes } from '@/lib/format'
import type { Translate } from '@/lib/i18n'
import { canvasToBlob } from '@/lib/save-image'
import { CPU_FAILED, GPU_FAILED, canLoadEarly, detectDevice, type AiDevice } from '@/lib/ai-client'
import {
  MAX_OUTPUT_PIXELS,
  MODEL,
  SCALES,
  allowedScales,
  hasTransparency,
  processorMinutes,
  type Scale,
  type UpscaleRequest,
  type UpscaleResponse,
} from '@/lib/photo-upscaler'

const MAX_FILE_BYTES = 50 * 1024 * 1024
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const ACCEPTED_EXTENSIONS = /\.(jpe?g|png|webp)$/i
const MAX_MEGAPIXELS = MAX_OUTPUT_PIXELS / 1_000_000

const DOWNLOAD_FAILED =
  'The AI model could not be downloaded. Check your connection and try again.'

type Format = 'png' | 'jpeg'

type Progress =
  | { step: 'starting' }
  | { step: 'download'; loaded: number; total: number }
  | { step: 'working'; done: number; total: number }
  | { step: 'saving' }

interface Photo {
  canvas: HTMLCanvasElement
  width: number
  height: number
  transparent: boolean
}

class UpscaleError extends Error {}

function makeCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new UpscaleError('Your browser could not make a picture this large. Try 2x or a smaller photo.')
  ctx.imageSmoothingQuality = 'high'
  return { canvas, ctx }
}

function megapixels(width: number, height: number) {
  return `${((width * height) / 1_000_000).toFixed(1)} megapixels`
}

/** Open the photo the right way up, if it is small enough to upscale. */
async function openPhoto(file: File): Promise<Photo> {
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    throw new UpscaleError(
      'This photo could not be read. It may be damaged or in a format your browser does not support.',
    )
  }
  try {
    const { width, height } = bitmap
    if (allowedScales(width, height).length === 0) {
      throw new UpscaleError(
        `This photo is ${width}×${height} (${megapixels(width, height)}). Results can be at most ${MAX_MEGAPIXELS.toFixed(1)} megapixels, so photos can be up to about 4 megapixels for 2x and 1 megapixel for 4x. Larger photos usually don't need upscaling.`,
      )
    }
    const { canvas, ctx } = makeCanvas(width, height)
    ctx.drawImage(bitmap, 0, 0)
    const transparent = hasTransparency(ctx.getImageData(0, 0, width, height).data)
    return { canvas, width, height, transparent }
  } finally {
    bitmap.close()
  }
}

/** What to expect without a graphics card, where the model is slow. */
function processorNote(photo: Photo | null, t: Translate): string {
  if (!photo) {
    return t('The model runs on your processor, which is slow. The largest photos can take 15 minutes or more, especially on phones.')
  }
  const minutes = processorMinutes(photo.width, photo.height)
  const time = minutes < 1 ? t('up to a minute') : t('about {0} minutes', Math.ceil(minutes))
  return t(
    'The model runs on your processor, which is slow. This photo could take {0} on a laptop, and longer on a phone.',
    time,
  )
}

export function PhotoUpscaler() {
  const t = useT()
  const [file, setFile] = useState<File | null>(null)
  const [photo, setPhoto] = useState<Photo | null>(null)
  const [scale, setScale] = useState<Scale>(2)
  const [format, setFormat] = useState<Format>('png')
  const [device, setDevice] = useState<AiDevice | null>(null)
  const [modelReady, setModelReady] = useState(false)
  /** The model download that starts when a photo is chosen. */
  const [early, setEarly] = useState<{ loaded: number; total: number } | null>(null)
  const [progress, setProgress] = useState<Progress | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [output, setOutput] = useState<{ canvas: HTMLCanvasElement; scale: Scale } | null>(null)
  const [result, setResult] = useState<{ url: string; size: number; format: Format } | null>(null)
  const [fullSize, setFullSize] = useState(false)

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

  const saveAs: Format = photo?.transparent ? 'png' : format

  // Make the file again when the result or format changes.
  useEffect(() => {
    if (!output) return
    let active = true
    let url: string | null = null
    setProgress({ step: 'saving' })
    canvasToBlob(output.canvas, `image/${saveAs}`, 0.92)
      .catch(() => null)
      .then((blob) => {
        if (!active) return
        setProgress(null)
        if (!blob) {
          setOutput(null)
          setError('The result could not be saved. Try 2x or a smaller photo.')
          return
        }
        url = URL.createObjectURL(blob)
        setResult({ url, size: blob.size, format: saveAs })
      })
    return () => {
      active = false
      if (url) URL.revokeObjectURL(url)
      setResult(null)
      setProgress((p) => (p?.step === 'saving' ? null : p))
    }
  }, [output, saveAs])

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
    worker.current ??= new Worker(new URL('../../workers/photo-upscaler.ts', import.meta.url), {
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
    w.onmessage = (event: MessageEvent<UpscaleResponse>) => {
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
    w.postMessage({ pixels: null, width: 0, height: 0, scale: 2, device } satisfies UpscaleRequest)
  }

  function clearResult() {
    setOutput(null)
    setError(null)
    setFullSize(false)
  }

  async function chooseFile(files: File[]) {
    const f = files[0]
    if (progress) stopWorker()
    clearResult()
    setFile(null)
    setPhoto(null)
    if (!ACCEPTED_TYPES.includes(f.type) && !ACCEPTED_EXTENSIONS.test(f.name)) {
      setError('Choose a JPEG, PNG or WebP photo.')
      return
    }
    if (f.size > MAX_FILE_BYTES) {
      setError(`This file is ${formatBytes(f.size)}. The limit is ${formatBytes(MAX_FILE_BYTES)}.`)
      return
    }
    const current = ++run.current
    try {
      const opened = await openPhoto(f)
      if (run.current !== current) return
      setFile(f)
      setPhoto(opened)
      const scales = allowedScales(opened.width, opened.height)
      if (!scales.includes(scale)) setScale(scales[0])
      loadEarly()
    } catch (e) {
      if (run.current !== current) return
      setError(e instanceof UpscaleError ? e.message : 'This photo could not be opened.')
    }
  }

  function askWorker(
    request: UpscaleRequest & { pixels: Uint8ClampedArray },
    current: number,
    onPiece: (message: Extract<UpscaleResponse, { type: 'piece' }>) => void,
  ): Promise<Extract<UpscaleResponse, { type: 'done' | 'error' }>> {
    // If the model is already on its way, this waits for that download.
    const w = getWorker()
    setEarly(null)
    return new Promise((resolve) => {
      // This only happens if the worker's own files can't be loaded.
      w.onerror = () => resolve({ type: 'error', reason: 'download' })
      w.onmessage = (event: MessageEvent<UpscaleResponse>) => {
        const message = event.data
        if (message.type === 'done' || message.type === 'error') {
          resolve(message)
        } else if (run.current !== current) {
          return
        } else if (message.type === 'working') {
          setModelReady(true)
          setProgress({ step: 'working', done: 0, total: message.total })
        } else if (message.type === 'piece') {
          onPiece(message)
          setProgress({ step: 'working', done: message.done, total: message.total })
        } else if (message.type === 'download') {
          setProgress({ step: 'download', loaded: message.loaded, total: message.total })
        }
      }
      w.postMessage(request, [request.pixels.buffer as ArrayBuffer])
    })
  }

  async function upscale() {
    if (!photo) {
      setError('Choose a photo first.')
      return
    }
    if (!device) return
    clearResult()
    setProgress({ step: 'starting' })
    const current = ++run.current
    try {
      const { width, height } = photo
      const result = makeCanvas(width * scale, height * scale)
      const pixels = photo.canvas.getContext('2d')!.getImageData(0, 0, width, height).data
      const answer = await askWorker({ pixels, width, height, scale, device }, current, ({ piece }) => {
        const image = new ImageData(piece.pixels as Uint8ClampedArray<ArrayBuffer>, piece.width, piece.height)
        result.ctx.putImageData(image, piece.x, piece.y)
      })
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
      if (photo.transparent) {
        // The model only sees colors, so the see-through parts are enlarged separately.
        result.ctx.globalCompositeOperation = 'destination-in'
        result.ctx.drawImage(photo.canvas, 0, 0, width * scale, height * scale)
      }
      setOutput({ canvas: result.canvas, scale })
    } catch (e) {
      if (run.current !== current) return
      setProgress(null)
      setError(e instanceof UpscaleError ? e.message : 'The photo could not be upscaled.')
    }
  }

  function reset() {
    if (early) stopWorker()
    run.current++
    setFile(null)
    setPhoto(null)
    clearResult()
  }

  const size = device ? formatBytes(MODEL.bytes[device]) : null
  const scales = photo ? allowedScales(photo.width, photo.height) : SCALES
  const busy = progress !== null && progress.step !== 'saving'

  return (
    <div className="space-y-5">
      <FilePicker
        id="upscale-file"
        label={file ? file.name : t('Choose a photo')}
        hint={
          file && photo
            ? t('{0} · click or drop to replace', `${photo.width}×${photo.height} · ${formatBytes(file.size)}`)
            : t('JPEG, PNG or WebP, up to 50 MB. Click or drop a file here.')
        }
        accept={ACCEPTED_TYPES.join(',')}
        onFiles={chooseFile}
        describedBy={error ? 'upscale-error' : 'upscale-download'}
      />

      <div className="flex flex-wrap items-end gap-4">
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium text-foreground">{t('Make it')}</legend>
          <div className="flex flex-wrap gap-2">
            {SCALES.map((s) => (
              <label
                key={s}
                className={`${btnSecondary} cursor-pointer has-checked:border-primary has-checked:bg-muted has-disabled:cursor-not-allowed has-disabled:opacity-50 has-focus-visible:outline-2 has-focus-visible:outline-ring`}
              >
                <input
                  type="radio"
                  name="upscale-scale"
                  value={s}
                  checked={scale === s}
                  disabled={busy || !scales.includes(s)}
                  onChange={() => {
                    setScale(s)
                    clearResult()
                  }}
                  className="sr-only"
                />
                {t('{0} times larger', s)}
                {photo && scales.includes(s) && (
                  <span className="text-muted-foreground">
                    {photo.width * s}×{photo.height * s}
                  </span>
                )}
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor="upscale-format" className="mb-1.5 block text-sm font-medium text-foreground">
            {t('Save as')}
          </label>
          <select
            id="upscale-format"
            value={saveAs}
            disabled={photo?.transparent}
            onChange={(e) => setFormat(e.target.value as Format)}
            className={`${fieldBase} h-10`}
          >
            <option value="png">{t('PNG (exact, larger file)')}</option>
            <option value="jpeg">{t('JPEG (smaller file)')}</option>
          </select>
        </div>
      </div>
      {scale === 4 && (
        <p className="text-sm text-muted-foreground">
          {t('4 times larger can change eyes, small faces and text. 2 times larger usually looks more natural.')}
        </p>
      )}
      {photo && !scales.includes(4) && (
        <p className="text-sm text-muted-foreground">
          {t('4 times larger is only for photos up to about 1 megapixel, because results can be at most {0} megapixels.', MAX_MEGAPIXELS.toFixed(1))}
        </p>
      )}
      {photo?.transparent && (
        <p className="text-sm text-muted-foreground">
          {t('This photo has see-through parts, so it is saved as a PNG to keep them.')}
        </p>
      )}

      <p id="upscale-download" className="text-sm text-muted-foreground">
        {size === null
          ? t('Checking what your device can use…')
          : modelReady
            ? `${t('The AI model is loaded, so your next photo needs no download.')}${
                device === 'wasm' ? ` ${processorNote(photo, t)}` : ''
              }`
            : t('The first time, your browser downloads an AI model ({0}) and its engine (about 6 MB) from this site. This can start as soon as you choose a photo. It normally keeps them for next time. {1}', size, device === 'webgpu'
                  ? t('The model runs on your graphics card.')
                  : processorNote(photo, t))}
      </p>

      <div className="flex flex-wrap gap-2">
        <button type="button" className={btnPrimary} onClick={upscale} disabled={!device || busy}>
          {busy ? t('Upscaling…') : t('Upscale photo')}
        </button>
        {busy ? (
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
        // Each step has its own key, so one step's speed never sets another's time left.
        <AiProgressBar
          key="download"
          label={t('Getting the AI model')}
          loaded={progress.loaded}
          total={progress.total}
          showBytes
        />
      ) : progress?.step === 'working' && progress.done === 0 ? (
        <AiProgressBar
          key="first"
          label={
            device === 'wasm'
              ? t('Upscaling. The first part can take 20 seconds or more')
              : t('Upscaling')
          }
        />
      ) : progress?.step === 'working' ? (
        <AiProgressBar
          key="working"
          label={t('Upscaling')}
          loaded={progress.done}
          total={progress.total}
          showTimeLeft
        />
      ) : progress ? (
        <AiProgressBar
          key={progress.step}
          label={progress.step === 'saving' ? t('Saving the result') : t('Starting the AI model')}
        />
      ) : early ? (
        <AiProgressBar
          key="early"
          label={
            early.loaded < early.total
              ? t('Getting the AI model. You can press the button now')
              : t('Starting the AI model. You can press the button now')
          }
          loaded={early.loaded}
          total={early.total}
          showBytes
        />
      ) : null}

      <div aria-live="polite">
        {error && (
          <p id="upscale-error" role="alert" className="text-sm text-destructive">
            {t(error)}
          </p>
        )}
      </div>

      {output && file && result && (
        <div className="space-y-3">
          <div
            className={
              fullSize
                ? 'max-h-[32rem] overflow-auto rounded-md border border-border'
                : 'max-w-full'
            }
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
            <img
              src={result.url}
              alt={t('Your upscaled photo')}
              className={
                fullSize
                  ? 'max-w-none'
                  : 'max-h-96 max-w-full rounded-md border border-border object-contain'
              }
              // The checkerboard shows which parts are see-through.
              style={
                photo?.transparent
                  ? {
                      background:
                        'repeating-conic-gradient(#d4d4d4 0% 25%, #ffffff 0% 50%) 0 0 / 20px 20px',
                    }
                  : undefined
              }
            />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={result.url}
              download={`${file.name.replace(/\.[^.]+$/, '') || 'photo'}-${output.scale}x.${result.format === 'jpeg' ? 'jpg' : 'png'}`}
              className={btnPrimary}
            >
              {t('Download {0}', result.format === 'jpeg' ? t('JPEG') : t('PNG'))}
            </a>
            <button type="button" className={btnSecondary} onClick={() => setFullSize((v) => !v)}>
              {fullSize ? t('Fit to screen') : t('View actual size')}
            </button>
            <span className="text-sm text-muted-foreground">
              {output.canvas.width}×{output.canvas.height} · {formatBytes(result.size)}
            </span>
          </div>
        </div>
      )}

      <p className="text-sm text-muted-foreground">
        {t("The AI adds detail that was not in the photo. Faces, small text and fine patterns can come out changed or wrong, especially in very small photos. Don't rely on the result as evidence, or to read text, numbers or faces that are unclear in the original.")}
      </p>
    </div>
  )
}
