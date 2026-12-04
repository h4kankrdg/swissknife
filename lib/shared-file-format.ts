/*
 * How uploaded files are encrypted. Each 1 MB piece is encrypted with
 * AES-GCM and the key from the link. Its number and whether it is the last
 * piece are part of the check, so pieces can't be reordered, removed or cut off.
 */

export const STORED_DAYS = 7
export const MAX_STORED_BYTES = 100 * 1024 * 1024
export const PIECE = 1024 * 1024
const TAG = 16

/** How big a file of this size is once encrypted. Empty files still have one piece. */
export function encryptedSize(size: number): number {
  return size + TAG * Math.max(1, Math.ceil(size / PIECE))
}

/** The IV for piece `index`. Each file has its own key, so counting is safe. */
export function pieceIv(index: number): Uint8Array<ArrayBuffer> {
  const iv = new Uint8Array(12)
  new DataView(iv.buffer).setUint32(8, index)
  return iv
}

const encode = (text: string) => Uint8Array.from(new TextEncoder().encode(text))

export function pieceCheck(id: string, index: number, last: boolean): Uint8Array<ArrayBuffer> {
  return encode(`${id}/${index}/${last ? 'last' : 'more'}`)
}

export const metaCheck = (id: string) => encode(`${id}/meta`)
