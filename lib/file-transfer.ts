/*
 * Sends a file straight from one browser to another with WebRTC.
 *
 * The link has an ID and a key after its #, which browsers don't send to
 * websites. The two browsers swap connection details through
 * /api/transfer, encrypted with that key. Those details include the
 * certificates that protect the connection, so the server can't read the
 * details or put itself between the two browsers.
 */

export const LINK_MINUTES = 60
export const MAX_FILE_BYTES = 2 * 1024 ** 3
/** Browsers that can't save straight to disk keep the whole file in memory. */
export const MAX_MEMORY_BYTES = 500 * 1024 ** 2
const MAX_PEOPLE = 5

const ICE: RTCConfiguration = { iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }] }

const MB = 1024 * 1024
const CHUNK = 64 * 1024
/** The most data waiting in the sender's browser. */
const MAX_BUFFERED = 4 * MB
/** The most data sent but not saved yet, so a slow disk doesn't fill the memory. */
const MAX_UNSAVED = 16 * MB

const CONNECT_MS = 30_000
const ANSWER_MS = 60_000

const NO_CONNECTION =
  "The two devices couldn't connect directly. One of the networks may be blocking it. Try another network, such as a different Wi-Fi."
const STOPPED = 'The connection was lost before the file finished.'

/** A problem to show to the user. */
export class TransferError extends Error {}

export interface TransferLink {
  id: string
  key: string
}

export interface Person {
  id: string
  status: 'connecting' | 'deciding' | 'sending' | 'done' | 'failed'
  /** Bytes they have saved. */
  saved: number
}

// --- Links and encryption ---

function toText(bytes: Uint8Array): string {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}

function toBytes(text: string): Uint8Array<ArrayBuffer> {
  const binary = atob(text.replaceAll('-', '+').replaceAll('_', '/'))
  return Uint8Array.from(binary, (c) => c.charCodeAt(0))
}

const random = (length: number) => toText(crypto.getRandomValues(new Uint8Array(length)))

export function makeLink(): TransferLink {
  return { id: random(16), key: random(32) }
}

export const linkHash = ({ id, key }: TransferLink) => `#${id}.${key}`

/** The link from an address's hash, or null if it isn't a complete one. */
export function readLink(hash: string): TransferLink | null {
  const match = /^#([\w-]{22})\.([\w-]{43})$/.exec(hash)
  return match && { id: match[1], key: match[2] }
}

const importKey = (key: string) =>
  crypto.subtle.importKey('raw', toBytes(key), 'AES-GCM', false, ['encrypt', 'decrypt'])

/** What a message is for, so it can't be used in place of another one. */
const purpose = (link: string, request: string, kind: 'offer' | 'answer') =>
  new TextEncoder().encode(`${link}/${request}/${kind}`)

export async function seal(key: CryptoKey, text: string, additionalData: BufferSource): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const data = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData },
    key,
    new TextEncoder().encode(text),
  )
  const all = new Uint8Array(12 + data.byteLength)
  all.set(iv)
  all.set(new Uint8Array(data), 12)
  return toText(all)
}

/** Fails if the text was changed, or made with another key or for another purpose. */
export async function unseal(key: CryptoKey, sealed: string, additionalData: BufferSource): Promise<string> {
  const all = toBytes(sealed)
  const data = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: all.subarray(0, 12), additionalData },
    key,
    all.subarray(12),
  )
  return new TextDecoder().decode(data)
}

