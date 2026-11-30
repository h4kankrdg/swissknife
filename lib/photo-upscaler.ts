import type { AiDevice, AiError, AiProgress } from '@/lib/ai-client'

/**
 * Real-ESRGAN general x4v3 (BSD-3-Clause), served by this site. The files are
 * converted from the authors' official release by
 * scripts/convert-upscaler-model.py, mixed half and half with the "weak
 * denoise" version as the authors' own tool does by default. bytes are exact.
 */
export const MODEL = {
  name: 'Real-ESRGAN general x4v3',
  /** Half-size numbers for graphics cards, full-size for processors. */
  bytes: { webgpu: 2_434_693, wasm: 4_861_209 },
} as const satisfies { name: string; bytes: Record<AiDevice, number> }

/** The model always makes pictures 4 times larger. 2x is its result halved. */
export const MODEL_SCALE = 4
export type Scale = 2 | 4
export const SCALES: readonly Scale[] = [2, 4]

/** Phones' browsers can't make canvases larger than this (4096 × 4096). */
export const MAX_OUTPUT_PIXELS = 4096 * 4096
/** No side may be longer than this, which every current browser allows. */
export const MAX_OUTPUT_SIDE = 16384

/**
 * The photo goes through the model in squares of this many pixels. Each one
 * overlaps its neighbours by PAD on every side and only its middle is kept.
 * With 24 pixels, tiled results differed from one whole-photo run by at most
 * 2 of 255 steps in tests, which can't be seen.
 */
export const TILE = 320
export const PAD = 24

export function fits(width: number, height: number, scale: Scale): boolean {
  return (
    width >= 1 &&
    height >= 1 &&
    width * height * scale * scale <= MAX_OUTPUT_PIXELS &&
    Math.max(width, height) * scale <= MAX_OUTPUT_SIDE
  )
}

/** The scales a photo of this size can use, smallest first. */
export function allowedScales(width: number, height: number): Scale[] {
  return SCALES.filter((scale) => fits(width, height, scale))
}

/** The part of one side that a tile reads, and the part of it that is kept. */
export interface Span {
  start: number
  end: number
  keepStart: number
  keepEnd: number
}

/**
 * Split one side into overlapping windows. Every window has the same length
 * (so a graphics card can reuse its work), the kept parts cover the side
 * exactly once, and each kept part is at least PAD from its window's edge,
 * except at the photo's own edge. This needs tile >= 3 * pad.
 */
export function spans(length: number, tile = TILE, pad = PAD): Span[] {
  if (length <= tile) return [{ start: 0, end: length, keepStart: 0, keepEnd: length }]
  const step = tile - 2 * pad
  const result: Span[] = []
  for (let keepStart = 0; ; keepStart += step) {
    const start = Math.max(keepStart - pad, 0)
    if (start + tile >= length) {
      // The last window ends at the photo's edge and keeps everything up to it.
      result.push({ start: length - tile, end: length, keepStart, keepEnd: length })
      return result
    }
    result.push({ start, end: start + tile, keepStart, keepEnd: keepStart + step })
  }
}

export interface Tile {
  x: Span
  y: Span
}

export function planTiles(width: number, height: number): Tile[] {
  const columns = spans(width)
  return spans(height).flatMap((y) => columns.map((x) => ({ x, y })))
}

/** How much work a tile is, for the progress bar. */
export function tileWork(tile: Tile): number {
  return (tile.x.end - tile.x.start) * (tile.y.end - tile.y.start)
}

/**
 * A rough time without a graphics card, in minutes. A laptop needed about
 * 140 seconds for each megapixel of tiles. Phones can be much slower.
 */
export function processorMinutes(width: number, height: number): number {
  const pixels = planTiles(width, height).reduce((sum, tile) => sum + tileWork(tile), 0)
  return (pixels / 1_000_000) * (140 / 60)
}

/** The tile's window of an RGBA photo as three planes (red, green, blue) from 0 to 1. */
export function tileInput(rgba: Uint8ClampedArray, width: number, tile: Tile): Float32Array {
  const w = tile.x.end - tile.x.start
  const h = tile.y.end - tile.y.start
  const count = w * h
  const planes = new Float32Array(count * 3)
  for (let row = 0; row < h; row++) {
    let from = ((tile.y.start + row) * width + tile.x.start) * 4
    let to = row * w
    for (let col = 0; col < w; col++, from += 4, to++) {
      planes[to] = rgba[from] / 255
      planes[to + count] = rgba[from + 1] / 255
      planes[to + count * 2] = rgba[from + 2] / 255
    }
  }
  return planes
}

