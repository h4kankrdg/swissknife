'use client'

import { useT } from '@/components/i18n'
import { useEffect, useRef, useState } from 'react'
import { AiProgressBar } from '@/components/ai-progress'
import { FilePicker } from '@/components/file-picker'
import { btnGhost, btnPrimary, btnSecondary, fieldBase } from '@/lib/ui'
import { formatBytes } from '@/lib/format'
import { formatTime, parseTime } from '@/lib/wav'
import {
  MAX_OUTPUT_BYTES,
  planSize,
  smallestMegabytes,
  type ConvertProblem,
  type ConvertRequest,
  type ConvertResponse,
  type SaveAs,
  type VideoInfo,
} from '@/lib/video-converter'

const MAX_BYTES = 2 * 1024 * 1024 * 1024
const EXTENSIONS = /\.(mp4|m4v|mov|webm|mkv|ts|mts|m2ts)$/i

const PROBLEMS: Record<ConvertProblem, string> = {
  unreadable:
    'This file could not be read. It may be damaged, or not a real MP4, MOV, MKV, WebM or TS video.',
  'no-video': 'This file has no video in it.',
  'no-sound': 'This video has no sound to save.',
  'video-unsupported':
    'Your browser cannot open the type of video in this file. Another browser may be able to. Chrome and Edge usually support the most types.',
  'sound-unsupported':
    'Your browser cannot open the type of sound in this video. Try another browser, or choose "Remove the sound" to convert only the picture.',
  'cannot-encode':
    'Your browser cannot save this video in the format you chose. Try an up-to-date version of Chrome or Edge.',
  'target-too-small': 'That size is too small for this video. Choose a bigger size or a shorter part.',
  'missed-target':
    'The video could not be made that small. Choose a bigger size or a shorter part.',
  'too-large': `The new file would be over ${formatBytes(MAX_OUTPUT_BYTES)}, which could crash the page. Choose a shorter part or "Smaller MP4".`,
  failed:
    'The video could not be converted. Your device may not have enough free memory, or part of the file may be damaged. Try closing other tabs or choosing a shorter part.',
}

interface Result {
  url: string
  size: number
  name: string
  isVideo: boolean
  width: number
  height: number
  unusualFormat: boolean
}

type Work = { step: 'opening' } | { step: 'converting'; attempt: number; fraction: number }

