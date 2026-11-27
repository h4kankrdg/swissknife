/**
 * JSON.parse silently changes some valid JSON: numbers beyond what a
 * JavaScript number can hold are rounded, and when an object repeats a key
 * only the last value survives. This scans the original text so the JSON
 * Formatter can warn about both. It expects text that JSON.parse accepted.
 */

export interface ChangedNumber {
  original: string
  result: string
}

export interface JsonDataLoss {
  changedNumbers: ChangedNumber[]
  duplicateKeys: string[]
}

/** Canonical "digits e exponent" form, so 1e3, 1000 and 1000.0 compare equal. */
function decimalKey(literal: string): string {
  const m = /^(-?)(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(literal)
  if (!m) return literal // e.g. "Infinity"
  const [, sign, int, frac = '', exp = '0'] = m
  const digits = (int + frac).replace(/^0+/, '')
  if (!digits) return '0'
  const trimmed = digits.replace(/0+$/, '')
  const exponent = parseInt(exp, 10) - frac.length + (digits.length - trimmed.length)
  return `${sign}${trimmed}e${exponent}`
}

export function findJsonDataLoss(text: string): JsonDataLoss {
  const changedNumbers: ChangedNumber[] = []
  const duplicateKeys: string[] = []
  // One entry per open container: the keys seen so far for an object,
  // null for an array.
  const stack: (Set<string> | null)[] = []
  let expectKey = false
  let i = 0

  while (i < text.length) {
    const c = text[i]

    if (c === '"') {
      let j = i + 1
      while (j < text.length && text[j] !== '"') j += text[j] === '\\' ? 2 : 1
      const top = stack[stack.length - 1]
      if (top && expectKey) {
        const key = JSON.parse(text.slice(i, j + 1)) as string
        if (top.has(key)) {
          if (!duplicateKeys.includes(key)) duplicateKeys.push(key)
        } else {
          top.add(key)
        }
        expectKey = false
      }
      i = j + 1
      continue
    }

    if (c === '-' || (c >= '0' && c <= '9')) {
      const literal = /^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(text.slice(i))![0]
      const result = String(Number(literal))
      if (decimalKey(literal) !== decimalKey(result)) {
        changedNumbers.push({ original: literal, result })
      }
      i += literal.length
      continue
    }

    if (c === '{') {
      stack.push(new Set())
      expectKey = true
    } else if (c === '[') {
      stack.push(null)
    } else if (c === '}' || c === ']') {
      stack.pop()
      expectKey = false
    } else if (c === ',') {
      expectKey = stack[stack.length - 1] != null
    }
    i++
  }

  return { changedNumbers, duplicateKeys }
}
