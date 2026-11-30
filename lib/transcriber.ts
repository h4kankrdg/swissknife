/** The model listens to sound at this many samples a second, in one channel. */
export const SAMPLE_RATE = 16_000

/** The most the model can listen to at once, in seconds. */
export const WINDOW_SECONDS = 30

/** Sound quieter than this is treated as silence. */
const SILENCE = 0.001

/** Less sound than this left at the end is too short to be a word, and makes the model invent one. */
const SHORTEST_ENDING = 0.5 * SAMPLE_RATE

export interface Segment {
  /** Seconds from the start of the file. */
  start: number
  end: number
  text: string
}

/** A piece of text from the model, with times counted from the start of its window. */
export interface Chunk {
  text: string
  timestamp: [number, number | null]
}

interface Word {
  text: string
  /** Which piece it is in, and where in that piece's text. */
  piece: number
  start: number
  end: number
}

/** Every word, or every character in scripts that don't put spaces between words. */
function getWords(pieces: Chunk[]): Word[] {
  const pattern =
    /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]|\p{Script=Thai}\p{M}*|[\p{L}\p{N}\p{M}'’]+/gu
  return pieces.flatMap((piece, index) =>
    Array.from(piece.text.matchAll(pattern), (match) => ({
      text: match[0].toLowerCase(),
      piece: index,
      start: match.index,
      end: match.index + match[0].length,
    })),
  )
}

const LONGEST_PHRASE = 60
const MOST_REPEATS = 3

/**
 * The model can get stuck and write the same phrase over and over. Find the
 * first place where at least eight words are one phrase, three or more
 * times in a row. `end` includes a final repeat that is only partly written.
 */
function findLoop(words: Word[], from = 0): { start: number; phrase: number; end: number } | null {
  for (let start = from; start < words.length; start++) {
    for (let phrase = 1; phrase <= LONGEST_PHRASE && start + phrase < words.length; phrase++) {
      let end = start + phrase
      while (end < words.length && words[end].text === words[end - phrase].text) end++
      if (end - start >= Math.max(8, phrase * MOST_REPEATS)) return { start, phrase, end }
    }
  }
  return null
}

/** Keep only the first three copies of each phrase that repeats. */
function limitRepeats(pieces: Chunk[]): Chunk[] {
  const words = getWords(pieces)
  const removed = new Set<Word>()
  let loop = findLoop(words)
  while (loop) {
    for (let i = loop.start + loop.phrase * MOST_REPEATS; i < loop.end; i++) removed.add(words[i])
    loop = findLoop(words, loop.end)
  }
  return pieces.flatMap((piece, index) => {
    const own = words.filter((w) => w.piece === index)
    const gone = own.filter((w) => removed.has(w))
    if (gone.length === 0) return [piece]
    if (gone.length === own.length) return []
    // Each removed word goes with the spaces and punctuation after it.
    let text = ''
    let position = 0
    own.forEach((word, i) => {
      const end = own[i + 1]?.start ?? piece.text.length
      if (removed.has(word)) {
        text += piece.text.slice(position, word.start)
        position = end
      }
    })
    return [{ ...piece, text: text + piece.text.slice(position) }]
  })
}

/**
 * Work out which pieces of a window to keep and where the next one starts.
 * If the last piece was cut off by the end of the window, it is left for the
 * next window, so no sentence is split or written twice. If the model got
 * stuck repeating itself, it tries again from just before the repeats.
 */
