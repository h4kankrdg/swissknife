export interface TextStats {
  words: number
  characters: number
  charactersNoSpaces: number
  sentences: number
  paragraphs: number
  /** Minutes to read at 200 words a minute. */
  readingMinutes: number
}

// These languages are written without spaces between words.
const NO_SPACES =
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u
const LETTER_OR_NUMBER = /[\p{L}\p{N}]/u

function segmenter(granularity: 'grapheme' | 'word' | 'sentence'): Intl.Segmenter | null {
  return typeof Intl !== 'undefined' && 'Segmenter' in Intl
    ? new Intl.Segmenter('en', { granularity })
    : null
}

function count<T>(items: Iterable<T>, matches: (item: T) => boolean = () => true): number {
  let n = 0
  for (const item of items) if (matches(item)) n++
  return n
}

/**
 * Words are separated by spaces, as in word processors, so "don't" and
 * "well-known" are one word each. Characters are counted as people see them,
 * so an emoji is one.
 */
export function countText(text: string): TextStats {
  const graphemes = segmenter('grapheme')
  const wordSegments = segmenter('word')
  const sentenceSegments = segmenter('sentence')

  let words = 0
  for (const token of text.split(/\s+/)) {
    if (!LETTER_OR_NUMBER.test(token)) continue
    words +=
      wordSegments && NO_SPACES.test(token)
        ? count(wordSegments.segment(token), (s) => s.isWordLike === true)
        : 1
  }

  const characters = (value: string) => (graphemes ? count(graphemes.segment(value)) : [...value].length)
  const unified = text.replace(/\r\n?/g, '\n')

  const sentences = sentenceSegments
    ? count(sentenceSegments.segment(text), (s) => LETTER_OR_NUMBER.test(s.segment))
    : text.split(/[.!?。！？]+|\n+/).filter((s) => LETTER_OR_NUMBER.test(s)).length

  return {
    words,
    characters: characters(unified),
    charactersNoSpaces: characters(unified.replace(/\s/g, '')),
    sentences,
    paragraphs: unified.split('\n').filter((line) => line.trim()).length,
    readingMinutes: words / 200,
  }
}

export function formatReadingTime(minutes: number): string {
  if (minutes <= 0) return '0 min'
  return minutes < 1 ? 'Under 1 min' : `About ${Math.round(minutes)} min`
}
