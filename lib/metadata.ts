/**
 * Finds and removes hidden data in JPEG, PNG and WebP images. Only parts
 * that are needed to show the picture are kept, so unknown data goes too.
 * The picture data itself is copied, never saved again. PDFs are handled in
 * lib/pdf-metadata.ts. Pure, so it can be tested on its own.
 */

export type MetadataGroup = 'location' | 'camera' | 'date' | 'text' | 'software' | 'other'

export interface MetadataItem {
  group: MetadataGroup
  /** English text to translate, or a name from the file itself. */
  label: string
  value: string
}

export interface Inspection {
  items: MetadataItem[]
  /** How the picture must be turned, from 2 to 8, or 1 for not at all. */
  orientation: number
}

export class MetadataError extends Error {}

const DAMAGED = 'This file could not be read. It may be damaged.'
/** The value shown when something is there but can't be shown as text. */
export const FOUND = 'Found'
const MAX_VALUE = 500
const MAX_INFLATED = 1024 * 1024

export type ImageFormat = 'jpeg' | 'png' | 'webp'

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]

function ascii(b: Uint8Array, start: number, length: number): string {
  return String.fromCharCode(...b.subarray(start, start + length))
}

/** Looks at the contents, because file names can be wrong. */
export function detectImage(b: Uint8Array): ImageFormat | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpeg'
  if (PNG_SIGNATURE.every((x, i) => b[i] === x)) return 'png'
  if (ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 4) === 'WEBP') return 'webp'
  return null
}

function view(b: Uint8Array): DataView {
  return new DataView(b.buffer, b.byteOffset, b.byteLength)
}

function join(parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((sum, p) => sum + p.length, 0))
  let at = 0
  for (const part of parts) {
    out.set(part, at)
    at += part.length
  }
  return out
}

function decode(b: Uint8Array): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(b)
  } catch {
    return new TextDecoder('latin1').decode(b)
  }
}

/** Text that is safe and short enough to show. */
export function tidy(text: string): string {
  const clean = text
    .replace(/\0+$/, '')
    .replace(/[\0-\x08\x0b-\x1f\x7f]/g, ' ')
    .trim()
  return clean.length > MAX_VALUE ? `${clean.slice(0, MAX_VALUE)}…` : clean
}

class Items {
  list: MetadataItem[] = []
  add(group: MetadataGroup, label: string, value: string) {
    const text = tidy(value)
    if (text) this.list.push({ group, label, value: text })
  }
}

// ---- EXIF ----

const EXIF_TAGS: Record<number, [MetadataGroup, string]> = {
  0x010e: ['text', 'Description'],
  0x010f: ['camera', 'Camera brand'],
  0x0110: ['camera', 'Camera model'],
  0x0131: ['software', 'Software'],
  0x0132: ['date', 'Date changed'],
  0x013b: ['text', 'Author'],
  0x013c: ['software', 'Computer'],
  0x8298: ['text', 'Copyright'],
  0x829a: ['camera', 'Exposure time'],
  0x829d: ['camera', 'Aperture'],
  0x8827: ['camera', 'ISO'],
  0x9003: ['date', 'Date taken'],
  0x9004: ['date', 'Date digitized'],
  0x9010: ['date', 'Time zone'],
  0x9011: ['date', 'Time zone'],
  0x920a: ['camera', 'Focal length'],
  0x927c: ['camera', 'Camera maker data'],
  0x9286: ['text', 'Comment'],
  0x9c9b: ['text', 'Title'],
  0x9c9c: ['text', 'Comment'],
  0x9c9d: ['text', 'Author'],
  0x9c9e: ['text', 'Keywords'],
  0x9c9f: ['text', 'Subject'],
  0xa420: ['other', 'Image ID'],
  0xa430: ['text', 'Camera owner'],
  0xa431: ['camera', 'Camera serial number'],
  0xa433: ['camera', 'Lens brand'],
  0xa434: ['camera', 'Lens'],
  0xa435: ['camera', 'Lens serial number'],
}
const ORIENTATION = 0x0112
const TYPE_SIZES = [0, 1, 1, 2, 4, 8, 1, 1, 2, 4, 8, 4, 8]

