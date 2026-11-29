/*
 * "Fancy fonts" that can be pasted anywhere are not fonts. They are other
 * Unicode characters that look like styled letters.
 */

export type FancyGroup = 'Letters' | 'Lines' | 'Spaced' | 'Decorated'

export interface FancyStyle {
  id: string
  name: string
  group: FancyGroup
  apply: (text: string) => string
}

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const LOWER = 'abcdefghijklmnopqrstuvwxyz'
const DIGITS = '0123456789'

type Alphabet = Map<string, string>

/** Split into characters as people see them, so emoji stay in one piece. */
function graphemes(text: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    return Array.from(new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(text), (s) => s.segment)
  }
  return text.match(/\P{M}\p{M}*/gu) ?? []
}

/**
 * Replace letters using an alphabet. Accents are split from their letter
 * first and put back afterwards, so Turkish ğ becomes a styled g with its
 * breve. Anything the alphabet does not have is left exactly as it was.
 */
function replaceLetters(text: string, alphabet: Alphabet): string {
  return graphemes(text)
    .map((g) => {
      if (EMOJI.test(g)) return g // keycaps such as 1️⃣ start with a plain digit
      const [base, ...marks] = [...g.normalize('NFD')]
      const styled = alphabet.get(base)
      return styled === undefined ? g : styled + marks.join('')
    })
    .join('')
}

function addRange(map: Alphabet, letters: string, firstCode: number, exceptions: Record<string, string> = {}) {
  ;[...letters].forEach((c, i) => map.set(c, exceptions[c] ?? String.fromCodePoint(firstCode + i)))
}

/** An alphabet made of consecutive Unicode characters, with any exceptions. */
function block(
  upper: number,
  lower: number,
  digits: number | null = null,
  exceptions: Record<string, string> = {},
): Alphabet {
  const map: Alphabet = new Map()
  addRange(map, UPPER, upper, exceptions)
  addRange(map, LOWER, lower, exceptions)
  if (digits !== null) addRange(map, DIGITS, digits)
  return map
}

/** An alphabet written out in full; spaces in `to` are only for reading. */
function listed(from: string, to: string): Alphabet {
  const target = [...to.replace(/ /g, '')]
  return new Map([...from].map((c, i) => [c, target[i]] as const))
}

/** The same look for capital and small letters. */
function oneCase(first: number): Alphabet {
  const map: Alphabet = new Map()
  addRange(map, UPPER, first)
  addRange(map, LOWER, first)
  return map
}

function withDigits(map: Alphabet, one: number, zero?: number): Alphabet {
  addRange(map, '123456789', one)
  if (zero !== undefined) map.set('0', String.fromCodePoint(zero))
  return map
}