export function placeChunks(
  chunks: Chunk[],
  offset: number,
  length: number,
  isLast: boolean,
): { segments: Segment[]; next: number } {
  let pieces = chunks.filter((c) => c.text.trim())
  const words = getWords(pieces)
  const loop = findLoop(words)
  let retry = false
  if (loop) {
    const stuckAt = words[loop.start].piece
    // Trying again only helps if it starts later than this window did.
    retry = stuckAt > 0 && (pieces[stuckAt - 1].timestamp[1] ?? 0) >= 1
    pieces = retry ? pieces.slice(0, stuckAt) : limitRepeats(pieces)
  }

  const last = pieces[pieces.length - 1]
  const beforeLast = pieces[pieces.length - 2]
  // A piece that ends right at the end of the window was probably cut off too.
  const cutOff = last && (last.timestamp[1] === null || length - last.timestamp[1] < 0.5)
  // Only leave it for the next window if that still moves forward.
  const canRedo = beforeLast && (beforeLast.timestamp[1] ?? 0) >= 1
  const keep = !loop && !isLast && cutOff && canRedo ? pieces.slice(0, -1) : pieces

  const segments: Segment[] = []
  let previous = 0
  for (const piece of keep) {
    const start = Math.min(length, Math.max(previous, piece.timestamp[0] ?? previous))
    const end = Math.min(length, Math.max(start, piece.timestamp[1] ?? length))
    segments.push({ start: offset + start, end: offset + end, text: piece.text.trim() })
    previous = end
  }

  // Moving less than a second could mean going over the same sound forever.
  // After limiting repeats, trying again would probably repeat them too.
  const goBack = previous >= 1 && (retry || (!loop && !isLast))
  const next = goBack ? offset + previous : offset + length
  return { segments, next }
}

/** The first sample that is not silent, starting a little early, or null if there is none. */
export function findSound(audio: Float32Array, from: number): number | null {
  const step = SAMPLE_RATE / 10
  for (let i = from; i < audio.length; i += step) {
    const end = Math.min(audio.length, i + step)
    let sum = 0
    for (let j = i; j < end; j++) sum += audio[j] * audio[j]
    if (Math.sqrt(sum / (end - i)) > SILENCE) return Math.max(from, i - step * 2)
  }
  return null
}

/**
 * Transcribe a whole recording, one window after another. Silence is
 * skipped, because the model tends to invent text for it.
 */
export async function transcribeInOrder(
  audio: Float32Array,
  recognize: (window: Float32Array) => Promise<Chunk[]>,
  onProgress: (segments: Segment[], seconds: number) => void,
): Promise<void> {
  let position = findSound(audio, 0)
  while (position !== null) {
    const end = Math.min(audio.length, position + WINDOW_SECONDS * SAMPLE_RATE)
    const { segments, next } = placeChunks(
      await recognize(audio.slice(position, end)),
      position / SAMPLE_RATE,
      (end - position) / SAMPLE_RATE,
      end === audio.length,
    )
    let reached = Math.min(audio.length, Math.round(next * SAMPLE_RATE))
    if (audio.length - reached < SHORTEST_ENDING) reached = audio.length
    onProgress(segments, reached / SAMPLE_RATE)
    position = reached < audio.length ? findSound(audio, reached) : null
  }
}

/** Mix a decoded recording down to one channel. */
export function toMono(channels: Float32Array[]): Float32Array<ArrayBuffer> {
  const mono = new Float32Array(channels[0].length)
  for (const channel of channels) {
    for (let i = 0; i < mono.length; i++) mono[i] += channel[i] / channels.length
  }
  return mono
}

/** These languages are written without spaces between sentences. */
const NO_SPACES = new Set(['zh', 'ja', 'th'])

export function toPlainText(segments: Segment[], language: string): string {
  return segments.map((s) => s.text).join(NO_SPACES.has(language) ? '' : ' ')
}

function subtitleTime(seconds: number, separator: ',' | '.'): string {
  const ms = Math.max(0, Math.round(seconds * 1000))
  const two = (n: number) => String(n).padStart(2, '0')
  return `${two(Math.floor(ms / 3_600_000))}:${two(Math.floor(ms / 60_000) % 60)}:${two(
    Math.floor(ms / 1000) % 60,
  )}${separator}${String(ms % 1000).padStart(3, '0')}`
}

