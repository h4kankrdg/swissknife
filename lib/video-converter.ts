/** Planning for the Video Converter. Pure, so it can be tested on its own. */

export type SaveAs = 'mp4' | 'smaller' | 'sound'

export interface VideoInfo {
  /** Length in seconds. */
  seconds: number
  /** The file's own time for its first moment. TS files often don't start at 0. */
  startsAt: number
  /** Size as shown on screen, after any rotation. */
  width: number
  height: number
  hasSound: boolean
  hdr: boolean
}

export interface ConvertOptions {
  saveAs: SaveAs
  /** Part to keep, in seconds from its first moment, or null for the whole video. */
  trim: { start: number; end: number } | null
  removeSound: boolean
  /** Only used for 'smaller'. */
  maxBytes: number
}

export type ConvertProblem =
  | 'unreadable'
  | 'no-video'
  | 'no-sound'
  | 'video-unsupported'
  | 'sound-unsupported'
  | 'cannot-encode'
  | 'target-too-small'
  | 'missed-target'
  | 'too-large'
  | 'failed'

export type ConvertRequest =
  | { type: 'open'; file: File }
  | { type: 'convert'; file: File; info: VideoInfo; options: ConvertOptions }

export type ConvertResponse =
  | { type: 'opened'; info: VideoInfo }
  | { type: 'progress'; attempt: number; fraction: number }
  | {
      type: 'done'
      data: ArrayBuffer
      mime: string
      extension: string
      width: number
      height: number
      /** True if the video uses a format that some players can't open. */
      unusualFormat: boolean
    }
  | { type: 'error'; problem: ConvertProblem }

/** Finished files are kept in memory, so very large ones could crash the page. */
export const MAX_OUTPUT_BYTES = 500 * 1024 * 1024

/** The lowest sound bitrate that browsers' AAC encoders support. */
export const SMALL_SOUND_BITRATE = 96_000

const SOUND_BITRATE = 128_000
const MIN_VIDEO_BITRATE = 80_000
// Part of the size is left for the file's own structure and for encoders that
// go over. At low bitrates, a real graphics card went over by about 13%.
const USABLE = 0.93
const USABLE_AT_LOW_BITRATE = 0.85
const LOW_BITRATE = 500_000
const SHORT_SIDES = [2160, 1440, 1080, 720, 540, 480, 360, 240]
// Below about this many bits per pixel, a smaller picture usually looks
// better than a blocky one. The frame rate is assumed to be 30.
const BITS_PER_PIXEL = 0.05
const ASSUMED_FPS = 30

/** Many encoders need even numbers. */
export function even(value: number): number {
  return Math.max(2, Math.round(value / 2) * 2)
}

/** Scale to a shorter side, keeping the shape. Never makes the video bigger. */
export function fitShortSide(width: number, height: number, shortSide: number) {
  const scale = Math.min(1, shortSide / Math.min(width, height))
  return { width: even(width * scale), height: even(height * scale) }
}

export interface SizePlan {
  videoBitrate: number
  soundBitrate: number
  width: number
  height: number
}

/**
 * Choose bitrates and a picture size that fit the video into `maxBytes`.
 * `scale` lowers the video bitrate after an attempt that came out too big.
 * Returns null if the result would be too poor to be useful.
 */
export function planSize(
  video: { seconds: number; width: number; height: number; sound: boolean },
  maxBytes: number,
  scale = 1,
): SizePlan | null {
  if (!(video.seconds > 0) || !(maxBytes > 0)) return null
  const full = (maxBytes * 8) / video.seconds
  const total = full * (full < LOW_BITRATE ? USABLE_AT_LOW_BITRATE : USABLE)
  const soundBitrate = !video.sound ? 0 : total >= 1_000_000 ? SOUND_BITRATE : SMALL_SOUND_BITRATE
  const videoBitrate = Math.floor((total - soundBitrate) * scale)
  if (videoBitrate < MIN_VIDEO_BITRATE) return null

  const shortSide = Math.min(video.width, video.height)
  const sizes = [shortSide, ...SHORT_SIDES.filter((s) => s < shortSide)]
  const fits = sizes.find((s) => {
    const size = fitShortSide(video.width, video.height, s)
    return videoBitrate >= size.width * size.height * ASSUMED_FPS * BITS_PER_PIXEL
  })
  return {
    videoBitrate,
    soundBitrate,
    ...fitShortSide(video.width, video.height, fits ?? sizes[sizes.length - 1]),
  }
}

/** The smallest whole number of megabytes that planSize accepts. */
export function smallestMegabytes(seconds: number, sound: boolean): number {
  const bits = (MIN_VIDEO_BITRATE + (sound ? SMALL_SOUND_BITRATE : 0)) * seconds
  // Adding one avoids a suggestion that only just fails.
  return Math.ceil(bits / 8 / USABLE_AT_LOW_BITRATE / 1_000_000 + 0.01)
}

/**
 * The expected final size if it is clearly going over the limit, or null.
 * Checking partway avoids waiting for a whole video that will be too big.
 */
export function projectTooBig(
  bytesSoFar: number,
  fraction: number,
  maxBytes: number,
): number | null {
  if (bytesSoFar > maxBytes) return Math.max(bytesSoFar, bytesSoFar / Math.max(fraction, 0.01))
  // Too early to tell: some videos start with busier parts than the rest.
  if (fraction < 0.3) return null
  const projected = bytesSoFar / fraction
  return projected > maxBytes * 1.02 ? projected : null
}

/** How much to lower the video bitrate after a result that was too big. */
export function nextScale(scale: number, actualBytes: number, maxBytes: number): number {
  return scale * Math.min(0.9, (maxBytes / actualBytes) * 0.93)
}
