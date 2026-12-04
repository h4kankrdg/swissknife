'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useT } from '@/components/i18n'
import { CopyButton } from '@/components/copy-button'
import { FilePicker } from '@/components/file-picker'
import { Problem, Progress, StoredReceiver, Uploader } from '@/components/tools/stored-files'
import { readStoredLink } from '@/lib/shared-files'
import {
  LINK_MINUTES,
  MAX_FILE_BYTES,
  MAX_MEMORY_BYTES,
  TransferError,
  connectToSender,
  openLink,
  readLink,
  safeName,
  type Destination,
  type IncomingFile,
  type OpenLink,
  type Person,
  type TransferLink,
} from '@/lib/file-transfer'
import { formatBytes } from '@/lib/format'
import { btnPrimary, btnSecondary, fieldBase } from '@/lib/ui'

interface SaveFileHandle {
  createWritable: () => Promise<{
    write: (data: Blob) => Promise<void>
    close: () => Promise<void>
    abort: () => Promise<void>
  }>
}
type SavePicker = (options: { suggestedName: string }) => Promise<SaveFileHandle>

function watchHash(callback: () => void) {
  window.addEventListener('hashchange', callback)
  return () => window.removeEventListener('hashchange', callback)
}

/** While active, asks before the page closes and tries to keep the screen on. */
function useStayOpen(active: boolean) {
  useEffect(() => {
    if (!active) return
    const ask = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', ask)

    let lock: WakeLockSentinel | undefined
    let over = false
    async function keepScreenOn() {
      if (document.visibilityState !== 'visible') return
      try {
        const next = await navigator.wakeLock.request('screen')
        if (over) void next.release()
        else lock = next
      } catch {
        // Not every browser can, and some refuse when the battery is low.
      }
    }
    // Browsers stop keeping the screen on when the page is hidden.
    document.addEventListener('visibilitychange', keepScreenOn)
    void keepScreenOn()
    return () => {
      over = true
      window.removeEventListener('beforeunload', ask)
      document.removeEventListener('visibilitychange', keepScreenOn)
      void lock?.release()
    }
  }, [active])
}

const messageOf = (e: unknown) =>
  e instanceof TransferError ? e.message : 'Something went wrong. Please try again.'

export function FileTransfer() {
  // The server never sees the part after #, so it's only known in the browser.
  const hash = useSyncExternalStore(watchHash, () => location.hash, () => '')

  if (!globalThis.crypto?.subtle) {
    return <Problem text="Your browser can't encrypt files. Try a recent version of Chrome, Edge, Firefox or Safari." />
  }
  const stored = readStoredLink(hash)
  if (stored) return <StoredReceiver key={hash} link={stored} onSendInstead={() => (location.hash = '')} />
  // Other # addresses on this page aren't links to a file.
  if (!hash.includes('.')) return <Share />
  if (typeof RTCPeerConnection === 'undefined') return <NoDirect />

  const link = readLink(hash)
  if (link) return <Receiver key={hash} link={link} />
  return (
    <div className="space-y-5">
      <Problem text="Part of this link is missing. Ask the sender to copy the whole link again." />
      <SendInstead />
    </div>
  )
}

function NoDirect() {
  return <Problem text="Your browser can't make direct connections. Try a recent version of Chrome, Edge, Firefox or Safari." />
}

/** Uploading is the usual way. Direct sending is for bigger files. */
function Share() {
  const t = useT()
  const [direct, setDirect] = useState(false)
  return (
    <div className="space-y-5">
      <div role="group" aria-label={t('How to share')} className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={!direct} className={direct ? btnSecondary : btnPrimary} onClick={() => setDirect(false)}>
          {t('Upload and get a link')}
        </button>
        <button type="button" aria-pressed={direct} className={direct ? btnPrimary : btnSecondary} onClick={() => setDirect(true)}>
          {t('Send directly')}
        </button>
      </div>
      <p className="text-sm text-muted-foreground">
        {direct
          ? t('For files up to 2 GB. Nothing is stored: the file goes straight to the other person, so you both need to keep this page open.')
          : t('For files up to 100 MB. The link works for 7 days, even after you close this page.')}
      </p>
      {direct ? typeof RTCPeerConnection === 'undefined' ? <NoDirect /> : <Sender /> : <Uploader />}
    </div>
  )
}

