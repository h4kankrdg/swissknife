'use client'

import { useT } from '@/components/i18n'
import { useCallback, useEffect, useRef, useState } from 'react'
import { btnPrimary } from '@/lib/ui'
import { formatBytes } from '@/lib/format'
import { formatTime } from '@/lib/wav'

const FORMATS = [
  'video/webm;codecs=vp9,opus',
  'video/webm;codecs=vp8,opus',
  'video/webm',
  'video/mp4',
]

interface Result {
  url: string
  size: number
  name: string
}

/** Everything in use during a recording, so all of it can be released. */
interface Session {
  streams: MediaStream[]
  audio: AudioContext | null
  recorder: MediaRecorder | null
}

function release(session: Session) {
  for (const stream of session.streams) stream.getTracks().forEach((track) => track.stop())
  if (session.audio && session.audio.state !== 'closed') void session.audio.close()
}

export function ScreenRecorder() {
  const t = useT()
  // Unknown until the page has loaded in a browser.
  const [supported, setSupported] = useState<boolean | null>(null)
  const [status, setStatus] = useState<'idle' | 'starting' | 'recording'>('idle')
  const [microphone, setMicrophone] = useState(false)
  const [hasSound, setHasSound] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [result, setResult] = useState<Result | null>(null)
  const [error, setError] = useState<string | null>(null)
  const session = useRef<Session | null>(null)
  const mounted = useRef(false)

  useEffect(() => {
    mounted.current = true
    setSupported(
      typeof navigator.mediaDevices?.getDisplayMedia === 'function' && typeof MediaRecorder === 'function',
    )
    return () => {
      // Never keep capturing after the visitor leaves this page.
      mounted.current = false
      if (session.current) release(session.current)
      session.current = null
    }
  }, [])

  useEffect(() => {
    return () => {
      if (result) URL.revokeObjectURL(result.url)
    }
  }, [result])

  useEffect(() => {
    if (status !== 'recording') return
    const startedAt = Date.now()
    setSeconds(0)
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - startedAt) / 1000)), 500)
    // Ask before closing or reloading the tab, which would lose the recording.
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => {
      clearInterval(timer)
      window.removeEventListener('beforeunload', warn)
    }
  }, [status])

  const stop = useCallback(() => {
    const recorder = session.current?.recorder
    if (recorder && recorder.state !== 'inactive') recorder.stop()
  }, [])

  async function start() {
    if (session.current) return
    setError(null)
    setStatus('starting')
    const current: Session = { streams: [], audio: null, recorder: null }
    session.current = current
    let asking: 'screen' | 'microphone' | null = 'screen'

    try {
      const screen = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
      current.streams.push(screen)
      if (session.current !== current) return release(current)

      if (microphone) {
        asking = 'microphone'
        current.streams.push(await navigator.mediaDevices.getUserMedia({ audio: true }))
        if (session.current !== current) return release(current)
      }
      asking = null

      const [picture] = screen.getVideoTracks()
      // Sharing can be stopped while the microphone question is still open.
      if (!picture || picture.readyState === 'ended') {
        throw new Error('Screen sharing ended before recording began.')
      }

      // Mix the shared sound and the microphone into one track.
      const sources = current.streams.filter((s) => s.getAudioTracks().length > 0)
      let sound: MediaStreamTrack[] = []
      if (sources.length > 0) {
        const audio = new AudioContext()
        current.audio = audio
        const mixed = audio.createMediaStreamDestination()
        for (const source of sources) audio.createMediaStreamSource(source).connect(mixed)
        if (audio.state === 'suspended') await audio.resume()
        if (session.current !== current) return release(current)
        sound = mixed.stream.getAudioTracks()
      }

      const mimeType = FORMATS.find((f) => MediaRecorder.isTypeSupported(f))
      const recorder = new MediaRecorder(
        new MediaStream([picture, ...sound]),
        mimeType ? { mimeType } : undefined,
      )
      current.recorder = recorder
      const chunks: Blob[] = []
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data)
      }
      recorder.onerror = () => {
        if (mounted.current) setError('Recording stopped because of a problem. Anything recorded so far is below.')
      }
      recorder.onstop = () => {
        release(current)
        if (session.current === current) session.current = null
        if (!mounted.current) return
        setStatus('idle')
        const type = (recorder.mimeType || mimeType || 'video/webm').split(';')[0]
        const blob = new Blob(chunks, { type })
        if (blob.size === 0) {
          setError('Nothing was recorded. Try again and record for a little longer.')
          return
        }
        setResult({
          url: URL.createObjectURL(blob),
          size: blob.size,
          name: `screen-recording.${type === 'video/mp4' ? 'mp4' : 'webm'}`,
        })
      }
      // The browser's own "Stop sharing" button ends the recording too.
      picture.addEventListener('ended', stop, { once: true })

      recorder.start(1000)
      setHasSound(sound.length > 0)
      setResult(null)
      setStatus('recording')
    } catch (e) {
      release(current)
      if (session.current !== current) return
      session.current = null
      setStatus('idle')
      const denied = e instanceof DOMException && e.name === 'NotAllowedError'
      if (asking === 'microphone') {
        setError(
          denied
            ? 'Microphone access was not allowed, so nothing was recorded. Allow it, or turn off the microphone option.'
            : 'Your microphone could not be used, so nothing was recorded. Check it, or turn off the microphone option.',
        )
      } else if (asking === 'screen' && denied) {
        setError('Recording did not start because screen sharing was cancelled or not allowed.')
      } else {
        setError('Recording could not start. Try again, or choose another window or tab.')
      }
    }
  }

  if (supported === false) {
    return (
      <p className="rounded-md border border-border bg-muted/40 p-4 text-sm text-foreground">
        {t('This browser cannot record the screen. Most phones and tablets cannot either. Try a recent version of Chrome, Edge, Firefox or Safari on a computer.')}
      </p>
    )
  }

  return (
    <div className="space-y-5">
      <p className="text-sm leading-relaxed text-muted-foreground">
        {t('Your browser will ask which screen, window or tab to record. Depending on your browser and choice, you may also be able to share its sound. Only record other people with their permission.')}
      </p>

      <label className="flex min-h-10 items-center gap-2.5 text-sm text-foreground">
        <input
          type="checkbox"
          className="size-4 accent-primary"
          checked={microphone}
          disabled={status !== 'idle'}
          onChange={(e) => setMicrophone(e.target.checked)}
        />
        {t('Record my microphone too')}
      </label>

      {status === 'recording' ? (
        <button type="button" className={btnPrimary} onClick={stop}>
          {t('Stop recording')}
        </button>
      ) : (
        <button
          type="button"
          className={btnPrimary}
          onClick={start}
          disabled={supported !== true || status === 'starting'}
        >
          {status === 'starting' ? t('Waiting for permission…') : t('Start recording')}
        </button>
      )}

      {status === 'recording' && (
        <div className="rounded-md border border-border bg-muted/40 p-3 text-sm text-foreground">
          <p>
            <span role="status" className="font-semibold">
              {t('Recording {0}.', hasSound ? t('with sound') : t('without sound'))}
            </span>{' '}
            <span aria-hidden="true">{formatTime(seconds)}</span>
          </p>
          <p className="mt-1 text-muted-foreground">
            {t("Keep this page open. You can use other tabs and windows. Recordings use your computer's memory, so keep them fairly short.")}
          </p>
        </div>
      )}

      <div aria-live="polite">
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {t(error)}
          </p>
        )}
      </div>

      {result && status !== 'recording' && (
        <div className="space-y-3">
          <p role="status" className="text-sm font-medium text-foreground">
            {t('Your recording is ready ({0}). Download it before you leave this page or start a new recording.', formatBytes(result.size))}
          </p>
          <video
            src={result.url}
            controls
            playsInline
            aria-label={t('Preview of your recording')}
            className="max-h-96 w-full rounded-md border border-border bg-black"
          />
          <a href={result.url} download={result.name} className={btnPrimary}>
            {t('Download recording')}
          </a>
          <p className="text-xs text-muted-foreground">
            {t("Some video players may not show the recording's length or let you skip through it.")}
          </p>
        </div>
      )}
    </div>
  )
}