// Some mathematical letters were added to Unicode earlier, outside the main blocks.
const SCRIPT = { B: 'ℬ', E: 'ℰ', F: 'ℱ', H: 'ℋ', I: 'ℐ', L: 'ℒ', M: 'ℳ', R: 'ℛ', e: 'ℯ', g: 'ℊ', o: 'ℴ' }
const FRAKTUR = { C: 'ℭ', H: 'ℌ', I: 'ℑ', R: 'ℜ', Z: 'ℨ' }
const DOUBLE = { C: 'ℂ', H: 'ℍ', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ' }

const fullWidth: Alphabet = new Map(
  Array.from({ length: 94 }, (_, i) => [String.fromCharCode(33 + i), String.fromCharCode(0xff01 + i)] as const),
)

const smallCaps = listed(LOWER, 'ᴀ ʙ ᴄ ᴅ ᴇ ꜰ ɢ ʜ ɪ ᴊ ᴋ ʟ ᴍ ɴ ᴏ ᴘ ǫ ʀ ꜱ ᴛ ᴜ ᴠ ᴡ x ʏ ᴢ')

const ALPHABETS = {
  bold: ['Bold', block(0x1d400, 0x1d41a, 0x1d7ce)],
  italic: ['Italic', block(0x1d434, 0x1d44e, null, { h: 'ℎ' })],
  boldItalic: ['Bold italic', block(0x1d468, 0x1d482)],
  script: ['Script', block(0x1d49c, 0x1d4b6, null, SCRIPT)],
  boldScript: ['Bold script', block(0x1d4d0, 0x1d4ea)],
  gothic: ['Gothic', block(0x1d504, 0x1d51e, null, FRAKTUR)],
  boldGothic: ['Bold gothic', block(0x1d56c, 0x1d586)],
  outline: ['Outline', block(0x1d538, 0x1d552, 0x1d7d8, DOUBLE)],
  sans: ['Clean', block(0x1d5a0, 0x1d5ba, 0x1d7e2)],
  boldSans: ['Clean bold', block(0x1d5d4, 0x1d5ee, 0x1d7ec)],
  italicSans: ['Clean italic', block(0x1d608, 0x1d622)],
  boldItalicSans: ['Clean bold italic', block(0x1d63c, 0x1d656)],
  mono: ['Typewriter', block(0x1d670, 0x1d68a, 0x1d7f6)],
  wide: ['Wide', fullWidth],
  bubble: ['Bubbles', withDigits(block(0x24b6, 0x24d0), 0x2460, 0x24ea)],
  darkBubble: ['Dark bubbles', withDigits(oneCase(0x1f150), 0x2776, 0x24ff)],
  square: ['Squares', oneCase(0x1f130)],
  darkSquare: ['Dark squares', oneCase(0x1f170)],
  parentheses: ['Parentheses', withDigits(block(0x1f110, 0x249c), 0x2474)],
  smallCaps: ['Small capitals', smallCaps],
  superscript: [
    'Tiny raised',
    listed(
      LOWER + 'ABDEGHIJKLMNOPRTUVW' + DIGITS + '+-=()',
      'ᵃ ᵇ ᶜ ᵈ ᵉ ᶠ ᵍ ʰ ⁱ ʲ ᵏ ˡ ᵐ ⁿ ᵒ ᵖ 𐞥 ʳ ˢ ᵗ ᵘ ᵛ ʷ ˣ ʸ ᶻ ᴬ ᴮ ᴰ ᴱ ᴳ ᴴ ᴵ ᴶ ᴷ ᴸ ᴹ ᴺ ᴼ ᴾ ᴿ ᵀ ᵁ ⱽ ᵂ ⁰ ¹ ² ³ ⁴ ⁵ ⁶ ⁷ ⁸ ⁹ ⁺ ⁻ ⁼ ⁽ ⁾',
    ),
  ],
  currency: [
    'Currency',
    listed(LOWER + UPPER, '₳฿₵ĐɆ₣₲ⱧłJ₭Ⱡ₥₦Ø₱QⱤ₴₮ɄV₩ӾɎⱫ'.repeat(2)),
  ],
  greek: [
    'Greek look',
    listed(LOWER + UPPER, 'αв¢∂єƒgнιנкℓмησρqяѕтυνωχуz'.repeat(2)),
  ],
} satisfies Record<string, [string, Alphabet]>

type AlphabetId = keyof typeof ALPHABETS

const style = (text: string, id: AlphabetId) => replaceLetters(text, ALPHABETS[id][1])

const FLIPPED = listed(
  LOWER + UPPER + DIGITS + `.,!?'"()[]{}<>&_;`,
  'ɐ q ɔ p ǝ ɟ ƃ ɥ ᴉ ɾ ʞ l ɯ u o d b ɹ s ʇ n ʌ ʍ x ʎ z ∀ ᗺ Ɔ ᗡ Ǝ Ⅎ ⅁ H I ſ ꓘ ˥ W N O Ԁ Ό ᴚ S ⊥ ∩ Λ M X ⅄ Z 0 Ɩ ᄅ Ɛ ㄣ ϛ 9 ㄥ 8 6 ˙ \' ¡ ¿ , „ ) ( ] [ } { > < ⅋ ‾ ؛',
)

/** Accents keep their place, so ğ becomes a flipped g with a breve below. */
const FLIPPED_MARKS = new Map([
  ['̆', '̮'], // breve
  ['̧', '̒'], // cedilla
  ['̈', '̤'], // two dots
  ['̇', '̣'], // dot
  ['́', '̗'], // acute
  ['̀', '̖'], // grave
  ['̂', '̬'], // circumflex
  ['̃', '̰'], // tilde
])

function upsideDown(text: string): string {
  return text
    .split('\n')
    .map((line) =>
      graphemes(line)
        .reverse()
        .map((g) => {
          if (EMOJI.test(g)) return g
          const [base, ...marks] = [...g.normalize('NFD')]
          // A dotless ı flipped still has no dot.
          const flipped = base === 'ı' ? 'ı' : FLIPPED.get(base)
          return flipped === undefined ? g : flipped + marks.map((m) => FLIPPED_MARKS.get(m) ?? m).join('')
        })
        .join(''),
    )
    .reverse()
    .join('\n')
}

const VISIBLE = /[\p{L}\p{N}\p{P}]/u
const EMOJI = /\p{Extended_Pictographic}|\p{Regional_Indicator}|⃣/u

/** Add a line or mark to every letter. Emoji are skipped because it breaks them. */
function addMark(text: string, mark: string): string {
  return graphemes(text)
    .map((g) => (VISIBLE.test(g) && !EMOJI.test(g) ? g + mark : g))
    .join('')
}

function eachLine(text: string, change: (line: string) => string): string {
  return text
    .split('\n')
    .map((line) => (line.trim() ? change(line) : line))
    .join('\n')
}

/** Put something between the characters of each word, leaving spaces alone. */
function between(text: string, separator: string): string {
  return text.replace(/\S+/gu, (word) => graphemes(word).join(separator))
}

/** Put something around every character except spaces. */
function around(text: string, before: string, after: string): string {
  return graphemes(text)
    .map((g) => (g.trim() ? before + g + after : g))
    .join('')
}

const LINES: [string, string, string][] = [
  ['underline', 'Underline', '̲'],
  ['double-underline', 'Double underline', '̳'],
  ['strike', 'Crossed out', '̶'],
  ['slash', 'Slashed', '̸'],
  ['wavy-strike', 'Wavy line through', '̴'],
  ['overline', 'Line above', '̅'],
  ['double-overline', 'Double line above', '̿'],
  ['wavy-under', 'Wavy underline', '̰'],
  ['dots-under', 'Dots below', '̤'],
  ['bridge', 'Bridges below', '̪'],
  ['arrows-under', 'Arrows below', '͎'],
  ['x-above', 'Crosses above', '̽'],
  ['sparks', 'Sparks above', '͛'],
  ['seagull', 'Seagulls below', '̼'],
]

const SEPARATORS: [string, string, string][] = [
  ['hearts', 'Hearts between', '♥'],
  ['stars', 'Stars between', '★'],
  ['dots', 'Dots between', '·'],
  ['bullets', 'Bullets between', '•'],
  ['waves', 'Waves between', '~'],
  ['dashes', 'Dashes between', '-'],
  ['flowers', 'Flowers between', '✿'],
  ['music', 'Music notes between', '♪'],
  ['sparkles', 'Sparkles between', '✧'],
  ['diamonds', 'Diamonds between', '◆'],
  ['lightning', 'Lightning between', '⚡'],
  ['arrows', 'Arrows between', '➳'],
  ['thin', 'Slightly spaced', ' '],
  ['spaced', 'Spaced out', ' '],
]

const WRAPPERS: [string, string, string, string][] = [
  ['boxes', 'Boxes', '【', '】'],
  ['corners', 'Corners', '『', '』'],
  ['light-corners', 'Light corners', '「', '」'],
  ['brackets', 'Square brackets', '[', ']'],
  ['double-brackets', 'Double brackets', '⟦', '⟧'],
  ['angles', 'Double arrows', '《', '》'],
  ['curly', 'Curly brackets', '{', '}'],
  ['shells', 'Shells', '〔', '〕'],
]

const DECORATIONS: [AlphabetId, string, string, string][] = [
  ['boldScript', 'Star frame', '★彡 ', ' 彡★'],
  ['boldGothic', 'Gothic swords', '⚔ ', ' ⚔'],
  ['boldSans', 'Game tag', '꧁ ', ' ꧂'],
  ['boldScript', 'Royal frame', '꧁༺ ', ' ༻꧂'],
  ['script', 'Butterflies', 'Ƹ̵̡Ӝ̵̨̄Ʒ ', ' Ƹ̵̡Ӝ̵̨̄Ʒ'],
  ['italic', 'Soft sparkles', '✧･ﾟ ', ' ･ﾟ✧'],
  ['boldItalic', 'Sparkle frame', '✦ ', ' ✦'],
  ['outline', 'Diamond frame', '◆ ', ' ◆'],
  ['smallCaps', 'Quiet line', '── ', ' ──'],
  ['bubble', 'Bubble party', '°º¤ø ', ' ø¤º°'],
  ['mono', 'Computer', '>_ ', ' █'],
  ['boldSans', 'Arrow frame', '➤ ', ' ◄'],
  ['script', 'Heart frame', '♡ ', ' ♡'],
  ['boldScript', 'Solid hearts', '❤ ', ' ❤'],
  ['gothic', 'Dark moon', '☾ ', ' ☽'],
  ['boldGothic', 'Skulls', '☠ ', ' ☠'],
  ['wide', 'Vaporwave', '░▒▓ ', ' ▓▒░'],
  ['boldSans', 'Loading bar', '▰▰ ', ' ▱▱'],
  ['italicSans', 'Clouds', '☁ ', ' ☁'],
  ['boldItalicSans', 'Fast', '≫ ', ' ≫'],
  ['sans', 'Minimal', '— ', ' —'],
  ['smallCaps', 'Flower frame', '❀ ', ' ❀'],
  ['boldItalicSans', 'Lightning frame', '⚡ ', ' ⚡'],
  ['outline', 'Snow', '❄ ', ' ❄'],
  ['script', 'Music', '♫ ', ' ♫'],
  ['boldItalic', 'Crown', '♛ ', ' ♛'],
  ['mono', 'Code brackets', '</ ', ' >'],
  ['boldSans', 'Heavy brackets', '【 ', ' 】'],
  ['smallCaps', 'Corner frame', '『 ', ' 』'],
  ['boldGothic', 'Crosses', '✟ ', ' ✟'],
  ['italic', 'Leaves', '☘ ', ' ☘'],
  ['bold', 'Wings', '꒰ ', ' ꒱'],
  ['boldScript', 'Ribbon', '୨୧ ', ' ୨୧'],
  ['superscript', 'Whisper', '⋆ ', ' ⋆'],
  ['sans', 'Wave frame', '～ ', ' ～'],
  ['boldSans', 'Equalizer', '▂▃▅▇ ', ' ▇▅▃▂'],
  ['darkSquare', 'Block party', '■ ', ' ■'],
  ['boldItalicSans', 'Target', '◎ ', ' ◎'],
]

const COMBINED: [string, string, AlphabetId, string][] = [
  ['bold-underline', 'Bold underline', 'boldSans', '̲'],
  ['bold-strike', 'Bold crossed out', 'boldSans', '̶'],
  ['script-underline', 'Script underline', 'boldScript', '̲'],
  ['gothic-strike', 'Gothic crossed out', 'boldGothic', '̶'],
  ['mono-strike', 'Typewriter crossed out', 'mono', '̶'],
  ['outline-underline', 'Outline underline', 'outline', '̲'],
]

export const FANCY_STYLES: FancyStyle[] = [
  ...(Object.keys(ALPHABETS) as AlphabetId[]).map((id) => ({
    id,
    name: ALPHABETS[id][0],
    group: 'Letters' as const,
    apply: (text: string) => style(text, id),
  })),
  { id: 'upside-down', name: 'Upside down', group: 'Letters', apply: upsideDown },
  ...LINES.map(([id, name, mark]) => ({
    id,
    name,
    group: 'Lines' as const,
    apply: (text: string) => addMark(text, mark),
  })),
  ...COMBINED.map(([id, name, alphabet, mark]) => ({
    id,
    name,
    group: 'Lines' as const,
    apply: (text: string) => addMark(style(text, alphabet), mark),
  })),
  ...SEPARATORS.map(([id, name, separator]) => ({
    id: `between-${id}`,
    name,
    group: 'Spaced' as const,
    apply: (text: string) => between(text, separator),
  })),
  ...WRAPPERS.map(([id, name, before, after]) => ({
    id: `around-${id}`,
    name,
    group: 'Spaced' as const,
    apply: (text: string) => around(text, before, after),
  })),
  ...DECORATIONS.map(([alphabet, name, before, after]) => ({
    id: `frame-${name.toLowerCase().replace(/ /g, '-')}`,
    name,
    group: 'Decorated' as const,
    apply: (text: string) => eachLine(text, (line) => before + style(line, alphabet) + after),
  })),
]
