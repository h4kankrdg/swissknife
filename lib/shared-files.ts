import { upload } from '@vercel/blob/client'
import { TransferError, safeName, seal, unseal } from '@/lib/file-transfer'
import {
  MAX_STORED_BYTES,
  PIECE,
  encryptedSize,
  metaCheck,
  pieceCheck,
  pieceIv,
} from '@/lib/shared-file-format'

/*
 * Uploads files to share by link, and downloads them. Files are encrypted
 * here first, with a key that is only in the link (after the #). The server
 * stores them in Vercel Blob for 7 days. See lib/stored-files.ts.
 */

export { MAX_STORED_BYTES }

export interface StoredLink {
  id: string
  key: string
}

/** Uploads from this browser, so they can be deleted later. */
export interface MyUpload {
  id: string
  name: string
  address: string
  owner: string
  expiresAt: string
}

const SAVED = 'swiss-knife-uploads'

function toText(bytes: Uint8Array): string {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}

function toBytes(text: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0))
}

const random = (length: number) => toText(crypto.getRandomValues(new Uint8Array(length)))

const importKey = (key: string) =>
  crypto.subtle.importKey('raw', toBytes(key), 'AES-GCM', false, ['encrypt', 'decrypt'])

export const storedHash = ({ id, key }: StoredLink) => `#f-${id}.${key}`

export function readStoredLink(hash: string): StoredLink | null {
  const match = /^#f-([\w-]{22})\.([\w-]{43})$/.exec(hash)
  return match && { id: match[1], key: match[2] }
}

// --- Server ---

const SERVER_ERRORS: Record<string, string> = {
  gone: 'This file has been deleted or has expired. Ask the person who shared it to upload it again.',
  blocked: 'This file was reported and is waiting to be checked, so it can’t be downloaded right now.',
  limit: 'File sharing has reached its limit for now. Try again later, or use direct sending.',
  full: 'The storage for shared files is full right now. Try again later, or use direct sending.',
  busy: 'There have been a lot of requests. Please wait a few minutes and try again.',
}
const UNAVAILABLE = "Couldn't reach the server. Check your connection and try again."

export class FileServerError extends TransferError {
  readonly code: string
  constructor(code: string) {
    super(SERVER_ERRORS[code] ?? UNAVAILABLE)
    this.code = code
  }
}

async function callServer(fields: Record<string, unknown>) {
  let code = 'unavailable'
  try {
    const res = await fetch('/api/files', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fields),
      signal: AbortSignal.timeout(20_000),
    })
    const body = await res.json()
    if (res.ok) return body
    code = body.error
  } catch {
    // Offline, or the reply wasn't from this site's server.
  }
  throw new FileServerError(code)
}

// --- Saved uploads ---

export function readMyUploads(): MyUpload[] {
  try {
    const list = JSON.parse(localStorage.getItem(SAVED) ?? '[]') as MyUpload[]
    return list.filter((u) => new Date(u.expiresAt) > new Date())
  } catch {
    return []
  }
}

function saveMyUploads(list: MyUpload[]) {
  try {
    localStorage.setItem(SAVED, JSON.stringify(list))
  } catch {
    // Storage can be turned off. The upload still works.
  }
}

// --- Uploading ---

export type UploadStep = { step: 'encrypting' | 'uploading' | 'finishing'; done: number; total: number }

export async function uploadFile(
  file: File,
  onStep: (step: UploadStep) => void,
  signal: AbortSignal,
): Promise<MyUpload> {
  if (file.size > MAX_STORED_BYTES) throw new TransferError('This file is too big to upload. The limit is 100 MB. Use direct sending for bigger files.')
  const link = { id: random(16), key: random(32) }
  const owner = random(32)
  const key = await importKey(link.key)

  const pieces: ArrayBuffer[] = []
  const count = Math.max(1, Math.ceil(file.size / PIECE))
  for (let index = 0; index < count; index++) {
    signal.throwIfAborted()
    onStep({ step: 'encrypting', done: index * PIECE, total: file.size })
    let plain: ArrayBuffer
    try {
      plain = await file.slice(index * PIECE, (index + 1) * PIECE).arrayBuffer()
    } catch {
      throw new TransferError("This file couldn't be read. Folders can't be uploaded, so put the files in a ZIP first.")
    }
    pieces.push(
      await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv: pieceIv(index), additionalData: pieceCheck(link.id, index, index === count - 1) },
        key,
        plain,
      ),
    )
  }
  const data = new Blob(pieces, { type: 'application/octet-stream' })
  const name = safeName(file.name)
  const meta = await seal(key, JSON.stringify({ name, size: file.size }), metaCheck(link.id))

  await callServer({ action: 'reserve', id: link.id, owner, size: data.size, meta })
  signal.throwIfAborted()
  try {
    await upload(`files/${link.id}/data`, data, {
      access: 'public',
      contentType: 'application/octet-stream',
      handleUploadUrl: '/api/files/upload',
      clientPayload: JSON.stringify({ id: link.id, owner }),
      abortSignal: signal,
      onUploadProgress: ({ loaded }) => onStep({ step: 'uploading', done: loaded, total: data.size }),
    })
  } catch (e) {
    signal.throwIfAborted()
    // The reserved space is freed by itself after 30 minutes.
    throw new TransferError("The upload didn't finish. Check your connection and try again.", { cause: e })
  }
  onStep({ step: 'finishing', done: data.size, total: data.size })
  const { expiresAt } = await callServer({ action: 'finish', id: link.id, owner })
  const saved: MyUpload = {
    id: link.id,
    name,
    owner,
    expiresAt,
    address: `${location.origin}${location.pathname}${storedHash(link)}`,
  }
  saveMyUploads([saved, ...readMyUploads().filter((u) => u.id !== saved.id)].slice(0, 20))
  return saved
}

