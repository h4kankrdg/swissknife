import {
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFHexString,
  PDFInvalidObject,
  PDFName,
  PDFNumber,
  PDFRawStream,
  PDFRef,
  PDFStream,
  PDFString,
  decodePDFRawStream,
  type PDFObject,
} from 'pdf-lib'
import {
  FOUND,
  MetadataError,
  cleanEmbeddedJpeg,
  inspectEmbeddedJpeg,
  readXmp,
  tidy,
  type MetadataGroup,
  type MetadataItem,
} from './metadata'

export interface PdfInspection {
  items: MetadataItem[]
  /** Any change to a signed PDF makes its signature invalid. */
  signed: boolean
}

const DAMAGED = 'This file could not be read. It may be damaged.'
const INFO: Record<string, [MetadataGroup, string]> = {
  Title: ['text', 'Title'],
  Author: ['text', 'Author'],
  Subject: ['text', 'Subject'],
  Keywords: ['text', 'Keywords'],
  Creator: ['software', 'Created with'],
  Producer: ['software', 'PDF made with'],
  CreationDate: ['date', 'Date created'],
  ModDate: ['date', 'Date changed'],
}
/** Keys that hold hidden details, wherever they are in the PDF. */
const HIDDEN_KEYS = ['Metadata', 'PieceInfo', 'LastModified'].map((key) => PDFName.of(key))

export function looksLikePdf(bytes: Uint8Array): boolean {
  return new TextDecoder('latin1').decode(bytes.subarray(0, 1024)).includes('%PDF-')
}

async function load(bytes: Uint8Array): Promise<PDFDocument> {
  let doc: PDFDocument
  try {
    doc = await PDFDocument.load(bytes, { updateMetadata: false, ignoreEncryption: true })
  } catch {
    throw new MetadataError(DAMAGED)
  }
  if (doc.isEncrypted) {
    throw new MetadataError(
      'This PDF is password-protected. Remove the protection first, then try again.',
    )
  }
  if (!(doc.context.lookup(doc.context.trailerInfo.Root) instanceof PDFDict)) {
    throw new MetadataError(DAMAGED)
  }
  return doc
}

const dictOf = (object: PDFObject | undefined): PDFDict | null =>
  object instanceof PDFStream ? object.dict : object instanceof PDFDict ? object : null

/**
 * Visit everything the PDF uses, starting from `roots`. Returns the numbers
 * of the objects in use. The rest are leftovers, such as older versions.
 */
function walk(
  doc: PDFDocument,
  roots: (PDFObject | undefined)[],
  visit: (dict: PDFDict, object: PDFObject, ref: PDFRef | null) => void,
): Set<PDFRef> {
  const used = new Set<PDFRef>()
  const todo: [PDFObject | undefined, PDFRef | null][] = roots.map((root) => [root, null])
  while (todo.length > 0) {
    const [object, ref] = todo.pop()!
    if (object instanceof PDFRef) {
      if (!used.has(object)) {
        used.add(object)
        todo.push([doc.context.lookup(object), object])
      }
    } else if (object instanceof PDFInvalidObject) {
      // It may use other objects in ways that can't be seen.
      throw new MetadataError(DAMAGED)
    } else if (object instanceof PDFArray) {
      for (const item of object.asArray()) todo.push([item, null])
    } else {
      const dict = dictOf(object)
      if (!dict || !object) continue
      visit(dict, object, ref)
      for (const value of dict.values()) todo.push([value, null])
    }
  }
  return used
}

/** A photo that is stored in the PDF as a normal JPEG. */
function isJpeg(object: PDFObject): object is PDFRawStream {
  if (!(object instanceof PDFRawStream)) return false
  let filter = object.dict.lookup(PDFName.of('Filter'))
  if (filter instanceof PDFArray && filter.size() === 1) filter = filter.lookup(0)
  return filter === PDFName.of('DCTDecode')
}

