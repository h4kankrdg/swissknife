import { PDFDocument } from 'pdf-lib'

export type PageSize = 'a4' | 'letter' | 'image'

export interface PreparedImage {
  type: 'image/jpeg' | 'image/png'
  bytes: Uint8Array
  width: number
  height: number
}

// Sizes are in points (1/72 inch).
const PAPER = { a4: [595.28, 841.89], letter: [612, 792] } as const
const MARGIN = 28
const MAX_PAGE_SIDE = 14400 // PDF limit for a page side

export interface Placement {
  page: [number, number]
  x: number
  y: number
  width: number
  height: number
}

/** Center an image on its page without cropping, stretching or enlarging it. */
export function placeImage(width: number, height: number, size: PageSize): Placement {
  // Images are measured at 96 pixels per inch, as browsers do.
  let w = width * 0.75
  let h = height * 0.75
  if (size === 'image') {
    const scale = Math.min(1, MAX_PAGE_SIDE / Math.max(w, h))
    w *= scale
    h *= scale
    return { page: [w, h], x: 0, y: 0, width: w, height: h }
  }
  const [short, long] = PAPER[size]
  // Turn the page sideways for wide images.
  const page: [number, number] = width > height ? [long, short] : [short, long]
  const scale = Math.min(1, (page[0] - MARGIN * 2) / w, (page[1] - MARGIN * 2) / h)
  w *= scale
  h *= scale
  return { page, x: (page[0] - w) / 2, y: (page[1] - h) / 2, width: w, height: h }
}

/** One page per image, in the given order. */
export async function imagesToPdf(
  images: AsyncIterable<PreparedImage> | Iterable<PreparedImage>,
  size: PageSize,
): Promise<Uint8Array> {
  const doc = await PDFDocument.create()
  for await (const image of images) {
    const embedded =
      image.type === 'image/png' ? await doc.embedPng(image.bytes) : await doc.embedJpg(image.bytes)
    const { page, ...box } = placeImage(image.width, image.height, size)
    doc.addPage(page).drawImage(embedded, box)
  }
  return doc.save()
}
