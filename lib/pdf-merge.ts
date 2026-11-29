import { PDFDocument } from 'pdf-lib'

export interface PdfInput {
  name: string
  bytes: Uint8Array
}

/** A problem with one specific input file; the message names the file. */
export class PdfFileError extends Error {}

function looksLikePdf(bytes: Uint8Array): boolean {
  // The "%PDF-" header must appear near the start of the file.
  const head = new TextDecoder('latin1').decode(bytes.subarray(0, 1024))
  return head.includes('%PDF-')
}

async function loadPdf({ name, bytes }: PdfInput): Promise<PDFDocument> {
  if (!looksLikePdf(bytes)) {
    throw new PdfFileError(`"${name}" is not a PDF file.`)
  }
  let doc: PDFDocument
  try {
    // Load even if encrypted so we can report that case clearly. (pdf-lib's
    // EncryptedPDFError cannot be detected with instanceof: the library is
    // compiled to ES5, which breaks subclassing Error.)
    doc = await PDFDocument.load(bytes, { updateMetadata: false, ignoreEncryption: true })
  } catch {
    throw new PdfFileError(`"${name}" could not be read. It may be damaged.`)
  }
  if (doc.isEncrypted) {
    throw new PdfFileError(
      `"${name}" is password-protected. Remove the protection first, then try again.`,
    )
  }
  if (doc.getPageCount() === 0) {
    throw new PdfFileError(`"${name}" has no pages.`)
  }
  return doc
}

/** Number of pages, or a PdfFileError explaining why the file cannot be used. */
export async function countPdfPages(input: PdfInput): Promise<number> {
  return (await loadPdf(input)).getPageCount()
}

/** Copy the given pages (zero-based, in that order) into a new PDF. */
export async function extractPdfPages(input: PdfInput, pages: number[]): Promise<Uint8Array> {
  const source = await loadPdf(input)
  const result = await PDFDocument.create()
  for (const page of await result.copyPages(source, pages)) result.addPage(page)
  return result.save()
}

/** Merge the PDFs in the given order into one document. */
export async function mergePdfs(inputs: PdfInput[]): Promise<Uint8Array> {
  const merged = await PDFDocument.create()
  for (const input of inputs) {
    const source = await loadPdf(input)
    const pages = await merged.copyPages(source, source.getPageIndices())
    for (const page of pages) merged.addPage(page)
  }
  return merged.save()
}