function xmpText(stream: PDFRawStream): string {
  const size = 1024 * 1024
  // Compressed data could be far bigger than it looks, so it isn't opened.
  if (stream.contents.length > size || stream.dict.has(PDFName.of('Filter'))) return ''
  return new TextDecoder().decode(decodePDFRawStream(stream).decode())
}

export async function inspectPdf(bytes: Uint8Array): Promise<PdfInspection> {
  const doc = await load(bytes)
  const { context } = doc
  const items: MetadataItem[] = []
  const add = (group: MetadataGroup, label: string, value: string) => {
    const text = tidy(value)
    if (text) items.push({ group, label, value: text })
  }

  const info = context.lookup(context.trailerInfo.Info)
  if (info instanceof PDFDict) {
    for (const [key, raw] of info.entries()) {
      const name = key.decodeText()
      const value = context.lookup(raw)
      const text =
        value instanceof PDFString || value instanceof PDFHexString ? value.decodeText() : FOUND
      const [group, label] = INFO[name] ?? ['other', tidy(name)]
      add(group, label, text.replace(/^D:(\d{4})(\d\d)(\d\d)(\d\d)(\d\d).*$/, '$1-$2-$3 $4:$5'))
    }
  }
  if (context.trailerInfo.ID) add('other', 'Document ID', FOUND)

  let signed = false
  let partDetails = 0
  let photos = 0
  const { Root, Info } = context.trailerInfo
  const main = doc.catalog.lookup(PDFName.of('Metadata'))
  if (main instanceof PDFRawStream) {
    const xml = xmpText(main)
    if (xml) readXmp(xml, { add })
    else add('other', 'XMP data', FOUND)
  }
  const used = walk(doc, [Root], (dict, object) => {
    if (dict.has(PDFName.of('ByteRange'))) signed = true
    for (const key of HIDDEN_KEYS) {
      if (dict.has(key) && !(dict === doc.catalog && key === HIDDEN_KEYS[0])) partDetails++
    }
    if (isJpeg(object)) {
      try {
        if (inspectEmbeddedJpeg(object.contents).length > 0) photos++
      } catch {
        // Not a JPEG that can be cleaned, so it stays as it is.
      }
    }
  })
  if (Info instanceof PDFRef) used.add(Info)
  if (partDetails > 0) add('other', 'Details saved with parts of the PDF', String(partDetails))
  if (photos > 0) add('other', 'Photos in the PDF with hidden data', String(photos))
  const leftovers = context
    .enumerateIndirectObjects()
    .filter(([ref, object]) => !used.has(ref) && !isStorageInfo(object)).length
  if (leftovers > 0) {
    add('other', 'Unused parts, which can include deleted content', String(leftovers))
  }
  return { items, signed }
}

/**
 * Only describes how the file was stored, as in PDFs made for fast web
 * viewing. Plain numbers are old section lengths, left over after saving.
 */
function isStorageInfo(object: PDFObject): boolean {
  if (object instanceof PDFNumber) return true
  const dict = dictOf(object)
  const type = String(dict?.get(PDFName.of('Type')))
  return type === '/XRef' || type === '/ObjStm' || !!dict?.has(PDFName.of('Linearized'))
}

/** Pages, forms, links, comments and attachments are kept. */
export async function cleanPdf(bytes: Uint8Array): Promise<Uint8Array> {
  const doc = await load(bytes)
  const { context } = doc
  context.trailerInfo.Info = undefined
  context.trailerInfo.ID = undefined
  const used = walk(doc, [context.trailerInfo.Root], (dict, object, ref) => {
    for (const key of HIDDEN_KEYS) dict.delete(key)
    if (ref && isJpeg(object)) {
      try {
        const contents = cleanEmbeddedJpeg(object.contents)
        context.assign(ref, PDFRawStream.of(object.dict, contents))
      } catch {
        // Not a JPEG that can be cleaned, so it stays as it is.
      }
    }
  })
  for (const [ref] of context.enumerateIndirectObjects()) {
    if (!used.has(ref)) context.delete(ref)
  }
  return doc.save({ addDefaultPage: false, updateFieldAppearances: false })
}