/** Just the rotation setting: the smallest possible EXIF data. */
function orientationExif(orientation: number): Uint8Array {
  return Uint8Array.from([
    0x4d, 0x4d, 0, 0x2a, 0, 0, 0, 8, // big-endian, first list at 8
    0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, orientation, 0, 0, // one entry
    0, 0, 0, 0, // no more lists
  ])
}

function readExif(exif: Uint8Array, items: Items): number {
  // Some files repeat the JPEG label before the data.
  const b = ascii(exif, 0, 6) === 'Exif\0\0' ? exif.subarray(6) : exif
  const before = items.list.length
  let orientation = 1
  let others = 0
  try {
    const data = view(b)
    const order = ascii(b, 0, 2)
    if (order !== 'II' && order !== 'MM') throw new Error('not EXIF')
    const little = order === 'II'
    const u16 = (at: number) => data.getUint16(at, little)
    const u32 = (at: number) => data.getUint32(at, little)
    const seen = new Set<number>()

    interface Entry {
      tag: number
      type: number
      count: number
      at: number
      size: number
    }
    const entries = (start: number): { list: Entry[]; next: number } => {
      if (start === 0 || seen.has(start) || start + 2 > b.length) return { list: [], next: 0 }
      seen.add(start)
      const count = u16(start)
      const list: Entry[] = []
      for (let i = 0; i < count; i++) {
        const at = start + 2 + i * 12
        if (at + 12 > b.length) return { list, next: 0 }
        const type = u16(at + 2)
        const n = u32(at + 4)
        const size = (TYPE_SIZES[type] ?? 0) * n
        const value = size > 4 ? u32(at + 8) : at + 8
        if (size === 0 || value + size > b.length) others++
        else list.push({ tag: u16(at), type, count: n, at: value, size })
      }
      const end = start + 2 + count * 12
      return { list, next: end + 4 <= b.length ? u32(end) : 0 }
    }
    const numbers = (e: Entry): number[] => {
      const out: number[] = []
      for (let i = 0; i < Math.min(e.count, 8); i++) {
        const at = e.at + i * TYPE_SIZES[e.type]
        if (e.type === 3) out.push(u16(at))
        else if (e.type === 4) out.push(u32(at))
        else if (e.type === 5) out.push(u32(at) / u32(at + 4))
        else if (e.type === 10) out.push(data.getInt32(at, little) / data.getInt32(at + 4, little))
        else out.push(b[at])
      }
      return out
    }
    const text = (e: Entry): string => {
      const raw = b.subarray(e.at, e.at + e.size)
      // Windows stores its own fields as UTF-16.
      if (e.tag >= 0x9c9b && e.tag <= 0x9c9f) return new TextDecoder('utf-16le').decode(raw)
      if (e.tag === 0x9286) {
        const body = raw.subarray(8)
        return ascii(raw, 0, 7) === 'UNICODE'
          ? new TextDecoder(little ? 'utf-16le' : 'utf-16be').decode(body)
          : decode(body)
      }
      if (e.type === 2 || e.type === 7) return decode(raw)
      const round = (n: number) => String(Math.round(n * 100) / 100)
      const [n] = numbers(e)
      if (!Number.isFinite(n)) return ''
      if (e.tag === 0x829a) return n > 0 && n < 1 ? `1/${Math.round(1 / n)} s` : `${round(n)} s`
      if (e.tag === 0x829d) return `f/${round(n)}`
      if (e.tag === 0x920a) return `${round(n)} mm`
      return numbers(e).map(round).join(', ')
    }

    const readGps = (start: number) => {
      const { list } = entries(start)
      if (list.length === 0) return
      const find = (tag: number) => list.find((e) => e.tag === tag)
      const coordinate = (refTag: number, tag: number, negative: string) => {
        const ref = find(refTag)
        const value = find(tag)
        if (!value || value.type !== 5) return null
        const [degrees, minutes = 0, seconds = 0] = numbers(value)
        const n = degrees + (minutes || 0) / 60 + (seconds || 0) / 3600
        if (!Number.isFinite(n)) return null
        return (ref && ascii(b, ref.at, 1).toUpperCase() === negative ? -n : n).toFixed(6)
      }
      const latitude = coordinate(1, 2, 'S')
      const longitude = coordinate(3, 4, 'W')
      if (latitude && longitude) {
        items.add('location', 'GPS coordinates', `${latitude}, ${longitude}`)
      }
      const altitude = find(6)
      const [height] = altitude ? numbers(altitude) : [NaN]
      if (Number.isFinite(height)) {
        const below = find(5) && b[find(5)!.at] === 1
        items.add('location', 'Altitude', `${below ? '-' : ''}${Math.round(height)} m`)
      }
      const date = find(0x1d)
      if (date) items.add('date', 'GPS date', text(date))
      if (!(latitude && longitude)) items.add('location', 'Other GPS data', FOUND)
    }

    const readList = (start: number, isFirst: boolean): number => {
      const { list, next } = entries(start)
      for (const e of list) {
        const known = EXIF_TAGS[e.tag]
        if (e.tag === 0x8769 || e.tag === 0xa005) readList(u32(e.at), false)
        else if (e.tag === 0x8825) readGps(u32(e.at))
        else if (e.tag === ORIENTATION && isFirst) {
          const [n] = numbers(e)
          if (n >= 2 && n <= 8) orientation = n
        } else if (e.tag === 0x02bc) readXmp(decode(b.subarray(e.at, e.at + e.size)), items)
        else if (e.tag === 0x927c) items.add('camera', known[1], FOUND)
        else if (known) items.add(known[0], known[1], text(e))
        else others++
      }
      return next
    }
    const second = readList(u32(4), true)
    if (second) {
      items.add('other', 'Hidden small copy of the photo', FOUND)
      readList(second, false)
    }
  } catch {
    others++
  }
  if (others > 0) items.add('other', 'Other EXIF entries', String(others))
  // Nothing but the rotation setting should be this short.
  else if (items.list.length === before && b.length > orientationExif(1).length) {
    items.add('other', 'Other EXIF entries', FOUND)
  }
  return orientation
}

