export const LENGTH_MIN = 8
export const LENGTH_MAX = 128

export const CHARACTER_SETS = {
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.?',
} as const

export type CharacterSet = keyof typeof CHARACTER_SETS

const LOOKALIKES = /[Il1O0o]/g

export interface PasswordOptions {
  length: number
  sets: CharacterSet[]
  avoidLookalikes: boolean
}

function alphabets({ sets, avoidLookalikes }: PasswordOptions): string[] {
  return sets.map((s) => (avoidLookalikes ? CHARACTER_SETS[s].replace(LOOKALIKES, '') : CHARACTER_SETS[s]))
}

/** A random whole number from 0 to max - 1, with every value equally likely. */
function randomIndex(max: number): number {
  // Discard values past the last full multiple of max, which would
  // otherwise make some characters slightly more likely than others.
  const limit = Math.floor(0x100000000 / max) * max
  const buffer = new Uint32Array(1)
  do {
    crypto.getRandomValues(buffer)
  } while (buffer[0] >= limit)
  return buffer[0] % max
}

/**
 * A password from the browser's secure random generator that contains every
 * chosen kind of character. Whole passwords missing a kind are thrown away
 * and replaced, so no position is more predictable than another.
 */
export function generatePassword(options: PasswordOptions): string {
  const groups = alphabets(options)
  if (groups.length === 0) throw new Error('Choose at least one kind of character.')
  if (!Number.isInteger(options.length) || options.length < LENGTH_MIN || options.length > LENGTH_MAX) {
    throw new Error(`Choose a length from ${LENGTH_MIN} to ${LENGTH_MAX}.`)
  }
  const all = groups.join('')
  for (;;) {
    let password = ''
    for (let i = 0; i < options.length; i++) password += all[randomIndex(all.length)]
    if (groups.every((group) => [...password].some((c) => group.includes(c)))) return password
  }
}

/**
 * Strength in bits: log2 of how many different passwords these options can
 * make. Combinations missing a chosen kind are left out (inclusion-exclusion).
 */
export function passwordBits(options: PasswordOptions): number {
  const sizes = alphabets(options).map((g) => g.length)
  const total = sizes.reduce((a, b) => a + b, 0)
  if (total === 0) return 0
  let share = 0
  for (let mask = 0; mask < 1 << sizes.length; mask++) {
    let left = total
    let sign = 1
    sizes.forEach((size, i) => {
      if (mask & (1 << i)) {
        left -= size
        sign = -sign
      }
    })
    share += sign * Math.pow(left / total, options.length)
  }
  return options.length * Math.log2(total) + Math.log2(share)
}