export async function deleteUpload(upload: MyUpload): Promise<void> {
  try {
    await callServer({ action: 'delete', id: upload.id, owner: upload.owner })
  } catch (e) {
    if (!(e instanceof FileServerError && e.code === 'gone')) throw e
  }
  saveMyUploads(readMyUploads().filter((u) => u.id !== upload.id))
}

// --- Downloading ---

export interface StoredFile {
  name: string
  size: number
  expiresAt: string
}

export async function fileInfo(link: StoredLink): Promise<StoredFile> {
  const { meta, expiresAt } = await callServer({ action: 'info', id: link.id })
  try {
    const key = await importKey(link.key)
    const { name, size } = JSON.parse(await unseal(key, meta, metaCheck(link.id)))
    if (typeof name !== 'string' || !Number.isSafeInteger(size) || size < 0 || size > MAX_STORED_BYTES) throw new Error()
    return { name: safeName(name), size, expiresAt }
  } catch {
    throw new TransferError("This link doesn't match the file. Ask the person who shared it to copy the whole link again.")
  }
}

const BROKEN = "The file couldn't be checked, so it may be damaged or changed. Nothing was saved. Try again, or ask for a new link."

/** Downloads and decrypts the file. Returns it ready to save. */
export async function downloadFile(
  link: StoredLink,
  file: StoredFile,
  onProgress: (done: number) => void,
  signal: AbortSignal,
): Promise<Blob> {
  const { url } = await callServer({ action: 'download', id: link.id })
  const key = await importKey(link.key)
  let res: Response
  try {
    res = await fetch(url, { signal })
  } catch (e) {
    signal.throwIfAborted()
    throw new TransferError("The download didn't finish. Check your connection and try again.", { cause: e })
  }
  if (!res.ok || !res.body) throw new TransferError(BROKEN)
  const total = encryptedSize(file.size)
  const count = Math.max(1, Math.ceil(file.size / PIECE))
  const reader = res.body.getReader()
  const plain: ArrayBuffer[] = []
  let waiting = new Uint8Array(0)
  let index = 0
  let received = 0

  async function open(piece: Uint8Array<ArrayBuffer>) {
    if (index >= count) throw new TransferError(BROKEN)
    try {
      plain.push(
        await crypto.subtle.decrypt(
          { name: 'AES-GCM', iv: pieceIv(index), additionalData: pieceCheck(link.id, index, index === count - 1) },
          key,
          piece,
        ),
      )
    } catch {
      throw new TransferError(BROKEN)
    }
    index++
  }

  for (;;) {
    let part
    try {
      part = await reader.read()
    } catch (e) {
      signal.throwIfAborted()
      throw new TransferError("The download didn't finish. Check your connection and try again.", { cause: e })
    }
    if (part.done) break
    received += part.value.byteLength
    if (received > total) throw new TransferError(BROKEN)
    const joined = new Uint8Array(waiting.byteLength + part.value.byteLength)
    joined.set(waiting)
    joined.set(part.value, waiting.byteLength)
    waiting = joined
    // Keeps the last piece until the end, when its size is known.
    while (waiting.byteLength > PIECE + 16) {
      await open(waiting.slice(0, PIECE + 16))
      waiting = waiting.slice(PIECE + 16)
    }
    onProgress(Math.min(file.size, received))
  }
  if (received !== total) throw new TransferError(BROKEN)
  await open(waiting)
  if (index !== count) throw new TransferError(BROKEN)
  return new Blob(plain, { type: 'application/octet-stream' })
}

export async function reportFile(link: StoredLink, reason: string): Promise<void> {
  await callServer({ action: 'report', id: link.id, reason })
}