// ---- XMP and IPTC ----

const XMP_SKIP =
  /^((xmlns|rdf|x|xml):|tiff:(Orientation|ImageWidth|ImageLength|XResolution|YResolution|ResolutionUnit)$|exif:(PixelXDimension|PixelYDimension|ColorSpace)$)/

function xmpGroup(name: string): MetadataGroup {
  if (/gps|location|city|country|state|sublocation/i.test(name)) return 'location'
  if (/date|time/i.test(name)) return 'date'
  if (/tool|software|producer/i.test(name)) return 'software'
  if (/^(dc|photoshop|Iptc4xmp\w*):/.test(name)) return 'text'
  return 'other'
}

/** Lists XMP values. It is read as plain text, so nothing in it can run. */
export function readXmp(source: string, items: { add: Items['add'] }) {
  const xml = source.slice(0, MAX_INFLATED)
  const unescape = (s: string) =>
    s.replace(/&(lt|gt|quot|apos|amp);/g, (_, n: string) =>
      ({ lt: '<', gt: '>', quot: '"', apos: "'", amp: '&' })[n as 'lt'],
    )
  let found = 0
  const add = (name: string, value: string) => {
    const text = unescape(value).trim()
    if (!text || XMP_SKIP.test(name) || found >= 40) return
    found++
    items.add(xmpGroup(name), name, text)
  }
  for (const [, name, a, b] of xml.matchAll(/\s([\w-]+:[\w-]+)\s*=\s*(?:"([^"<]*)"|'([^'<]*)')/g)) {
    add(name, a ?? b)
  }
  // Lists such as <dc:creator><rdf:Seq><rdf:li>Name</rdf:li></rdf:Seq></dc:creator>
  let parent = ''
  for (const [, close, name, value] of xml.matchAll(/<(\/?)([\w-]+:[\w-]+)[^<>]*>([^<]*)/g)) {
    if (close) continue
    if (!name.startsWith('rdf:')) parent = name
    if (name === 'rdf:li' || !name.startsWith('rdf:')) add(name === 'rdf:li' ? parent : name, value)
  }
  if (found === 0) items.add('other', 'XMP data', FOUND)
}