/** Subtitles with no length are never shown, so very short ones are made longer. */
function subtitleTimes(segments: Segment[], index: number): [number, number] {
  const { start, end } = segments[index]
  if (end - start >= 0.1) return [start, end]
  const nextStart = segments[index + 1]?.start ?? Infinity
  return [start, Math.max(start + 0.1, Math.min(start + 1, nextStart))]
}

export function toSrt(segments: Segment[]): string {
  return segments
    .map((s, i) => {
      const [start, end] = subtitleTimes(segments, i)
      return `${i + 1}\n${subtitleTime(start, ',')} --> ${subtitleTime(end, ',')}\n${s.text}\n`
    })
    .join('\n')
}

export function toVtt(segments: Segment[]): string {
  const escape = (text: string) =>
    text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const cues = segments.map((s, i) => {
    const [start, end] = subtitleTimes(segments, i)
    return `${subtitleTime(start, '.')} --> ${subtitleTime(end, '.')}\n${escape(s.text)}\n`
  })
  return ['WEBVTT\n', ...cues].join('\n')
}

/** Languages the model knows, by the codes it uses. Accuracy varies a lot between them. */
export const LANGUAGES: [code: string, name: string][] = [
  ['af', 'Afrikaans'],
  ['ar', 'Arabic'],
  ['hy', 'Armenian'],
  ['az', 'Azerbaijani'],
  ['be', 'Belarusian'],
  ['bs', 'Bosnian'],
  ['bg', 'Bulgarian'],
  ['ca', 'Catalan'],
  ['zh', 'Chinese'],
  ['hr', 'Croatian'],
  ['cs', 'Czech'],
  ['da', 'Danish'],
  ['nl', 'Dutch'],
  ['en', 'English'],
  ['et', 'Estonian'],
  ['fi', 'Finnish'],
  ['fr', 'French'],
  ['gl', 'Galician'],
  ['de', 'German'],
  ['el', 'Greek'],
  ['he', 'Hebrew'],
  ['hi', 'Hindi'],
  ['hu', 'Hungarian'],
  ['is', 'Icelandic'],
  ['id', 'Indonesian'],
  ['it', 'Italian'],
  ['ja', 'Japanese'],
  ['kn', 'Kannada'],
  ['kk', 'Kazakh'],
  ['ko', 'Korean'],
  ['lv', 'Latvian'],
  ['lt', 'Lithuanian'],
  ['mk', 'Macedonian'],
  ['ms', 'Malay'],
  ['mi', 'Maori'],
  ['mr', 'Marathi'],
  ['ne', 'Nepali'],
  ['no', 'Norwegian'],
  ['fa', 'Persian'],
  ['pl', 'Polish'],
  ['pt', 'Portuguese'],
  ['ro', 'Romanian'],
  ['ru', 'Russian'],
  ['sr', 'Serbian'],
  ['sk', 'Slovak'],
  ['sl', 'Slovenian'],
  ['es', 'Spanish'],
  ['sw', 'Swahili'],
  ['sv', 'Swedish'],
  ['tl', 'Tagalog'],
  ['ta', 'Tamil'],
  ['th', 'Thai'],
  ['tr', 'Turkish'],
  ['uk', 'Ukrainian'],
  ['ur', 'Urdu'],
  ['vi', 'Vietnamese'],
  ['cy', 'Welsh'],
]

/** The first of the browser's languages that the model knows, or English. */
export function guessLanguage(browserLanguages: readonly string[]): string {
  for (const tag of browserLanguages) {
    const base = tag.toLowerCase().split('-')[0]
    // Browsers use these codes for Norwegian, Filipino and (older ones) Hebrew and Indonesian.
    const code = { nb: 'no', nn: 'no', fil: 'tl', iw: 'he', in: 'id' }[base] ?? base
    if (LANGUAGES.some(([known]) => known === code)) return code
  }
  return 'en'
}