export function VideoConverter() {
  const t = useT()
  const [file, setFile] = useState<{ file: File; url: string } | null>(null)
  const [info, setInfo] = useState<VideoInfo | null>(null)
  const [canPreview, setCanPreview] = useState(true)
  const [saveAs, setSaveAs] = useState<SaveAs>('mp4')
  const [megabytes, setMegabytes] = useState('10')
  const [removeSound, setRemoveSound] = useState(false)
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [work, setWork] = useState<Work | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<Result | null>(null)

  const player = useRef<HTMLVideoElement>(null)
  const worker = useRef<Worker | null>(null)

  useEffect(() => () => worker.current?.terminate(), [])
  useEffect(() => {
    return () => {
      if (file) URL.revokeObjectURL(file.url)
    }
  }, [file])
  useEffect(() => {
    return () => {
      if (result) URL.revokeObjectURL(result.url)
    }
  }, [result])

  /** Stops any work. Messages from a stopped worker never arrive. */
  function stopWorker() {
    worker.current?.terminate()
    worker.current = null
    setWork(null)
  }

  function clearResult() {
    setResult(null)
    setError(null)
  }

  function reset() {
    stopWorker()
    clearResult()
    setFile(null)
    setInfo(null)
    setCanPreview(true)
    setSaveAs('mp4')
    setMegabytes('10')
    setRemoveSound(false)
    setStart('')
    setEnd('')
  }

  function ask(request: ConvertRequest, onMessage: (message: ConvertResponse) => void) {
    stopWorker()
    const w = new Worker(new URL('../../workers/video-converter.ts', import.meta.url), {
      type: 'module',
    })
    worker.current = w
    w.onerror = () => {
      if (worker.current !== w) return
      stopWorker()
      setError('The converter could not start. Check your connection, reload the page and try again.')
    }
    w.onmessage = (event: MessageEvent<ConvertResponse>) => {
      if (worker.current !== w) return
      const message = event.data
      if (message.type !== 'progress') stopWorker()
      if (message.type === 'error') {
        setError(
          request.type === 'convert' &&
            request.options.saveAs === 'sound' &&
            message.problem === 'sound-unsupported'
            ? 'Your browser cannot open the type of sound in this video. Try another browser.'
            : PROBLEMS[message.problem],
        )
        if (request.type === 'open') setFile(null)
        return
      }
      onMessage(message)
    }
    w.postMessage(request)
  }

  function choose([chosen]: File[]) {
    reset()
    if (!chosen.type.startsWith('video/') && !EXTENSIONS.test(chosen.name)) {
      setError('Choose an MP4, MOV, MKV, WebM or TS video.')
      return
    }
    if (chosen.size > MAX_BYTES) {
      setError(`This file is ${formatBytes(chosen.size)}. The limit is ${formatBytes(MAX_BYTES)}.`)
      return
    }
    setFile({ file: chosen, url: URL.createObjectURL(chosen) })
    ask({ type: 'open', file: chosen }, (message) => {
      if (message.type === 'opened') setInfo(message.info)
    })
    setWork({ step: 'opening' })
  }

  function convert() {
    clearResult()
    if (!file || !info) {
      setError('Choose a video first.')
      return
    }
    const from = start.trim() ? parseTime(start) : 0
    const until = end.trim() ? parseTime(end) : info.seconds
    if (from === null || until === null) {
      setError('Enter times such as 1:15 or 75.5 (seconds).')
      return
    }
    if (from >= until) {
      setError('The end must be later than the start.')
      return
    }
    // The player and the file can disagree slightly about the length.
    if (from >= info.seconds || until > info.seconds + 0.5) {
      setError(`The video is ${formatTime(Math.floor(info.seconds * 10) / 10)} long. Choose times within it.`)
      return
    }
    const last = Math.min(until, info.seconds)
    const trim = from > 0 || last < info.seconds - 0.01 ? { start: from, end: last } : null

    const limit = Number(megabytes.trim().replace(',', '.'))
    // Megabytes of 1,000,000 bytes stay within limits counted either way.
    const maxBytes = Math.floor(limit * 1_000_000)
    if (saveAs === 'smaller') {
      const sound = info.hasSound && !removeSound
      if (!(limit > 0) || maxBytes > MAX_OUTPUT_BYTES) {
        setError('Enter a size from 1 to 500 MB.')
        return
      }
      if (!trim && !removeSound && file.file.size <= maxBytes) {
        setError(
          `This video is already under ${limit} MB (${formatBytes(file.file.size)}). Enter a smaller size, or choose "MP4".`,
        )
        return
      }
      if (!planSize({ ...info, seconds: last - from, sound }, maxBytes)) {
        setError(
          `${limit} MB is too small for a video this long. Use at least ${smallestMegabytes(last - from, sound)} MB, or choose a shorter part. The quality will still be low at that size.`,
        )
        return
      }
    }

    const base = file.file.name.replace(/\.[^.]+$/, '') || 'video'
    const ending = saveAs === 'smaller' ? '-smaller' : trim ? '-trimmed' : saveAs === 'mp4' ? '-converted' : ''
    ask(
      {
        type: 'convert',
        file: file.file,
        info,
        options: { saveAs, trim, removeSound: saveAs !== 'sound' && removeSound, maxBytes },
      },
      (message) => {
        if (message.type === 'progress') {
          setWork({ step: 'converting', attempt: message.attempt, fraction: message.fraction })
        } else if (message.type === 'done') {
          const blob = new Blob([message.data], { type: message.mime })
          setResult({
            url: URL.createObjectURL(blob),
            size: blob.size,
            name: `${base}${ending}.${message.extension}`,
            isVideo: message.mime.startsWith('video/'),
            width: message.width,
            height: message.height,
            unusualFormat: message.unusualFormat,
          })
        }
      },
    )
    setWork({ step: 'converting', attempt: 1, fraction: 0 })
  }

  const converting = work?.step === 'converting'

  const timeField = (
    id: string,
    label: string,
    value: string,
    set: (value: string) => void,
    button: string,
  ) => (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-foreground">
        {t(label)}
      </label>
      <div className="flex flex-wrap gap-2">
        <input
          id={id}
          type="text"
          inputMode="text"
          autoComplete="off"
          maxLength={20}
          value={value}
          disabled={converting}
          placeholder={id === 'video-end' ? (info ? formatTime(info.seconds) : t('End')) : '0:00'}
          onChange={(e) => {
            set(e.target.value)
            clearResult()
          }}
          aria-describedby={error ? 'video-error video-trim-help' : 'video-trim-help'}
          className={`${fieldBase} h-10 w-32`}
        />
        {canPreview && (
          <button
            type="button"
            className={btnSecondary}
            disabled={!info || converting}
            onClick={() => {
              set(formatTime(player.current?.currentTime ?? 0))
              clearResult()
            }}
          >
            {t(button)}
          </button>
        )}
      </div>
    </div>
  )

  return (
    <div className="space-y-5">
      <FilePicker
        id="video-file"
        label={file ? file.file.name : t('Choose a video')}
        hint={
          file
            ? t('{0} · click or drop to replace', formatBytes(file.file.size))
            : t('MP4, MOV, MKV, WebM or TS, up to 2 GB. Click or drop a file here.')
        }
        accept="video/*,.mkv,.mts,.m2ts"
        onFiles={choose}
        describedBy={error ? 'video-error' : undefined}
      />

      {file && info && (
        <div className="space-y-2">
          {canPreview ? (
            <video
              key={file.url}
              ref={player}
              src={file.url}
              controls
              playsInline
              preload="metadata"
              aria-label={t('Watch {0}', file.file.name)}
              className="max-h-80 w-full rounded-md bg-black"
              onError={() => setCanPreview(false)}
            />
          ) : (
            <p className="text-sm text-muted-foreground">
              {t("Your browser can't play this video, but it may still be able to convert it.")}
            </p>
          )}
          <p className="text-sm text-muted-foreground">
            {info.width}×{info.height} · {formatTime(Math.round(info.seconds))} ·{' '}
            {info.hasSound ? t('has sound') : t('no sound')}
          </p>
        </div>
      )}

      {info && (
        <>
          <fieldset disabled={converting} className="space-y-3">
            <legend className="mb-1.5 text-sm font-medium text-foreground">{t('Save as')}</legend>
            {(
              [
                ['mp4', 'MP4', 'Keeps the original quality when possible, and plays on most devices.'],
                ['smaller', 'Smaller MP4', 'Fits the video under a size you choose, with lower quality.'],
                ['sound', 'Sound only', 'Saves an M4A file, or WAV if your browser cannot make one.'],
              ] as const
            ).map(([value, label, help]) => (
              <label key={value} className="flex items-start gap-2 text-sm text-foreground">
                <input
                  type="radio"
                  name="video-save-as"
                  value={value}
                  checked={saveAs === value}
                  disabled={value === 'sound' && !info.hasSound}
                  onChange={() => {
                    setSaveAs(value)
                    clearResult()
                  }}
                  className="mt-0.5 size-4 accent-primary"
                />
                <span>
                  <span className="font-medium">{t(label)}</span>
                  <span className="block text-muted-foreground">{t(help)}</span>
                </span>
              </label>
            ))}
          </fieldset>

          {saveAs === 'smaller' && (
            <div>
              <label
                htmlFor="video-size"
                className="mb-1.5 block text-sm font-medium text-foreground"
              >
                {t('Biggest size (MB)')}
              </label>
              <input
                id="video-size"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                maxLength={6}
                value={megabytes}
                disabled={converting}
                onChange={(e) => {
                  setMegabytes(e.target.value)
                  clearResult()
                }}
                aria-describedby={error ? 'video-error video-size-help' : 'video-size-help'}
                className={`${fieldBase} h-10 w-32`}
              />
              <p id="video-size-help" className="mt-1.5 text-xs text-muted-foreground">
                {t("Check the limit of the app or website you're sending it with.")}
              </p>
            </div>
          )}

          {saveAs !== 'sound' && info.hasSound && (
            <label className="flex items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                checked={removeSound}
                disabled={converting}
                onChange={(e) => {
                  setRemoveSound(e.target.checked)
                  clearResult()
                }}
                className="size-4 accent-primary"
              />
              {t('Remove the sound')}
            </label>
          )}

          <div className="space-y-2">
            <div className="flex flex-wrap gap-x-6 gap-y-4">
              {timeField('video-start', 'Start (optional)', start, setStart, 'Start at player position')}
              {timeField('video-end', 'End (optional)', end, setEnd, 'End at player position')}
            </div>
            <p id="video-trim-help" className="text-xs text-muted-foreground">
              {t('To keep only part of the video, enter times as 1:15 or 75.5 (seconds). Trimmed video is re-encoded, so nothing outside your chosen part stays in the file.')}
            </p>
          </div>

          {info.hdr && saveAs !== 'sound' && (
            <p className="text-sm text-muted-foreground">
              {t('This is an HDR video. Its colors may look different after converting.')}
            </p>
          )}
        </>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={btnPrimary}
          onClick={convert}
          disabled={work !== null}
        >
          {converting ? t('Converting…') : t('Convert')}
        </button>
        {converting ? (
          <button type="button" className={btnGhost} onClick={stopWorker}>
            {t('Cancel')}
          </button>
        ) : (
          <button type="button" className={btnGhost} onClick={reset}>
            {t('Reset')}
          </button>
        )}
      </div>

      {work?.step === 'opening' && <AiProgressBar label={t('Opening the video')} />}
      {work?.step === 'converting' && (
        <AiProgressBar
          label={
            work.attempt === 1
              ? t('Converting. Keep this tab open')
              : t('That came out too big, so trying again at a lower quality')
          }
          loaded={work.fraction}
          total={1}
        />
      )}

      <div aria-live="polite">
        {error && (
          <p id="video-error" role="alert" className="text-sm text-destructive">
            {t(error)}
          </p>
        )}
        {result && file && (
          <div className="space-y-3">
            <p className="rounded-md border border-border bg-muted/40 p-3 text-sm text-foreground">
              {result.isVideo
                ? t('Your video is ready: {0}×{1}, {2}. The original is {3}.', result.width, result.height, formatBytes(result.size), formatBytes(file.file.size))
                : t('Your sound file is ready ({0}).', formatBytes(result.size))}
            </p>
            {result.unusualFormat && (
              <p className="text-sm text-muted-foreground">
                {t("Your browser can't make the most common kind of MP4, so some apps and devices may not play this file. Chrome or Edge may work better.")}
              </p>
            )}
            {result.isVideo ? (
              <video
                src={result.url}
                controls
                playsInline
                aria-label={t('Watch the new video')}
                className="max-h-80 w-full rounded-md bg-black"
              />
            ) : (
              <audio
                src={result.url}
                controls
                aria-label={t('Listen to the sound')}
                className="w-full"
              />
            )}
            <a href={result.url} download={result.name} className={btnPrimary}>
              {result.isVideo ? t('Download video') : t('Download sound')}
            </a>
          </div>
        )}
      </div>

      <p className="text-sm text-muted-foreground">
        {t("Converting uses your device's own power, so long or high-resolution videos can take a while, especially on phones. Location and other extra details saved with the video aren't copied to the new file.")}
      </p>
    </div>
  )
}