const IPTC_TAGS: Record<number, [MetadataGroup, string]> = {
  5: ['text', 'Title'],
  25: ['text', 'Keywords'],
  55: ['date', 'Date taken'],
  80: ['text', 'Author'],
  90: ['location', 'City'],
  92: ['location', 'Place'],
  95: ['location', 'State or region'],
  101: ['location', 'Country'],
  105: ['text', 'Headline'],
  110: ['text', 'Credit'],
  115: ['text', 'Source'],
  116: ['text', 'Copyright'],
  120: ['text', 'Description'],
  122: ['text', 'Description writer'],
}

function readPhotoshop(b: Uint8Array, items: Items) {
  const before = items.list.length
  // The fields inside can be found without reading the blocks around them.
  for (let at = 0; at + 5 <= b.length; at++) {
    if (b[at] !== 0x1c || b[at + 1] !== 2) continue
    const size = (b[at + 3] << 8) | b[at + 4]
    const known = IPTC_TAGS[b[at + 2]]
    if (size > 0x7fff || at + 5 + size > b.length) continue
    if (known) items.add(known[0], known[1], decode(b.subarray(at + 5, at + 5 + size)))
    at += 4 + size
  }
  if (items.list.length === before) items.add('other', 'Photoshop data', FOUND)
}

// ---- JPEG ----

interface JpegPart {
  marker: number
  bytes: Uint8Array
  /** What is inside, after the marker and length. */
  body: Uint8Array
}

function jpegParts(b: Uint8Array): { parts: JpegPart[]; extra: number } {
  const parts: JpegPart[] = []
  let at = 2
  let sawPicture = false
  while (at < b.length) {
    if (b[at] !== 0xff) throw new MetadataError(DAMAGED)
    while (b[at + 1] === 0xff) at++ // optional padding
    const marker = b[at + 1]
    if (marker === 0xd9) {
      if (!sawPicture) throw new MetadataError(DAMAGED)
      // Blank padding after the end is harmless, and common inside PDFs.
      const rest = b.subarray(at + 2)
      const blank = rest.every((x) => x === 0 || x === 0x0a || x === 0x0d)
      return { parts, extra: blank ? 0 : rest.length }
    }
    if (at + 4 > b.length || marker === 0 || marker === 0xd8) throw new MetadataError(DAMAGED)
    const size = (b[at + 2] << 8) | b[at + 3]
    let end = at + 2 + size
    if (size < 2 || end > b.length) throw new MetadataError(DAMAGED)
    const body = b.subarray(at + 4, end)
    if (marker === 0xda) {
      // Picture data follows, up to the next real marker.
      sawPicture = true
      while (end + 1 < b.length) {
        const next = b[end + 1]
        if (b[end] === 0xff && next !== 0 && next !== 0xff && !(next >= 0xd0 && next <= 0xd7)) break
        end++
      }
    }
    parts.push({ marker, bytes: b.subarray(at, end), body })
    at = end
  }
  throw new MetadataError(DAMAGED) // The end marker is missing.
}

const startsWith = (b: Uint8Array, text: string) => ascii(b, 0, text.length) === text

/** Color information that changes how the picture looks. */
function isJpegColor({ marker, body }: JpegPart): boolean {
  return (
    (marker === 0xe2 && startsWith(body, 'ICC_PROFILE\0')) ||
    (marker === 0xee && startsWith(body, 'Adobe'))
  )
}

const isJfif = (p: JpegPart) =>
  p.marker === 0xe0 && startsWith(p.body, 'JFIF\0') && p.body.length >= 14

function isJpegExtra(part: JpegPart): boolean {
  const { marker } = part
  return ((marker >= 0xe0 && marker <= 0xef) || marker === 0xfe) && !isJpegColor(part)
}

