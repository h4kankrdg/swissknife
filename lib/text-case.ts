export type CaseId =
  | 'sentence'
  | 'title'
  | 'upper'
  | 'lower'
  | 'camel'
  | 'kebab'
  | 'snake'

/**
 * Splits text into words for identifier-style cases (camel, kebab, snake).
 * Breaks on camelCase and acronym boundaries ("XMLHttpRequest" ->
 * XML, Http, Request), drops apostrophes so "don't" stays one word, and
 * treats every other non-letter/non-digit character as a separator.
 * Unicode-aware, so accented and Turkish letters are kept.
 */
function words(text: string): string[] {
  return (
    text
      .replace(/['’]/g, '')
      .replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, '$1 $2')
      .replace(/(\p{Lu}+)(\p{Lu}\p{Ll})/gu, '$1 $2')
      .match(/[\p{L}\p{N}]+/gu) ?? []
  )
}

function capitalize(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
}

export function convertCase(text: string, mode: CaseId): string {
  switch (mode) {
    case 'upper':
      return text.toUpperCase()
    case 'lower':
      return text.toLowerCase()
    case 'sentence':
      // Capitalise the first letter of the text and of each sentence.
      return text
        .toLowerCase()
        .replace(/(^\s*|[.!?]\s+)(\p{L})/gu, (_, before, letter) => before + letter.toUpperCase())
    case 'title':
      // Capitalise each word but keep the original spacing and punctuation.
      // A letter after an apostrophe or digit is not a new word ("don't", "1st").
      return text
        .toLowerCase()
        .replace(/(^|[^\p{L}\p{N}'’])(\p{L})/gu, (_, before, letter) => before + letter.toUpperCase())
    case 'camel':
      return words(text)
        .map((w, i) => (i === 0 ? w.toLowerCase() : capitalize(w)))
        .join('')
    case 'kebab':
      return words(text)
        .map((w) => w.toLowerCase())
        .join('-')
    case 'snake':
      return words(text)
        .map((w) => w.toLowerCase())
        .join('_')
    default:
      return text
  }
}