function SendInstead() {
  const t = useT()
  return (
    <button type="button" className={btnSecondary} onClick={() => (location.hash = '')}>
      {t('Send a file instead')}
    </button>
  )
}

function Sender() {
  const t = useT()
  const [file, setFile] = useState<File | null>(null)
  const [address, setAddress] = useState('')
  const [people, setPeople] = useState<Person[]>([])
  const [expired, setExpired] = useState(false)
  const [problem, setProblem] = useState('')
  const open = useRef<OpenLink | null>(null)
  /** Changes when a link is closed, so one that's still being made isn't used. */
  const attempt = useRef(0)

  const busy = people.some((p) => p.status === 'sending')
  useStayOpen(!!address && (!expired || busy))

  function stop() {
    attempt.current++
    open.current?.close()
    open.current = null
    setFile(null)
    setAddress('')
    setPeople([])
    setExpired(false)
    setProblem('')
  }

  useEffect(() => {
    // The link can't work once this page has gone.
    const leave = () => {
      if (open.current) stop()
    }
    window.addEventListener('pagehide', leave)
    return () => {
      window.removeEventListener('pagehide', leave)
      // Must use the latest values here, not those from when the page opened.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      attempt.current++
      open.current?.close()
      open.current = null
    }
  }, [])

  async function choose(chosen: File) {
    stop()
    if (chosen.size > MAX_FILE_BYTES) {
      setProblem('This file is too big. The limit is 2 GB.')
      return
    }
    const current = attempt.current
    setFile(chosen)
    try {
      // Folders can be dropped here too, but can't be read as files.
      await chosen.slice(0, 1).arrayBuffer()
    } catch {
      if (current !== attempt.current) return
      setFile(null)
      setProblem("This file couldn't be read. Folders can't be sent, so put the files in a ZIP first.")
      return
    }
    try {
      const made = await openLink(
        chosen,
        (next) => current === attempt.current && setPeople(next),
        (reason) => {
          if (current !== attempt.current) return
          setExpired(true)
          if (reason) setProblem(reason)
        },
      )
      if (current !== attempt.current) {
        made.close()
        return
      }
      open.current = made
      setAddress(location.origin + location.pathname + made.hash)
    } catch (e) {
      if (current !== attempt.current) return
      setFile(null)
      setProblem(messageOf(e))
    }
  }

  if (!file) {
    return (
      <div className="space-y-4">
        <FilePicker
          id="transfer-file"
          label={t('Choose a file to send')}
          hint={t('Any type, up to 2 GB. To send several files, put them in a ZIP first.')}
          accept=""
          onFiles={([chosen]) => choose(chosen)}
        />
        {problem && <Problem text={problem} />}
      </div>
    )
  }

  const status = (person: Person) =>
    ({
      connecting: t('Connecting…'),
      deciding: t('Connected. Waiting for them to save the file.'),
      sending: t('Sending…'),
      done: t('Sent and saved'),
      failed: t('Disconnected'),
    })[person.status]

  return (
    <div className="space-y-5">
      <p className="text-sm break-words text-foreground">
        <span className="font-medium">{safeName(file.name)}</span> · {formatBytes(file.size)}
      </p>

      {!address ? (
        <p role="status" className="text-sm text-muted-foreground">
          {t('Making your link…')}
        </p>
      ) : expired ? (
        <p role="status" className="text-sm font-medium text-foreground">
          {t('This link has closed, so nobody else can use it. Transfers that have already started can still finish.')}
        </p>
      ) : (
        <div>
          <label htmlFor="transfer-link" className="mb-1.5 block text-sm font-medium text-foreground">
            {t('Your link')}
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              id="transfer-link"
              readOnly
              value={address}
              onFocus={(e) => e.target.select()}
              aria-describedby="transfer-help"
              className={`${fieldBase} h-10 min-w-0 flex-1 basis-56 font-mono`}
            />
            <CopyButton value={address} label={t('Copy link')} />
          </div>
          <div id="transfer-help" className="mt-3 space-y-2 text-sm text-muted-foreground">
            <p className="font-medium text-foreground">
              {t('Keep this page open until the file has been saved. On a phone, keep it on the screen too.')}
            </p>
            <p>
              {t('Anyone with the whole link can get the file, so only send it to people you trust. It closes after {0} minutes, or when you close this page.', LINK_MINUTES)}
            </p>
          </div>
        </div>
      )}
      {problem && <Problem text={problem} />}

      {address && (
        <section aria-labelledby="transfer-people">
          <h2 id="transfer-people" className="text-sm font-medium text-foreground">
            {t('People')}
          </h2>
          {people.length === 0 ? (
            <p className="mt-1.5 text-sm text-muted-foreground">
              {expired ? t('Nobody connected.') : t('Waiting for someone to open the link and connect.')}
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-border rounded-lg border border-border">
              {people.map((person, i) => (
                <li key={person.id} className="space-y-2 px-4 py-3">
                  <p className="text-sm text-foreground">
                    <span className="font-medium">{t('Person {0}', i + 1)}</span>
                    {' · '}
                    <span role="status">{status(person)}</span>
                  </p>
                  {person.status === 'sending' && (
                    <Progress done={person.saved} total={file.size} label={t('Person {0}', i + 1)} />
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <button type="button" className={btnSecondary} onClick={stop}>
        {expired && !busy ? t('Send another file') : t('Stop sharing')}
      </button>
    </div>
  )
}

type Step = 'start' | 'connecting' | 'ready' | 'saving' | 'saved'

function Receiver({ link }: { link: TransferLink }) {
  const t = useT()
  const [step, setStep] = useState<Step>('start')
  const [incoming, setIncoming] = useState<IncomingFile | null>(null)
  const [received, setReceived] = useState(0)
  const [download, setDownload] = useState('')
  const [problem, setProblem] = useState('')
  const connection = useRef<AbortController | null>(null)
  const url = useRef('')

  useStayOpen(step === 'saving' || (step === 'saved' && !!download))

  function reset() {
    connection.current?.abort()
    connection.current = null
    if (url.current) URL.revokeObjectURL(url.current)
    url.current = ''
    setStep('start')
    setIncoming(null)
    setReceived(0)
    setDownload('')
    setProblem('')
  }

  useEffect(
    () => () => {
      connection.current?.abort()
      if (url.current) URL.revokeObjectURL(url.current)
    },
    [],
  )

  async function connect() {
    reset()
    const controller = new AbortController()
    connection.current = controller
    setStep('connecting')
    try {
      const file = await connectToSender(link, controller.signal)
      if (controller.signal.aborted) return
      setIncoming(file)
      setStep('ready')
      file.onLost(() => {
        // Once saving starts, save() reports any problems.
        if (controller.signal.aborted) return
        setStep((now) => {
          if (now !== 'ready') return now
          setProblem('The sender has disconnected. Ask them to keep their page open, then try again.')
          return 'start'
        })
      })
    } catch (e) {
      if (controller.signal.aborted) return
      setStep('start')
      setProblem(messageOf(e))
    }
  }

  async function save(file: IncomingFile) {
    const controller = connection.current
    if (!controller) return
    setProblem('')

    let destination: Destination
    const parts: Blob[] = []
    const picker = (window as { showSaveFilePicker?: SavePicker }).showSaveFilePicker
    let onDisk = false
    if (picker) {
      try {
        const handle = await picker.call(window, { suggestedName: file.name })
        const output = await handle.createWritable()
        destination = {
          write: (data) => output.write(data),
          finish: () => output.close(),
          cancel: () => output.abort(),
        }
        onDisk = true
      } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') return // They closed the window.
      }
    }
    if (!onDisk) {
      if (file.size > MAX_MEMORY_BYTES) {
        setProblem("This browser can't save files over 500 MB here. Open the link in Chrome or Edge on a computer.")
        return
      }
      destination = {
        write: async (data) => void parts.push(data),
        finish: async () => {},
        cancel: async () => void parts.splice(0),
      }
    }

    if (controller.signal.aborted) return
    setStep('saving')
    let shown = 0
    try {
      await file.save(destination!, (bytes) => {
        // Updates the page a few times a second at most.
        if (performance.now() - shown < 200 && bytes < file.size) return
        shown = performance.now()
        setReceived(bytes)
      })
      if (controller.signal.aborted) return
      if (!onDisk) {
        // A general type, so the browser saves the file and never opens it here.
        url.current = URL.createObjectURL(new Blob(parts, { type: 'application/octet-stream' }))
        setDownload(url.current)
      }
      setStep('saved')
    } catch (e) {
      if (controller.signal.aborted) return
      setStep('start')
      setIncoming(null)
      setProblem(
        e instanceof TransferError
          ? e.message
          : "The file couldn't be saved. Check that your device has enough space, then try again.",
      )
    }
  }

  return (
    <div className="space-y-5">
      <div className="space-y-4 rounded-lg border border-border p-5">
        <h2 className="text-lg font-semibold text-foreground">
          {step === 'saved' ? t('You have the file') : t('Someone wants to send you a file')}
        </h2>

        {incoming && (
          <p className="text-sm break-words text-foreground">
            <span className="font-medium">{incoming.name}</span> · {formatBytes(incoming.size)}
          </p>
        )}

        {step === 'start' && (
          <>
            <p className="text-sm text-muted-foreground">
              {t('Connect to see its name and size before you save it. The sender may be able to see your IP address, so only connect if you trust them.')}
            </p>
            <button type="button" className={btnPrimary} onClick={connect}>
              {t('Connect')}
            </button>
          </>
        )}

        {step === 'connecting' && (
          <>
            <p role="status" className="text-sm text-muted-foreground">
              {t('Connecting to the sender. This can take up to a minute…')}
            </p>
            <button type="button" className={btnSecondary} onClick={reset}>
              {t('Cancel')}
            </button>
          </>
        )}

        {step === 'ready' && incoming && (
          <>
            <p className="text-sm text-muted-foreground">
              {t("This site can't check files for viruses. Only save and open it if you trust the sender and were expecting it.")}
            </p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={btnPrimary} onClick={() => save(incoming)}>
                {t('Save file')}
              </button>
              <button type="button" className={btnSecondary} onClick={reset}>
                {t('Cancel')}
              </button>
            </div>
          </>
        )}

        {step === 'saving' && incoming && (
          <>
            <Progress done={received} total={incoming.size} label={t('Progress')} />
            <p className="text-sm text-muted-foreground">
              {t('Keep this page open until it finishes. On a phone, keep it on the screen too.')}
            </p>
            <button type="button" className={btnSecondary} onClick={reset}>
              {t('Cancel')}
            </button>
          </>
        )}

        {step === 'saved' && incoming && (
          <>
            <p role="status" className="text-sm text-muted-foreground">
              {download
                ? t('All of it has arrived. Download it before you close this page.')
                : t('It was saved where you chose.')}
            </p>
            {download && (
              <a href={download} download={incoming.name} className={btnPrimary}>
                {t('Download file')}
              </a>
            )}
          </>
        )}

        {problem && <Problem text={problem} />}
      </div>
      {/* Hidden while busy, when a wrong click would lose the file. */}
      {(step === 'start' || step === 'saved') && <SendInstead />}
    </div>
  )
}