function inspectJpeg(b: Uint8Array): Inspection {
  const items = new Items()
  let orientation = 1
  const { parts, extra } = jpegParts(b)
  for (const part of parts) {
    const { marker, body } = part
    if (!isJpegExtra(part)) continue
    if (isJfif(part)) {
      if (body.length > 14) items.add('other', 'Hidden small copy of the photo', FOUND)
    } else if (marker === 0xe1 && startsWith(body, 'Exif\0\0')) {
      const found = readExif(body.subarray(6), items)
      if (orientation === 1) orientation = found
    } else if (marker === 0xe1 && startsWith(body, 'http://ns.adobe.com/xap/1.0/\0')) {
      readXmp(decode(body.subarray(29)), items)
    } else if (marker === 0xe1 && startsWith(body, 'http://ns.adobe.com/xmp/extension/')) {
      items.add('other', 'More XMP data', FOUND)
    } else if (marker === 0xed && startsWith(body, 'Photoshop 3.0\0')) {
      readPhotoshop(body.subarray(14), items)
    } else if (marker === 0xeb) {
      items.add('other', 'Content history (may say if AI was used)', FOUND)
    } else if (marker === 0xfe) {
      items.add('text', 'Comment', decode(body) || FOUND)
    } else {
      items.add('other', 'Other hidden data', FOUND)
    }
  }
  if (extra > 0) {
    items.add('other', 'Extra data after the photo (may include a video or another photo)', FOUND)
  }
  return { items: items.list, orientation }
}

function cleanJpeg(b: Uint8Array, orientation: number): Uint8Array {
  const { parts } = jpegParts(b)
  const out: Uint8Array[] = [b.subarray(0, 2)]
  const jfif = parts.find(isJfif)
  if (jfif) {
    // The fixed part, without the small copy of the photo that can follow it.
    const fixed = jfif.body.slice(0, 14)
    fixed[12] = fixed[13] = 0
    out.push(Uint8Array.of(0xff, 0xe0, 0, 16), fixed)
  }
  if (orientation > 1) {
    const exif = orientationExif(orientation)
    out.push(
      Uint8Array.of(0xff, 0xe1, 0, 8 + exif.length),
      Uint8Array.from('Exif\0\0', (c) => c.charCodeAt(0)),
      exif,
    )
  }
  for (const part of parts) if (!isJpegExtra(part)) out.push(part.bytes)
  out.push(Uint8Array.of(0xff, 0xd9))
  return join(out)
}

/** Cleans a JPEG inside a PDF, where the rotation setting isn't used. */
export function cleanEmbeddedJpeg(b: Uint8Array): Uint8Array {
  return cleanJpeg(b, 1)
}

export function inspectEmbeddedJpeg(b: Uint8Array): MetadataItem[] {
  const { items, orientation } = inspectJpeg(b)
  return orientation > 1 && items.length === 0
    ? [{ group: 'other', label: 'Other EXIF entries', value: FOUND }]
    : items
}

// ---- PNG ----

interface Chunk {
  type: string
  bytes: Uint8Array
  body: Uint8Array
}

const PNG_KEEP = new Set(
  'IHDR PLTE IDAT IEND tRNS cHRM gAMA iCCP sBIT sRGB bKGD hIST pHYs sPLT cICP mDCV cLLI acTL fcTL fdAT'.split(
    ' ',
  ),
)

function pngChunks(b: Uint8Array): { chunks: Chunk[]; extra: number } {
  const data = view(b)
  const chunks: Chunk[] = []
  let at = 8
  while (at + 12 <= b.length) {
    const size = data.getUint32(at)
    const end = at + 12 + size
    const type = ascii(b, at + 4, 4)
    if (end > b.length || !/^[A-Za-z]{4}$/.test(type)) throw new MetadataError(DAMAGED)
    chunks.push({ type, bytes: b.subarray(at, end), body: b.subarray(at + 8, end - 4) })
    at = end
    if (type === 'IEND') {
      if (chunks[0].type !== 'IHDR') break
      return { chunks, extra: b.length - at }
    }
  }
  throw new MetadataError(DAMAGED)
}