/** A safe name. Some hidden characters can make "exe" look like another kind of file. */
export function safeName(name: string): string {
  const clean = name
    .replace(/[\\/:*?"<>|\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, '_')
    .replace(/^[. ]+|[. ]+$/g, '')
  if (clean.length <= 150) return clean || 'file'
  // Keeps the ending, which says what kind of file it is.
  const ending = /\.[^.]{1,20}$/.exec(clean)?.[0] ?? ''
  return clean.slice(0, 150 - ending.length) + ending
}

// --- Server ---

const SERVER_ERRORS: Record<string, string> = {
  gone: 'This link has closed or expired. Ask the sender for a new one.',
  limit: 'Direct sending has reached its limit for now. Please try again tomorrow, or upload the file instead.',
  busy: 'There have been a lot of requests. Please wait a few minutes and try again.',
}
const UNAVAILABLE = "Couldn't reach the server. Check your connection and try again."

class ServerError extends TransferError {
  readonly code: string
  constructor(code: string) {
    super(SERVER_ERRORS[code] ?? UNAVAILABLE)
    this.code = code
  }
}

async function callServer(fields: Record<string, string>, keepalive = false) {
  let code = 'unavailable'
  try {
    const res = await fetch('/api/transfer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fields),
      keepalive,
      signal: AbortSignal.timeout(15_000),
    })
    const body = await res.json()
    if (res.ok) return body
    code = body.error
  } catch {
    // Offline, or the reply wasn't from this site's server.
  }
  throw new ServerError(code)
}

// --- Connections ---

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** The connection's details, once the browser has found the ways to reach it. */
async function finishedDetails(pc: RTCPeerConnection): Promise<string> {
  const finished = new Promise<void>((resolve) => {
    const check = () => {
      if (pc.iceGatheringState === 'complete') resolve()
    }
    pc.addEventListener('icegatheringstatechange', check)
    check()
  })
  // Continues with what it has if Cloudflare doesn't reply. Devices on the
  // same network can often still connect.
  await Promise.race([finished, wait(4000)])
  return pc.localDescription!.sdp
}

type Message =
  | { type: 'file'; name: string; size: number }
  | { type: 'start' }
  | { type: 'saved'; bytes: number }
  | { type: 'end' }
  | { type: 'done' }
  | { type: 'unreadable' }

function tell(channel: RTCDataChannel, message: Message) {
  if (channel.readyState === 'open') channel.send(JSON.stringify(message))
}

function readMessage(data: unknown): Record<string, unknown> {
  try {
    const message = JSON.parse(String(data))
    return typeof message === 'object' && message !== null ? message : {}
  } catch {
    return {}
  }
}

/** Sends the file to one person. */
function serve(
  file: File,
  pc: RTCPeerConnection,
  channel: RTCDataChannel,
  update: (change: Partial<Person>) => void,
) {
  let started = false
  let sent = 0
  let saved = 0
  let wake = () => {}
  channel.binaryType = 'arraybuffer'
  channel.bufferedAmountLowThreshold = MB
  channel.addEventListener('bufferedamountlow', () => wake())
  channel.addEventListener('close', () => wake())

  async function sendFile() {
    const size = Math.min(CHUNK, pc.sctp?.maxMessageSize || CHUNK)
    while (sent < file.size) {
      const block = await file.slice(sent, sent + MB).arrayBuffer()
      for (let at = 0; at < block.byteLength; at += size) {
        while (
          channel.readyState === 'open' &&
          (channel.bufferedAmount > MAX_BUFFERED || sent - saved > MAX_UNSAVED)
        ) {
          await new Promise<void>((resolve) => (wake = resolve))
        }
        if (channel.readyState !== 'open') return
        const part = new Uint8Array(block, at, Math.min(size, block.byteLength - at))
        channel.send(part)
        sent += part.byteLength
      }
    }
    tell(channel, { type: 'end' })
  }

  const open = () => {
    update({ status: 'deciding' })
    tell(channel, { type: 'file', name: file.name.slice(0, 1000), size: file.size })
  }
  if (channel.readyState === 'open') open()
  else channel.addEventListener('open', open)

  channel.addEventListener('message', (event) => {
    const message = readMessage(event.data)
    if (message.type === 'start' && !started) {
      started = true
      update({ status: 'sending' })
      sendFile().catch(() => {
        // Usually the file was moved, deleted or changed after it was chosen.
        tell(channel, { type: 'unreadable' })
        update({ status: 'failed' })
      })
    } else if (message.type === 'saved' && typeof message.bytes === 'number') {
      // Never trusts a number that's lower than before or more than was sent.
      saved = Math.max(saved, Math.min(sent, message.bytes))
      update({ saved })
      wake()
    } else if (message.type === 'done' && started && sent === file.size) {
      update({ status: 'done', saved: file.size })
    }
  })
}

export interface OpenLink {
  hash: string
  /** Closes the link and stops any transfers. */
  close: () => void
}

/**
 * Makes a link and sends the file to people who open it, until the link is
 * closed or expires. Transfers that have already started can still finish.
 */
export async function openLink(
  file: File,
  onPeople: (people: Person[]) => void,
  onExpired: (problem: string | null) => void,
): Promise<OpenLink> {
  const link = makeLink()
  const owner = random(32)
  const key = await importKey(link.key)
  await callServer({ action: 'create', id: link.id, owner })

  const people = new Map<string, Person>()
  const connections = new Map<string, RTCPeerConnection>()
  const seen = new Set<string>()
  const opened = Date.now()
  let closed = false
  let polling = false
  let nextPoll = 0

  function update(id: string, change: Partial<Person>) {
    const person = people.get(id)
    if (closed || !person || person.status === 'failed' || person.status === 'done') return
    people.set(id, { ...person, ...change })
    onPeople([...people.values()])
  }

  function end(id: string) {
    update(id, { status: 'failed' }) // Unless it had already finished.
    connections.get(id)?.close()
    connections.delete(id)
  }

  async function connect(id: string, offer: string) {
    let sdp: string
    try {
      sdp = await unseal(key, offer, purpose(link.id, id, 'offer'))
    } catch {
      return // It wasn't made with this link.
    }
    if (closed) return
    const pc = new RTCPeerConnection(ICE)
    connections.set(id, pc)
    people.set(id, { id, status: 'connecting', saved: 0 })
    onPeople([...people.values()])
    pc.addEventListener('connectionstatechange', () => {
      if (pc.connectionState === 'failed') end(id)
    })
    pc.addEventListener('datachannel', ({ channel }) => {
      channel.addEventListener('close', () => end(id))
      serve(file, pc, channel, (change) => update(id, change))
    })
    try {
      await pc.setRemoteDescription({ type: 'offer', sdp })
      await pc.setLocalDescription(await pc.createAnswer())
      const answer = await seal(key, await finishedDetails(pc), purpose(link.id, id, 'answer'))
      if (closed) return
      await callServer({ action: 'answer', id: link.id, owner, request: id, sealed: answer })
    } catch {
      end(id)
      return
    }
    setTimeout(() => {
      if (people.get(id)?.status === 'connecting') end(id)
    }, CONNECT_MS)
  }

  const ticker = new Worker(new URL('../workers/ticker.ts', import.meta.url), { type: 'module' })
  ticker.addEventListener('message', async () => {
    if (closed || polling || Date.now() < nextPoll) return
    polling = true
    try {
      const { requests } = await callServer({ action: 'poll', id: link.id, owner })
      for (const { request, offer } of requests as { request: string; offer: string }[]) {
        // If too many people are connected, others can still get in when someone finishes.
        if (closed || seen.has(request) || connections.size >= MAX_PEOPLE) continue
        seen.add(request)
        void connect(request, offer)
      }
    } catch (e) {
      // Other problems are often brief, so it tries again.
      const code = e instanceof ServerError ? e.code : ''
      if (!closed && (code === 'gone' || code === 'limit')) {
        ticker.terminate()
        onExpired(code === 'limit' ? SERVER_ERRORS.limit : null)
      }
    }
    // Most people open a link soon after it's sent.
    nextPoll = Date.now() + (Date.now() - opened < 5 * 60_000 ? 2500 : 10_000)
    polling = false
  })

  return {
    hash: linkHash(link),
    close() {
      if (closed) return
      closed = true
      ticker.terminate()
      for (const pc of connections.values()) pc.close()
      connections.clear()
      // Can finish after the page has closed. If it fails, the link expires by itself.
      callServer({ action: 'close', id: link.id, owner }, true).catch(() => {})
    },
  }
}

/** Where a received file is saved. */
export interface Destination {
  write: (data: Blob) => Promise<void>
  finish: () => Promise<void>
  cancel: () => Promise<void>
}

export interface IncomingFile {
  name: string
  size: number
  save: (destination: Destination, onProgress: (bytes: number) => void) => Promise<void>
  /** Called if the sender stops before saving starts. */
  onLost: (callback: () => void) => void
}

/** Connects to the sender and finds out which file it is. `signal` ends the connection. */
export async function connectToSender(link: TransferLink, signal: AbortSignal): Promise<IncomingFile> {
  const key = await importKey(link.key)
  const request = random(16)
  const pc = new RTCPeerConnection(ICE)
  signal.addEventListener('abort', () => pc.close())
  try {
    const channel = pc.createDataChannel('file')
    channel.binaryType = 'arraybuffer'
    const details = new Promise<{ name: string; size: number }>((resolve, reject) => {
      channel.addEventListener('message', (event) => {
        const { type, name, size } = readMessage(event.data)
        if (type !== 'file') return
        if (typeof name === 'string' && Number.isSafeInteger(size) && Number(size) >= 0 && Number(size) <= MAX_FILE_BYTES) {
          resolve({ name: safeName(name), size: Number(size) })
        } else {
          reject(new TransferError(NO_CONNECTION))
        }
      }, { once: true })
      channel.addEventListener('close', () => reject(new TransferError(STOPPED)))
      pc.addEventListener('connectionstatechange', () => {
        if (pc.connectionState === 'failed') reject(new TransferError(NO_CONNECTION))
      })
      signal.addEventListener('abort', () => reject(signal.reason))
    })
    details.catch(() => {}) // It's also awaited below, but could fail before then.

    await pc.setLocalDescription(await pc.createOffer())
    const offer = await seal(key, await finishedDetails(pc), purpose(link.id, request, 'offer'))
    signal.throwIfAborted()
    await callServer({ action: 'request', id: link.id, request, sealed: offer })

    let answer: string | null = null
    for (const start = Date.now(); !answer && Date.now() - start < ANSWER_MS; ) {
      await wait(2000)
      signal.throwIfAborted()
      try {
        answer = (await callServer({ action: 'result', id: link.id, request })).answer
      } catch (e) {
        if (e instanceof ServerError && e.code !== 'unavailable') throw e
      }
    }
    if (!answer) {
      throw new TransferError("The sender isn't answering. Ask them to open the page where they made the link, then try again.")
    }
    let sdp: string
    try {
      sdp = await unseal(key, answer, purpose(link.id, request, 'answer'))
    } catch {
      throw new TransferError("This link doesn't match the sender's. Ask them to copy it again.")
    }
    signal.throwIfAborted()
    await pc.setRemoteDescription({ type: 'answer', sdp })

    const tooLong = wait(CONNECT_MS).then(() => {
      throw new TransferError(NO_CONNECTION)
    })
    tooLong.catch(() => {})
    const file = await Promise.race([details, tooLong])
    return {
      ...file,
      save: (destination, onProgress) => receive(pc, channel, file.size, destination, onProgress, signal),
      onLost: (callback) => {
        if (channel.readyState === 'open') channel.addEventListener('close', callback)
        else callback()
      },
    }
  } catch (e) {
    pc.close()
    throw e
  }
}

function receive(
  pc: RTCPeerConnection,
  channel: RTCDataChannel,
  size: number,
  destination: Destination,
  onProgress: (bytes: number) => void,
  signal: AbortSignal,
): Promise<void> {
  return new Promise((resolve, reject) => {
    let parts: ArrayBuffer[] = []
    let waiting = 0
    let received = 0
    let saved = 0
    /** Everything has arrived, so it no longer matters if the sender leaves. */
    let complete = false
    let over = false
    let saving = Promise.resolve()

    function fail(error: unknown) {
      if (over) return
      over = true
      parts = []
      // Waits for the current write before removing what was saved.
      void saving
        .catch(() => {})
        .then(() => destination.cancel())
        .catch(() => {})
        .then(() => reject(error))
      pc.close()
    }

    function saveParts() {
      const data = new Blob(parts)
      parts = []
      waiting = 0
      saving = saving.then(async () => {
        if (over) return
        await destination.write(data)
        saved += data.size
        if (over) return
        onProgress(saved)
        tell(channel, { type: 'saved', bytes: saved })
      })
      saving.catch(fail)
    }

    const lost = () => {
      if (!complete) fail(new TransferError(STOPPED))
    }
    channel.addEventListener('close', lost)
    pc.addEventListener('connectionstatechange', () => {
      if (pc.connectionState === 'failed') lost()
    })
    // A browser might not report that it closed its own connection.
    signal.addEventListener('abort', () => fail(signal.reason))
    channel.addEventListener('message', ({ data }) => {
      if (over || complete) return
      if (data instanceof ArrayBuffer) {
        parts.push(data)
        waiting += data.byteLength
        received += data.byteLength
        if (received > size) fail(new TransferError(STOPPED))
        else if (waiting >= MB) saveParts()
        return
      }
      const { type } = readMessage(data)
      if (type === 'unreadable') {
        fail(new TransferError("The sender's browser couldn't read the file. Ask them to choose it again and send a new link."))
      } else if (type === 'end') {
        if (received !== size) {
          fail(new TransferError(STOPPED))
          return
        }
        complete = true
        if (waiting) saveParts()
        saving = saving.then(async () => {
          if (over) return
          await destination.finish()
          over = true
          tell(channel, { type: 'done' })
          resolve()
          // Gives the message above time to arrive.
          setTimeout(() => pc.close(), 2000)
        })
        saving.catch(fail)
      }
    })
    if (channel.readyState === 'open') tell(channel, { type: 'start' })
    else fail(new TransferError(STOPPED))
  })
}
