'use client'

import { useT } from '@/components/i18n'
import { useEffect, useRef, useState } from 'react'
import { FilePicker } from '@/components/file-picker'
import { btnGhost, btnPrimary, btnSecondary, fieldBase } from '@/lib/ui'
import { formatBytes } from '@/lib/format'
import { encodeWav, formatTime, parseTime } from '@/lib/wav'

const MAX_BYTES = 200 * 1024 * 1024
// Decoded audio needs about 23 MB of memory a minute, so long files could
// crash the page. Some recordings do not say how long they are; those get a
// smaller size limit instead.
const MAX_SECONDS = 15 * 60
const MAX_BYTES_UNKNOWN_LENGTH = 25 * 1024 * 1024

class CutError extends Error {}

interface Result {
  url: string
  size: number
  seconds: number
  name: string
}

async function decode(file: File): Promise<AudioBuffer> {
  const context = new AudioContext()
  try {
    return await context.decodeAudioData(await file.arrayBuffer())
  } catch {
    throw new CutError(
      'No audio could be read from this file. It may have no sound, be damaged, or use a format your browser does not support.',
    )
  } finally {
    void context.close()
  }
}

export function AudioCutter() {
  const t = useT()
  const [file, setFile] = useState<{ file: File; url: string } | null>(null)
  /** Length in seconds; null until known, Infinity if the file does not say. */
  const [duration, setDuration] = useState<number | null>(null)
  const [start, setStart] = useState('0:00')
  const [end, setEnd] = useState('')
  const [result, setResult] = useState<Result | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const player = useRef<HTMLAudioElement>(null)
  // Work started for an earlier file or selection is ignored.
  const run = useRef(0)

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

  function clearResult() {
    run.current++
    setResult(null)
    setError(null)
    setBusy(false)
  }

  function reset() {
    clearResult()
    setFile(null)
    setDuration(null)
    setStart('0:00')
    setEnd('')
  }

  function choose([chosen]: File[]) {
    reset()
    if (chosen.type && !/^(audio|video)\//.test(chosen.type)) {
      setError('Choose an audio or video file.')
    } else if (chosen.size > MAX_BYTES) {
      setError(`This file is ${formatBytes(chosen.size)}. The limit is ${formatBytes(MAX_BYTES)}.`)
    } else {
      setFile({ file: chosen, url: URL.createObjectURL(chosen) })
    }
  }

  function onLength(seconds: number) {
    if (!file) return
    if (Number.isFinite(seconds) && seconds > MAX_SECONDS) {
      reset()
      setError(`This file is ${formatTime(seconds)} long. The limit is ${MAX_SECONDS / 60} minutes.`)
    } else if (!Number.isFinite(seconds) && file.file.size > MAX_BYTES_UNKNOWN_LENGTH) {
      reset()
      setError(
        `This file does not say how long it is. Files like this can be up to ${formatBytes(MAX_BYTES_UNKNOWN_LENGTH)}.`,
      )
    } else {
      setDuration(seconds)
      if (Number.isFinite(seconds)) setEnd(formatTime(seconds))
    }
  }

  async function cut() {
    clearResult()
    if (!file || duration === null) {
      setError('Choose an audio or video file first.')
      return
    }
    const from = start.trim() ? parseTime(start) : 0
    const until = end.trim() ? parseTime(end) : Infinity
    if (from === null || until === null) {
      setError('Enter times such as 1:15 or 75.5 (seconds).')
      return
    }
    if (from >= until) {
      setError('The end must be later than the start.')
      return
    }

    const id = run.current
    setBusy(true)
    try {
      const audio = await decode(file.file)
      if (id !== run.current) return
      // The player and the decoder can disagree slightly about the length.
      const longest = Number.isFinite(duration) ? Math.max(duration, audio.duration) : audio.duration
      if (from >= audio.duration || (until !== Infinity && until > longest + 0.01)) {
        throw new CutError(`The audio is ${formatTime(audio.duration)} long. Choose times within it.`)
      }
      const first = Math.round(from * audio.sampleRate)
      const last = Math.min(audio.length, Math.round(until * audio.sampleRate))
      if (last <= first) throw new CutError('That part is too short. Choose a longer one.')

      const channels = Array.from({ length: audio.numberOfChannels }, (_, i) => audio.getChannelData(i))
      const blob = new Blob([encodeWav(channels, audio.sampleRate, first, last)], { type: 'audio/wav' })
      setResult({
        url: URL.createObjectURL(blob),
        size: blob.size,
        seconds: (last - first) / audio.sampleRate,
        name: `${file.file.name.replace(/\.[^.]+$/, '') || 'audio'}-cut.wav`,
      })
    } catch (e) {
      if (id === run.current) {
        setError(
          e instanceof CutError ? e.message : 'The audio could not be cut. Try a shorter part or file.',
        )
      }
    } finally {
      if (id === run.current) setBusy(false)
    }
  }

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
          value={value}
          autoComplete="off"
          maxLength={20}
          placeholder={id === 'cut-end' ? t('End of file') : '0:00'}
          onChange={(e) => {
            set(e.target.value)
            clearResult()
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'cut-error cut-help' : 'cut-help'}
          className={`${fieldBase} h-10 w-32`}
        />
        <button
          type="button"
          className={btnSecondary}
          disabled={duration === null}
          onClick={() => {
            set(formatTime(player.current?.currentTime ?? 0))
            clearResult()
          }}
        >
          {t(button)}
        </button>
      </div>
    </div>
  )

  return (
    <div className="space-y-5">
      <FilePicker
        id="cut-file"
        label={file ? file.file.name : t('Choose an audio or video file')}
        hint={
          file
            ? t('{0} · click or drop to replace', formatBytes(file.file.size))
            : t('Up to {0} minutes and {1}. For a video, only its sound is used.', MAX_SECONDS / 60, formatBytes(MAX_BYTES))
        }
        accept="audio/*,video/*"
        onFiles={choose}
        describedBy={error ? 'cut-error' : undefined}
      />

      {file && (
        <audio
          key={file.url}
          ref={player}
          src={file.url}
          controls
          preload="metadata"
          aria-label={t('Listen to {0}', file.file.name)}
          className="w-full"
          onLoadedMetadata={(e) => onLength(e.currentTarget.duration)}
          onError={() => {
            reset()
            setError(
              'This file could not be opened. It may be damaged or in a format your browser does not support.',
            )
          }}
        />
      )}

      <div className="flex flex-wrap gap-x-6 gap-y-4">
        {timeField('cut-start', 'Start', start, setStart, 'Start at player position')}
        {timeField('cut-end', 'End', end, setEnd, 'End at player position')}
      </div>
      <p id="cut-help" className="text-xs text-muted-foreground">
        {t('Enter times as 1:15 or 75.5 (seconds), or play the file, pause it and use the buttons.')}
      </p>

      <div className="flex flex-wrap gap-2">
        <button type="button" className={btnPrimary} onClick={cut} disabled={busy}>
          {busy ? t('Cutting…') : t('Cut audio')}
        </button>
        <button type="button" className={btnGhost} onClick={reset}>
          {t('Reset')}
        </button>
      </div>

      <div aria-live="polite">
        {error && (
          <p id="cut-error" role="alert" className="text-sm text-destructive">
            {t(error)}
          </p>
        )}
        {result && (
          <div className="space-y-3">
            <p className="rounded-md border border-border bg-muted/40 p-3 text-sm text-foreground">
              {t('Your clip is {0} long ({1}). It is a WAV file, which is usually larger than an MP3.', formatTime(result.seconds), formatBytes(result.size))}
            </p>
            <audio src={result.url} controls aria-label={t('Listen to the clip')} className="w-full" />
            <a href={result.url} download={result.name} className={btnPrimary}>
              {t('Download clip')}
            </a>
          </div>
        )}
      </div>
    </div>
  )
}
