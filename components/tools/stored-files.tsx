'use client'

import { useEffect, useRef, useState } from 'react'
import { useLang, useT } from '@/components/i18n'
import { CopyButton } from '@/components/copy-button'
import { FilePicker } from '@/components/file-picker'
import { TransferError } from '@/lib/file-transfer'
import { formatBytes } from '@/lib/format'
import {
  MAX_STORED_BYTES,
  deleteUpload,
  downloadFile,
  fileInfo,
  readMyUploads,
  reportFile,
  uploadFile,
  type MyUpload,
  type StoredFile,
  type StoredLink,
  type UploadStep,
} from '@/lib/shared-files'
import { btnPrimary, btnSecondary, fieldBase } from '@/lib/ui'
import { MAX_SCAN_BYTES, scanWithVirusTotal, scanningEnabled, type ScanResult } from '@/lib/virus-scan'

const messageOf = (e: unknown) =>
  e instanceof TransferError ? e.message : 'Something went wrong. Please try again.'

const LOCALES = { en: 'en-GB', tr: 'tr-TR', es: 'es-ES' } as const

function useDate() {
  const lang = useLang()
  return (date: string) =>
    new Date(date).toLocaleString(LOCALES[lang], { dateStyle: 'medium', timeStyle: 'short' })
}

export function Problem({ text }: { text: string }) {
  const t = useT()
  return (
    <p role="alert" className="text-sm font-medium text-destructive">
      {t(text)}
    </p>
  )
}

export function Progress({ done, total, label }: { done: number; total: number; label: string }) {
  const t = useT()
  const percent = total ? Math.floor((done / total) * 100) : 100
  return (
    <div className="space-y-1.5">
      <progress
        max={100}
        value={percent}
        aria-label={label}
        // Browsers only allow a custom color once their own style is off.
        className="h-2 w-full appearance-none overflow-hidden rounded-full border-0 bg-border [&::-webkit-progress-bar]:bg-border [&::-webkit-progress-value]:bg-primary [&::-moz-progress-bar]:bg-primary"
      />
      <p className="text-sm text-muted-foreground">
        {t('{0} of {1} ({2}%)', formatBytes(done), formatBytes(total), percent)}
      </p>
    </div>
  )
}

/** Asks before the page closes while something is in progress. */
function useAskBeforeLeaving(active: boolean) {
  useEffect(() => {
    if (!active) return
    const ask = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', ask)
    return () => window.removeEventListener('beforeunload', ask)
  }, [active])
}

