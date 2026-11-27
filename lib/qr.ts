import qrcode from 'qrcode-generator'

export type ErrorCorrection = 'L' | 'M' | 'Q' | 'H'

/** Modules of white border around the code; the QR spec asks for 4. */
export const QUIET_ZONE = 4

export interface QrMatrix {
  /** Modules per side, excluding the quiet zone. */
  size: number
  /** dark[row][col] */
  dark: boolean[][]
}

export class QrTooLongError extends Error {}

/**
 * Encode text as a QR code. Text is stored as UTF-8 bytes (byte mode), so
 * any language and emoji work. qrcode-generator's own string conversion
 * keeps only the low byte of each character, so we pass it one character
 * per UTF-8 byte instead.
 */
export function createQr(text: string, level: ErrorCorrection): QrMatrix {
  const utf8 = new TextEncoder().encode(text)
  let binary = ''
  for (const byte of utf8) binary += String.fromCharCode(byte)

  const qr = qrcode(0, level) // 0 = smallest version that fits
  qr.addData(binary, 'Byte')
  try {
    qr.make()
  } catch {
    // The library throws a string such as "code length overflow".
    throw new QrTooLongError('Text is too long for a QR code at this error correction level.')
  }

  const size = qr.getModuleCount()
  const dark: boolean[][] = []
  for (let r = 0; r < size; r++) {
    const row: boolean[] = []
    for (let c = 0; c < size; c++) row.push(qr.isDark(r, c))
    dark.push(row)
  }
  return { size, dark }
}

/** A crisp, scalable SVG: one path made of 1×1 squares, plus the quiet zone. */
export function qrToSvg(matrix: QrMatrix): string {
  const total = matrix.size + QUIET_ZONE * 2
  let path = ''
  for (let r = 0; r < matrix.size; r++) {
    for (let c = 0; c < matrix.size; c++) {
      if (matrix.dark[r][c]) path += `M${c + QUIET_ZONE} ${r + QUIET_ZONE}h1v1h-1z`
    }
  }
  return (
    // width/height give apps a sensible default size; viewBox keeps it scalable.
    `<svg xmlns="http://www.w3.org/2000/svg" width="${total * 8}" height="${total * 8}" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges">` +
    `<rect width="${total}" height="${total}" fill="#ffffff"/>` +
    `<path d="${path}" fill="#000000"/></svg>`
  )
}