function crc32(b: Uint8Array): number {
  let crc = ~0
  for (const byte of b) {
    crc ^= byte
    for (let k = 0; k < 8; k++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
  }
  return ~crc >>> 0
}

/** Opens compressed text. The size limit stops tiny files from filling memory. */
async function inflate(b: Uint8Array): Promise<string> {
  try {
    const stream = new Blob([b as BlobPart]).stream().pipeThrough(new DecompressionStream('deflate'))
    const reader = stream.getReader()
    const parts: Uint8Array[] = []
    let size = 0
    while (size < MAX_INFLATED) {
      const { done, value } = await reader.read()
      if (done) break
      parts.push(value)
      size += value.length
    }
    void reader.cancel().catch(() => {})
    return decode(join(parts).subarray(0, MAX_INFLATED))
  } catch {
    return FOUND
  }
}

/** The name and text of a PNG text chunk. */
async function pngText({ type, body }: Chunk): Promise<[string, string]> {
  const nameEnd = Math.max(0, body.indexOf(0))
  const name = decode(body.subarray(0, nameEnd))
  if (type === 'tEXt') return [name, decode(body.subarray(nameEnd + 1))]
  if (type === 'zTXt') return [name, await inflate(body.subarray(nameEnd + 2))]
  const compressed = body[nameEnd + 1] === 1
  const languageEnd = body.indexOf(0, nameEnd + 3)
  const translatedEnd = body.indexOf(0, languageEnd + 1)
  if (languageEnd < 0 || translatedEnd < 0) return [name, FOUND]
  const text = body.subarray(translatedEnd + 1)
  return [name, compressed ? await inflate(text) : decode(text)]
}

async function inspectPng(b: Uint8Array): Promise<Inspection> {
  const items = new Items()
  let orientation = 1
  const { chunks, extra } = pngChunks(b)
  for (const chunk of chunks) {
    const { type, body } = chunk
    if (PNG_KEEP.has(type)) continue
    if (type === 'eXIf') orientation = readExif(body, items)
    else if (type === 'tIME' && body.length >= 7) {
      const [month, day, hour, minute] = [...body.subarray(2, 6)].map((n) =>
        String(n).padStart(2, '0'),
      )
      items.add('date', 'Date changed', `${view(body).getUint16(0)}-${month}-${day} ${hour}:${minute}`)
    } else if (type === 'tEXt' || type === 'zTXt' || type === 'iTXt') {
      const [name, text] = await pngText(chunk)
      if (name === 'XML:com.adobe.xmp') readXmp(text, items)
      else if (/^(parameters|prompt|workflow|invokeai_metadata|sd-metadata)$/i.test(name)) {
        items.add('text', 'AI image details, such as the prompt', text || FOUND)
      } else {
        const group = /date|time/i.test(name) ? 'date' : /software/i.test(name) ? 'software' : 'text'
        items.add(group, tidy(name) || 'Text', text || FOUND)
      }
    } else if (type === 'caBX') {
      items.add('other', 'Content history (may say if AI was used)', FOUND)
    } else items.add('other', 'Other hidden data', type)
  }
  if (extra > 0) {
    items.add('other', 'Extra data after the photo (may include a video or another photo)', FOUND)
  }
  return { items: items.list, orientation }
}

function cleanPng(b: Uint8Array, orientation: number): Uint8Array {
  const out: Uint8Array[] = [b.subarray(0, 8)]
  for (const { type, bytes } of pngChunks(b).chunks) {
    if (!PNG_KEEP.has(type)) continue
    out.push(bytes)
    if (type === 'IHDR' && orientation > 1) {
      const body = join([
        Uint8Array.from('eXIf', (c) => c.charCodeAt(0)),
        orientationExif(orientation),
      ])
      const chunk = new Uint8Array(body.length + 8)
      view(chunk).setUint32(0, body.length - 4)
      chunk.set(body, 4)
      view(chunk).setUint32(chunk.length - 4, crc32(body))
      out.push(chunk)
    }
  }
  return join(out)
}

// ---- WebP ----

const WEBP_KEEP = new Set(['VP8X', 'VP8 ', 'VP8L', 'ALPH', 'ANIM', 'ANMF', 'ICCP'])
const FRAME_KEEP = new Set(['VP8 ', 'VP8L', 'ALPH'])
const HAS_EXIF = 0x08
const HAS_XMP = 0x04

function riffChunks(b: Uint8Array, start: number, end: number): Chunk[] {
  const data = view(b)
  const chunks: Chunk[] = []
  let at = start
  while (at + 8 <= end) {
    const size = data.getUint32(at + 4, true)
    const bodyEnd = at + 8 + size
    if (bodyEnd > end) throw new MetadataError(DAMAGED)
    // Chunks are padded to an even length. The last padding can be missing.
    const next = Math.min(bodyEnd + (size % 2), end)
    chunks.push({
      type: ascii(b, at, 4),
      bytes: b.subarray(at, next),
      body: b.subarray(at + 8, bodyEnd),
    })
    at = next
  }
  return chunks
}

function webpChunks(b: Uint8Array): { chunks: Chunk[]; extra: number } {
  const end = 8 + view(b).getUint32(4, true)
  if (end > b.length) throw new MetadataError(DAMAGED)
  const chunks = riffChunks(b, 12, end)
  if (!chunks.some((c) => /^(VP8 |VP8L|ANMF)$/.test(c.type))) throw new MetadataError(DAMAGED)
  return { chunks, extra: b.length - end }
}

function makeChunk(type: string, body: Uint8Array): Uint8Array {
  const chunk = new Uint8Array(8 + body.length + (body.length % 2))
  chunk.set(Uint8Array.from(type, (c) => c.charCodeAt(0)))
  view(chunk).setUint32(4, body.length, true)
  chunk.set(body, 8)
  return chunk
}

function inspectWebp(b: Uint8Array): Inspection {
  const items = new Items()
  let orientation = 1
  const { chunks, extra } = webpChunks(b)
  for (const { type, body } of chunks) {
    if (type === 'EXIF') orientation = readExif(body, items)
    else if (type === 'XMP ') readXmp(decode(body), items)
    else if (type === 'C2PA') {
      items.add('other', 'Content history (may say if AI was used)', FOUND)
    } else if (!WEBP_KEEP.has(type)) items.add('other', 'Other hidden data', type)
    else if (
      type === 'ANMF' &&
      riffChunks(body, 16, body.length).some((c) => !FRAME_KEEP.has(c.type))
    ) {
      items.add('other', 'Other hidden data', FOUND)
    }
  }
  if (extra > 0) {
    items.add('other', 'Extra data after the photo (may include a video or another photo)', FOUND)
  }
  return { items: items.list, orientation }
}

function cleanWebp(b: Uint8Array, orientation: number): Uint8Array {
  const { chunks } = webpChunks(b)
  // Only the extended kind of WebP can have a rotation setting.
  const rotate = orientation > 1 && chunks[0].type === 'VP8X'
  const parts: Uint8Array[] = []
  for (const { type, body } of chunks) {
    if (!WEBP_KEEP.has(type)) continue
    if (type === 'VP8X') {
      const header = body.slice()
      header[0] = (header[0] & ~(HAS_EXIF | HAS_XMP)) | (rotate ? HAS_EXIF : 0)
      parts.push(makeChunk(type, header))
    } else if (type === 'ANMF') {
      const frame = riffChunks(body, 16, body.length)
        .filter((c) => FRAME_KEEP.has(c.type))
        .map((c) => makeChunk(c.type, c.body))
      parts.push(makeChunk(type, join([body.subarray(0, 16), ...frame])))
    } else parts.push(makeChunk(type, body))
  }
  if (rotate) parts.push(makeChunk('EXIF', orientationExif(orientation)))
  const out = join([b.slice(0, 12), ...parts])
  view(out).setUint32(4, out.length - 8, true)
  return out
}

// ---- All formats ----

export async function inspectImage(b: Uint8Array, format: ImageFormat): Promise<Inspection> {
  try {
    if (format === 'jpeg') return inspectJpeg(b)
    return format === 'png' ? await inspectPng(b) : inspectWebp(b)
  } catch (error) {
    throw error instanceof MetadataError ? error : new MetadataError(DAMAGED)
  }
}

/** Remove everything that isn't needed to show the picture the right way up. */
export async function cleanImage(b: Uint8Array, format: ImageFormat): Promise<Uint8Array> {
  const { orientation } = await inspectImage(b, format)
  const clean = { jpeg: cleanJpeg, png: cleanPng, webp: cleanWebp }[format]
  return clean(b, orientation)
}
