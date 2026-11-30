'use client'

import { useT } from '@/components/i18n'
import { useEffect, useRef, useState } from 'react'
import { AiProgressBar } from '@/components/ai-progress'
import { CopyButton } from '@/components/copy-button'
import { FilePicker } from '@/components/file-picker'
import { btnGhost, btnPrimary, btnSecondary, fieldBase } from '@/lib/ui'
import { formatBytes } from '@/lib/format'
import { formatTime } from '@/lib/wav'
import {
  CPU_FAILED,
  DOWNLOAD_FAILED,
  GPU_FAILED,
  canLoadEarly,
  detectDevice,
  type AiDevice,
} from '@/lib/ai-client'
import {
  LANGUAGES,
  SAMPLE_RATE,
  guessLanguage,
  toMono,
  toPlainText,
  toSrt,
  toVtt,
  type Segment,
} from '@/lib/transcriber'
import {
  MODELS,
  type ModelId,
  type TranscribeRequest,
  type TranscribeResponse,
} from '@/lib/transcriber-models'

// Decoding a recording uses a lot of memory, so longer ones could crash the page.
const MAX_BYTES = 200 * 1024 * 1024
const MAX_SECONDS = 30 * 60
// Some recordings do not say how long they are, so they get a smaller limit.
const MAX_BYTES_UNKNOWN_LENGTH = 25 * 1024 * 1024

const MODEL_NAMES: Record<ModelId, string> = {
  accurate: 'Accurate',
  fast: 'Fast, with more mistakes',
}

type Progress =
  | { step: 'reading' }
  | { step: 'starting' }
  | { step: 'download'; loaded: number; total: number }
  | { step: 'working'; seconds: number; total: number }

interface Result {
  segments: Segment[]
  language: string
  /** Seconds transcribed and in total, if it stopped before the end. */
  stopped: { seconds: number; total: number } | null
}

class TranscribeError extends Error {}

const wholeSeconds = (seconds: number) => formatTime(Math.floor(seconds))

/** How long a file says it is; Infinity if it does not say. */
function readLength(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const player = document.createElement('audio')
    const finish = () => {
      clearTimeout(timer)
      player.onloadedmetadata = null
      player.onerror = null
      player.removeAttribute('src')
      URL.revokeObjectURL(url)
    }
    const fail = () => {
      finish()
      reject(
        new TranscribeError(
          'This file could not be opened. It may have no sound, be damaged, or use a format your browser does not support.',
        ),
      )
    }
    const timer = setTimeout(fail, 20_000)
    player.preload = 'metadata'
    player.onloadedmetadata = () => {
      const seconds = player.duration
      finish()
      resolve(seconds)
    }
    player.onerror = fail
    player.src = url
  })
}

function checkLength(seconds: number) {
  if (Number.isFinite(seconds) && seconds > MAX_SECONDS) {
    throw new TranscribeError(
      `This file is ${wholeSeconds(seconds)} long. The limit is ${MAX_SECONDS / 60} minutes.`,
    )
  }
}

/** The file's sound, in the form the model listens to. */
async function readSound(file: File): Promise<Float32Array<ArrayBuffer>> {
  const length = await readLength(file)
  checkLength(length)
  if (!Number.isFinite(length) && file.size > MAX_BYTES_UNKNOWN_LENGTH) {
    throw new TranscribeError(
      `This file does not say how long it is. Files like this can be up to ${formatBytes(MAX_BYTES_UNKNOWN_LENGTH)}.`,
    )
  }
  let sound: AudioBuffer
  try {
    const context = new OfflineAudioContext(1, 1, SAMPLE_RATE)
    sound = await context.decodeAudioData(await file.arrayBuffer())
  } catch {
    throw new TranscribeError(
      'No sound could be read from this file. It may have no sound, be damaged, or use a format your browser does not support.',
    )
  }
  checkLength(sound.duration)
  return toMono(Array.from({ length: sound.numberOfChannels }, (_, i) => sound.getChannelData(i)))
}