/** A finished piece of the result, placed at x, y. */
export interface Piece {
  x: number
  y: number
  width: number
  height: number
  pixels: Uint8ClampedArray
}

/**
 * Keep the middle of the model's output for a tile, as opaque RGBA bytes.
 * The model's numbers can fall outside 0 to 1, so they are clamped. For 2x,
 * each 2 × 2 block is averaged, which gives the same result as halving the
 * whole picture because every kept part starts at a multiple of 4.
 */
export function tileOutput(output: Float32Array, tile: Tile, scale: Scale): Piece {
  const outWidth = (tile.x.end - tile.x.start) * MODEL_SCALE
  const outHeight = (tile.y.end - tile.y.start) * MODEL_SCALE
  const count = outWidth * outHeight
  const left = (tile.x.keepStart - tile.x.start) * MODEL_SCALE
  const top = (tile.y.keepStart - tile.y.start) * MODEL_SCALE
  const step = MODEL_SCALE / scale
  const width = (tile.x.keepEnd - tile.x.keepStart) * scale
  const height = (tile.y.keepEnd - tile.y.keepStart) * scale
  const pixels = new Uint8ClampedArray(width * height * 4)
  const area = step * step
  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      const to = (row * width + col) * 4
      for (let channel = 0; channel < 3; channel++) {
        let sum = 0
        for (let dy = 0; dy < step; dy++) {
          let from = channel * count + (top + row * step + dy) * outWidth + left + col * step
          for (let dx = 0; dx < step; dx++, from++) {
            const v = output[from]
            sum += v < 0 ? 0 : v > 1 ? 1 : v
          }
        }
        pixels[to + channel] = Math.round((sum / area) * 255)
      }
      pixels[to + 3] = 255
    }
  }
  return {
    x: tile.x.keepStart * scale,
    y: tile.y.keepStart * scale,
    width,
    height,
    pixels,
  }
}

export function hasTransparency(rgba: Uint8ClampedArray): boolean {
  for (let i = 3; i < rgba.length; i += 4) if (rgba[i] < 255) return true
  return false
}

/**
 * Browsers store fully transparent pixels as black. The model would blur
 * that black into the edges of the subject, so each one takes the average
 * color of its nearest visible neighbours instead. Changes rgba in place.
 */
export function fillTransparent(rgba: Uint8ClampedArray, width: number, height: number): void {
  const count = width * height
  // 0: still to fill, 1: has a color, 2: waiting in the next round.
  const state = new Uint8Array(count)
  for (let i = 0; i < count; i++) if (rgba[i * 4 + 3] > 0) state[i] = 1

  const neighbours = (i: number, visit: (n: number) => void) => {
    const x = i % width
    if (x > 0) visit(i - 1)
    if (x < width - 1) visit(i + 1)
    if (i >= width) visit(i - width)
    if (i < count - width) visit(i + width)
  }

  let round: number[] = []
  for (let i = 0; i < count; i++) {
    if (state[i] !== 0) continue
    let next = false
    neighbours(i, (n) => {
      if (state[n] === 1) next = true
    })
    if (next) {
      state[i] = 2
      round.push(i)
    }
  }

  while (round.length > 0) {
    const colors = new Uint8ClampedArray(round.length * 3)
    round.forEach((i, k) => {
      let r = 0
      let g = 0
      let b = 0
      let n = 0
      neighbours(i, (j) => {
        if (state[j] !== 1) return
        r += rgba[j * 4]
        g += rgba[j * 4 + 1]
        b += rgba[j * 4 + 2]
        n++
      })
      colors[k * 3] = r / n
      colors[k * 3 + 1] = g / n
      colors[k * 3 + 2] = b / n
    })
    const next: number[] = []
    round.forEach((i, k) => {
      rgba[i * 4] = colors[k * 3]
      rgba[i * 4 + 1] = colors[k * 3 + 1]
      rgba[i * 4 + 2] = colors[k * 3 + 2]
      state[i] = 1
    })
    for (const i of round) {
      neighbours(i, (n) => {
        if (state[n] === 0) {
          state[n] = 2
          next.push(n)
        }
      })
    }
    round = next
  }
}

export interface UpscaleRequest {
  /** Null only loads the model, ready for later. */
  pixels: Uint8ClampedArray | null
  width: number
  height: number
  scale: Scale
  device: AiDevice
}

export type UpscaleResponse =
  | AiProgress
  | AiError
  | { type: 'ready' }
  | { type: 'working'; total: number }
  | { type: 'piece'; piece: Piece; done: number; total: number }
  | { type: 'done' }