function MyUploads({ uploads, onDelete }: { uploads: MyUpload[]; onDelete: (upload: MyUpload) => void }) {
  const t = useT()
  const date = useDate()
  if (!uploads.length) return null
  return (
    <section aria-labelledby="my-uploads">
      <h2 id="my-uploads" className="text-sm font-medium text-foreground">
        {t('Your uploads on this device')}
      </h2>
      <ul className="mt-2 divide-y divide-border rounded-lg border border-border">
        {uploads.map((upload) => (
          <li key={upload.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
            <div className="min-w-0">
              <p className="text-sm font-medium break-words text-foreground">{upload.name}</p>
              <p className="text-xs text-muted-foreground">{t('Deleted on {0}', date(upload.expiresAt))}</p>
            </div>
            <div className="flex gap-2">
              <CopyButton value={upload.address} label={t('Copy link')} itemName={upload.name} className="px-3" />
              <button type="button" className={`${btnSecondary} px-3`} onClick={() => onDelete(upload)}>
                {t('Delete')}
                <span className="sr-only">{` ${upload.name}`}</span>
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Uploader() {
  const t = useT()
  const date = useDate()
  const [step, setStep] = useState<UploadStep | null>(null)
  const [done, setDone] = useState<MyUpload | null>(null)
  const [problem, setProblem] = useState('')
  const [uploads, setUploads] = useState<MyUpload[]>([])
  const running = useRef<AbortController | null>(null)

  useEffect(() => {
    setUploads(readMyUploads())
    return () => running.current?.abort()
  }, [])
  useAskBeforeLeaving(!!step)

  async function choose(file: File) {
    setProblem('')
    setDone(null)
    if (file.size > MAX_STORED_BYTES) {
      setProblem('This file is too big to upload. The limit is 100 MB. Use direct sending for bigger files.')
      return
    }
    const controller = new AbortController()
    running.current = controller
    setStep({ step: 'encrypting', done: 0, total: file.size })
    let shown = 0
    try {
      const saved = await uploadFile(
        file,
        (next) => {
          // Updates the page a few times a second at most.
          if (performance.now() - shown < 200 && next.done < next.total) return
          shown = performance.now()
          setStep(next)
        },
        controller.signal,
      )
      setDone(saved)
      setUploads(readMyUploads())
    } catch (e) {
      if (!controller.signal.aborted) setProblem(messageOf(e))
    } finally {
      if (running.current === controller) running.current = null
      setStep(null)
    }
  }

  async function remove(upload: MyUpload) {
    if (!confirm(t('Delete "{0}"? The link will stop working.', upload.name))) return
    setProblem('')
    try {
      await deleteUpload(upload)
      if (done?.id === upload.id) setDone(null)
      setUploads(readMyUploads())
    } catch (e) {
      setProblem(messageOf(e))
    }
  }

  const labels = {
    encrypting: t('Encrypting…'),
    uploading: t('Uploading…'),
    finishing: t('Finishing…'),
  }

  return (
    <div className="space-y-5">
      {step ? (
        <div className="space-y-3 rounded-lg border border-border p-5">
          <p role="status" className="text-sm font-medium text-foreground">
            {labels[step.step]}
          </p>
          <Progress done={step.done} total={step.total} label={labels[step.step]} />
          <button type="button" className={btnSecondary} onClick={() => running.current?.abort()}>
            {t('Cancel')}
          </button>
        </div>
      ) : (
        <FilePicker
          id="upload-file"
          label={t('Choose a file to upload')}
          hint={t('Up to 100 MB. It’s encrypted before it leaves your device and deleted after 7 days.')}
          accept=""
          onFiles={([file]) => choose(file)}
        />
      )}
      {problem && <Problem text={problem} />}

      {done && (
        <div className="space-y-3 rounded-lg border border-border p-5">
          <h2 className="text-lg font-semibold text-foreground">{t('Your file is ready to share')}</h2>
          <p className="text-sm break-words text-foreground">
            <span className="font-medium">{done.name}</span>
          </p>
          <div>
            <label htmlFor="upload-link" className="mb-1.5 block text-sm font-medium text-foreground">
              {t('Your link')}
            </label>
            <div className="flex flex-wrap gap-2">
              <input
                id="upload-link"
                readOnly
                value={done.address}
                onFocus={(e) => e.target.select()}
                className={`${fieldBase} h-10 min-w-0 flex-1 basis-56 font-mono`}
              />
              <CopyButton value={done.address} label={t('Copy link')} />
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            {t('Anyone with the whole link can download the file until {0}, even after you close this page. Only share it with people you trust.', date(done.expiresAt))}
          </p>
        </div>
      )}

      <MyUploads uploads={uploads} onDelete={remove} />
    </div>
  )
}

/** Optional: send the downloaded file to VirusTotal, after a clear warning. */
function VirusScan({ file }: { file: Blob }) {
  const t = useT()
  const [enabled, setEnabled] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [step, setStep] = useState<'idle' | 'sending' | 'waiting' | 'done'>('idle')
  const [result, setResult] = useState<ScanResult | null>(null)
  const [sha256, setSha256] = useState('')
  const [problem, setProblem] = useState('')
  const running = useRef<AbortController | null>(null)

  useEffect(() => {
    let current = true
    scanningEnabled().then((on) => current && setEnabled(on))
    return () => {
      current = false
      running.current?.abort()
    }
  }, [])

  if (!enabled) return null
  if (file.size > MAX_SCAN_BYTES) {
    return <p className="text-sm text-muted-foreground">{t('Files over 4 MB can’t be scanned with VirusTotal here.')}</p>
  }

  async function scan() {
    const controller = new AbortController()
    running.current = controller
    setProblem('')
    setStep('sending')
    try {
      const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer())
      setSha256([...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join(''))
      setResult(await scanWithVirusTotal(file, controller.signal, () => setStep('waiting')))
      setStep('done')
    } catch (e) {
      if (controller.signal.aborted) return
      setProblem(messageOf(e))
      setStep('idle')
    }
  }

  const report = sha256 && (
    <a
      href={`https://www.virustotal.com/gui/file/${sha256}`}
      target="_blank"
      rel="noopener noreferrer"
      className="font-medium text-primary hover:underline"
    >
      {t('Open the VirusTotal report')}
    </a>
  )
  const flagged = result ? result.malicious + result.suspicious : 0

  return (
    <section aria-labelledby="virus-scan" className="space-y-3 border-t border-border pt-4">
      <h3 id="virus-scan" className="text-sm font-medium text-foreground">
        {t('Scan with VirusTotal (optional)')}
      </h3>
      {step === 'done' && result ? (
        <>
          <p role="status" className={flagged ? 'text-sm font-medium text-destructive' : 'text-sm text-foreground'}>
            {flagged
              ? t('{0} of {1} security vendors flagged this file. Don’t open it unless you’re sure it’s safe.', flagged, flagged + result.harmless + result.undetected)
              : t('None of {0} security vendors flagged this file. That doesn’t prove it’s safe, so only open it if you trust the sender.', result.harmless + result.undetected)}
          </p>
          {report}
        </>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            {t('This uploads the file to VirusTotal, a Google service that checks it with many antivirus programs. VirusTotal keeps the file and can share it with security companies and its users, so don’t scan private files.')}
          </p>
          <label className="flex items-start gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={agreed}
              disabled={step !== 'idle'}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 accent-primary"
            />
            {t('I understand that VirusTotal will keep this file')}
          </label>
          {step === 'idle' ? (
            <button type="button" className={btnSecondary} disabled={!agreed} onClick={scan}>
              {t('Scan file')}
            </button>
          ) : (
            <p role="status" className="text-sm text-muted-foreground">
              {step === 'sending' ? t('Sending the file to VirusTotal…') : t('VirusTotal is scanning the file. This can take a few minutes…')}
            </p>
          )}
          {step === 'waiting' && report}
        </>
      )}
      {problem && <Problem text={problem} />}
    </section>
  )
}

const REASONS = [
  ['malware', 'It has a virus or harmful software'],
  ['illegal', 'It’s illegal or abusive'],
  ['copyright', 'It breaks copyright'],
  ['other', 'Something else'],
] as const

function Report({ link }: { link: StoredLink }) {
  const t = useT()
  const [reason, setReason] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [problem, setProblem] = useState('')

  async function send() {
    if (!reason) return
    setState('sending')
    setProblem('')
    try {
      await reportFile(link, reason)
      setState('sent')
    } catch (e) {
      setState('idle')
      setProblem(messageOf(e))
    }
  }

  if (state === 'sent') {
    return (
      <p role="status" className="text-sm text-muted-foreground">
        {t('Thanks. The report was sent, and files with several reports are blocked until they’re checked.')}
      </p>
    )
  }
  return (
    <details className="text-sm">
      <summary className="cursor-pointer text-muted-foreground hover:text-foreground">{t('Report this file')}</summary>
      <fieldset className="mt-3 space-y-2">
        <legend className="font-medium text-foreground">{t('What’s wrong with it?')}</legend>
        {REASONS.map(([value, label]) => (
          <label key={value} className="flex items-center gap-2 text-foreground">
            <input type="radio" name="report" value={value} checked={reason === value} onChange={() => setReason(value)} className="accent-primary" />
            {t(label)}
          </label>
        ))}
        <button type="button" className={btnSecondary} disabled={!reason || state === 'sending'} onClick={send}>
          {t('Send report')}
        </button>
      </fieldset>
      {problem && <Problem text={problem} />}
    </details>
  )
}

export function StoredReceiver({ link, onSendInstead }: { link: StoredLink; onSendInstead: () => void }) {
  const t = useT()
  const date = useDate()
  const [file, setFile] = useState<StoredFile | null>(null)
  const [step, setStep] = useState<'loading' | 'ready' | 'downloading' | 'saved'>('loading')
  const [received, setReceived] = useState(0)
  const [download, setDownload] = useState('')
  const [saved, setSaved] = useState<Blob | null>(null)
  const [problem, setProblem] = useState('')
  const running = useRef<AbortController | null>(null)
  const url = useRef('')

  useAskBeforeLeaving(step === 'downloading')

  useEffect(() => {
    let current = true
    fileInfo(link).then(
      (found) => {
        if (!current) return
        setFile(found)
        setStep('ready')
      },
      (e) => {
        if (!current) return
        setProblem(messageOf(e))
        setStep('ready')
      },
    )
    return () => {
      current = false
      running.current?.abort()
      if (url.current) URL.revokeObjectURL(url.current)
    }
  }, [link])

  async function start(found: StoredFile) {
    const controller = new AbortController()
    running.current = controller
    setProblem('')
    setReceived(0)
    setStep('downloading')
    let shown = 0
    try {
      const blob = await downloadFile(
        link,
        found,
        (bytes) => {
          if (performance.now() - shown < 200 && bytes < found.size) return
          shown = performance.now()
          setReceived(bytes)
        },
        controller.signal,
      )
      url.current = URL.createObjectURL(blob)
      setDownload(url.current)
      setSaved(blob)
      setStep('saved')
    } catch (e) {
      if (controller.signal.aborted) {
        setStep('ready')
        return
      }
      setProblem(messageOf(e))
      setStep('ready')
    }
  }

  return (
    <div className="space-y-5">
      <div className="space-y-4 rounded-lg border border-border p-5">
        <h2 className="text-lg font-semibold text-foreground">
          {step === 'saved' ? t('You have the file') : t('Someone shared a file with you')}
        </h2>
        {step === 'loading' && (
          <p role="status" className="text-sm text-muted-foreground">
            {t('Loading…')}
          </p>
        )}
        {file && (
          <p className="text-sm break-words text-foreground">
            <span className="font-medium">{file.name}</span> · {formatBytes(file.size)}
          </p>
        )}
        {file && step === 'ready' && (
          <>
            <p className="text-sm text-muted-foreground">
              {t('Available until {0}.', date(file.expiresAt))}{' '}
              {t("This site can't check files for viruses. Only save and open it if you trust the sender and were expecting it.")}
            </p>
            <button type="button" className={btnPrimary} onClick={() => start(file)}>
              {t('Download')}
            </button>
          </>
        )}
        {file && step === 'downloading' && (
          <>
            <Progress done={received} total={file.size} label={t('Downloading…')} />
            <button type="button" className={btnSecondary} onClick={() => running.current?.abort()}>
              {t('Cancel')}
            </button>
          </>
        )}
        {file && step === 'saved' && (
          <>
            <p role="status" className="text-sm text-muted-foreground">
              {t('It has been downloaded and checked. Save it before you close this page.')}
            </p>
            <a href={download} download={file.name} className={btnPrimary}>
              {t('Save file')}
            </a>
            {saved && <VirusScan file={saved} />}
          </>
        )}
        {problem && <Problem text={problem} />}
        {file && step !== 'downloading' && <Report link={link} />}
      </div>
      {step !== 'downloading' && (
        <button type="button" className={btnSecondary} onClick={onSendInstead}>
          {t('Share a file instead')}
        </button>
      )}
    </div>
  )
}