export function Transcriber() {
  const t = useT()
  const [file, setFile] = useState<File | null>(null)
  const [language, setLanguage] = useState('en')
  const [model, setModel] = useState<ModelId>('accurate')
  const [device, setDevice] = useState<AiDevice | null>(null)
  /** The model and device loaded in the worker. */
  const [ready, setReady] = useState<string | null>(null)
  /** The model download that starts when a file is chosen. */
  const [early, setEarly] = useState<{ loaded: number; total: number } | null>(null)
  const [progress, setProgress] = useState<Progress | null>(null)
  const [result, setResult] = useState<Result | null>(null)
  const [error, setError] = useState<string | null>(null)

  const worker = useRef<{ worker: Worker; setup: string } | null>(null)
  const run = useRef(0)

  useEffect(() => {
    let active = true
    setLanguage(guessLanguage(navigator.languages ?? []))
    detectDevice().then((d) => active && setDevice(d))
    return () => {
      active = false
      run.current++
      worker.current?.worker.terminate()
      worker.current = null
    }
  }, [])

  const busy = progress !== null
  const setup = `${model} ${device}`

  // After an engine error a worker repeats that error, so it is always replaced.
  function stopWorker() {
    run.current++
    worker.current?.worker.terminate()
    worker.current = null
    setReady(null)
    setEarly(null)
    setProgress(null)
  }

  /** Text that is already written is kept, and marked as incomplete. */
  function stopEarly() {
    if (progress?.step === 'working') {
      const { seconds, total } = progress
      setResult((r) => r && { ...r, stopped: { seconds, total } })
    }
    stopWorker()
  }

  function clearResult() {
    setResult(null)
    setError(null)
  }

  function chooseFile([chosen]: File[]) {
    if (busy) stopWorker()
    clearResult()
    if (chosen.type && !/^(audio|video)\//.test(chosen.type)) {
      setFile(null)
      setError('Choose an audio or video file, such as an MP3 or MP4.')
    } else if (chosen.size > MAX_BYTES) {
      setFile(null)
      setError(`This file is ${formatBytes(chosen.size)}. The limit is ${formatBytes(MAX_BYTES)}.`)
    } else {
      setFile(chosen)
      loadEarly(model)
    }
  }

  function chooseModel(next: ModelId) {
    setModel(next)
    clearResult()
    // Stop getting a model that is no longer wanted.
    if (early) stopWorker()
    if (file) loadEarly(next)
  }

  /** Start getting the model while the visitor is still choosing settings. */
  function loadEarly(chosenModel: ModelId) {
    const chosenSetup = `${chosenModel} ${device}`
    if (!device || worker.current?.setup === chosenSetup || !canLoadEarly()) return
    const w = getWorker(chosenSetup)
    // If this fails, the button starts again with a new worker and shows any error.
    const giveUp = () => {
      if (worker.current?.worker !== w) return
      w.terminate()
      worker.current = null
      setEarly(null)
    }
    w.onerror = giveUp
    w.onmessage = (event: MessageEvent<TranscribeResponse>) => {
      if (worker.current?.worker !== w) return
      const message = event.data
      if (message.type === 'download') {
        setEarly({ loaded: message.loaded, total: message.total })
      } else if (message.type === 'ready') {
        setReady(chosenSetup)
        setEarly(null)
      } else if (message.type === 'error') {
        giveUp()
      }
    }
    w.postMessage({
      audio: null,
      language,
      model: chosenModel,
      device,
    } satisfies TranscribeRequest)
  }

  function getWorker(setup: string): Worker {
    if (worker.current?.setup !== setup) {
      worker.current?.worker.terminate()
      setReady(null)
      setEarly(null)
      worker.current = {
        setup,
        worker: new Worker(new URL('../../workers/transcriber.ts', import.meta.url), {
          type: 'module',
        }),
      }
    }
    return worker.current.worker
  }

  async function transcribe() {
    if (!file) {
      setError('Choose an audio or video file first.')
      return
    }
    if (!device) return
    clearResult()
    setProgress({ step: 'reading' })
    const current = ++run.current
    try {
      const audio = await readSound(file)
      if (run.current !== current) return
      const total = audio.length / SAMPLE_RATE
      let finished = 0
      let segments: Segment[] = []
      setProgress({ step: 'starting' })

      // If the model is already on its way, this waits for that download.
      const w = getWorker(setup)
      setEarly(null)
      const fail = (reason: 'download' | 'engine') => {
        if (run.current !== current) return
        stopWorker()
        if (segments.length > 0) {
          setResult({ segments, language, stopped: { seconds: finished, total } })
        }
        if (reason === 'download') {
          setError(DOWNLOAD_FAILED)
        } else if (device === 'webgpu') {
          setDevice('wasm')
          setError(GPU_FAILED)
        } else {
          setError(CPU_FAILED)
        }
      }
      // This only happens if the worker's own files can't be loaded.
      w.onerror = () => fail('download')
      w.onmessage = (event: MessageEvent<TranscribeResponse>) => {
        if (run.current !== current) return
        const message = event.data
        switch (message.type) {
          case 'download':
            setProgress({ step: 'download', loaded: message.loaded, total: message.total })
            break
          case 'working':
            setReady(setup)
            setProgress({ step: 'working', seconds: 0, total })
            break
          case 'part':
            finished = message.seconds
            segments = [...segments, ...message.segments]
            setProgress({ step: 'working', seconds: finished, total })
            if (segments.length > 0) setResult({ segments, language, stopped: null })
            break
          case 'done':
            setProgress(null)
            if (segments.length === 0) {
              setError('No speech was found. Check that the file has clear speech and the right language is chosen.')
            }
            break
          case 'error':
            fail(message.reason)
        }
      }
      const request = { audio, language, model, device } satisfies TranscribeRequest
      w.postMessage(request, [audio.buffer])
    } catch (e) {
      if (run.current !== current) return
      setProgress(null)
      setError(
        e instanceof TranscribeError
          ? e.message
          : 'This file could not be transcribed. Try a shorter or smaller one.',
      )
    }
  }

  function reset() {
    if (early) stopWorker()
    setFile(null)
    clearResult()
  }

  function download(extension: 'txt' | 'srt' | 'vtt') {
    if (!result) return
    const { segments } = result
    const content =
      extension === 'srt'
        ? toSrt(segments)
        : extension === 'vtt'
          ? toVtt(segments)
          : `${toPlainText(segments, result.language)}\n`
    const type = extension === 'vtt' ? 'text/vtt' : extension === 'srt' ? 'application/x-subrip' : 'text/plain'
    const url = URL.createObjectURL(new Blob([content], { type: `${type};charset=utf-8` }))
    const link = document.createElement('a')
    link.href = url
    link.download = `${file?.name.replace(/\.[^.]+$/, '') || 'transcript'}.${extension}`
    link.click()
    // The browser needs a moment to start saving the file.
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
  }

  const text = result ? toPlainText(result.segments, result.language) : ''

  return (
    <div className="space-y-5">
      <FilePicker
        id="transcribe-file"
        label={file ? file.name : t('Choose an audio or video file')}
        hint={
          file
            ? t('{0} · click or drop to replace', formatBytes(file.size))
            : t('MP3, MP4 and other formats your browser can play. Up to {0} minutes and {1}.', MAX_SECONDS / 60, formatBytes(MAX_BYTES))
        }
        accept="audio/*,video/*"
        onFiles={chooseFile}
        describedBy={error ? 'transcribe-error' : 'transcribe-download'}
      />

      <div className="flex flex-wrap gap-4">
        <div>
          <label
            htmlFor="transcribe-language"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            {t('Language spoken')}
          </label>
          <select
            id="transcribe-language"
            value={language}
            disabled={busy}
            onChange={(e) => {
              setLanguage(e.target.value)
              clearResult()
            }}
            aria-describedby="transcribe-language-help"
            className={`${fieldBase} h-10 disabled:opacity-50`}
          >
            {LANGUAGES.map(([code, name]) => (
              <option key={code} value={code}>
                {t(name)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="transcribe-model"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            {t('AI model')}
          </label>
          <select
            id="transcribe-model"
            value={model}
            disabled={busy}
            onChange={(e) => chooseModel(e.target.value as ModelId)}
            className={`${fieldBase} h-10 disabled:opacity-50`}
          >
            {(Object.keys(MODELS) as ModelId[]).map((id) => (
              <option key={id} value={id}>
                {t(MODEL_NAMES[id])}
                {device ? t(' ({0} MB)', MODELS[id].setups[device].megabytes) : ''}
              </option>
            ))}
          </select>
        </div>
      </div>
      <p id="transcribe-language-help" className="text-sm text-muted-foreground">
        {t('Choose the language people speak in the file. The wrong one gives wrong text.')}
      </p>

      <p id="transcribe-download" className="text-sm text-muted-foreground">
        {device === null
          ? t('Checking what your device can use…')
          : ready === setup
            ? t('The AI model is loaded, so your next file needs no download.')
            : t('The first time, your browser downloads the chosen AI model ({0} MB) from Hugging Face and its engine (about 6 MB) from this site. This can start as soon as you choose a file. It normally keeps them for next time. Be careful on mobile data.', MODELS[model].setups[device].megabytes)}
      </p>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={btnPrimary}
          onClick={transcribe}
          disabled={!device || busy}
        >
          {busy ? t('Transcribing…') : t('Transcribe')}
        </button>
        {busy ? (
          <button type="button" className={btnGhost} onClick={stopEarly}>
            {progress.step === 'working' && result ? t('Stop and keep the text') : t('Cancel')}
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
      ) : progress?.step === 'working' ? (
        <div className="space-y-2">
          <AiProgressBar label={t('Transcribing')} loaded={progress.seconds} total={progress.total} />
          <p className="text-sm text-muted-foreground">
            {t('{0} of {1} done. Keep this page open. Long files can take a while, especially on phones.', wholeSeconds(progress.seconds), wholeSeconds(progress.total))}
          </p>
        </div>
      ) : progress ? (
        <AiProgressBar
          label={progress.step === 'reading' ? t('Reading the file') : t('Starting the AI model')}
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
          <p id="transcribe-error" role="alert" className="text-sm text-destructive">
            {t(error)}
          </p>
        )}
      </div>

      {result && (
        <div className="space-y-3">
          {result.stopped && (
            <p role="status" className="rounded-md border border-border bg-muted/40 p-3 text-sm text-foreground">
              {t('This text is incomplete. It covers the first {0} of {1}.', wholeSeconds(result.stopped.seconds), wholeSeconds(result.stopped.total))}
            </p>
          )}
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="transcribe-output" className="text-sm font-medium text-foreground">
              {t('Text')}
            </label>
            <CopyButton value={text} label={t('Copy text')} className="h-9 px-3" />
          </div>
          <textarea
            id="transcribe-output"
            readOnly
            value={text}
            rows={10}
            lang={result.language}
            dir="auto"
            className="w-full rounded-md border border-border bg-muted/40 p-3 text-sm leading-relaxed text-foreground outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
          />
          {!busy && (
            <div className="flex flex-wrap gap-2">
              <button type="button" className={btnPrimary} onClick={() => download('txt')}>
                {t('Download text')}
              </button>
              <button type="button" className={btnSecondary} onClick={() => download('srt')}>
                {t('Subtitles (SRT)')}
              </button>
              <button type="button" className={btnSecondary} onClick={() => download('vtt')}>
                {t('Subtitles (VTT)')}
              </button>
            </div>
          )}
        </div>
      )}

      <p className="text-sm text-muted-foreground">
        {t('Transcripts can contain mistakes, missing words or words nobody said. Accuracy depends on the language, accents, background noise and several people talking at once. Check the text before relying on it, especially names and numbers.')}
      </p>
    </div>
  )
}
