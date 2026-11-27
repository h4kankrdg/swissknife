export type CaseId =
  | 'sentence'
  | 'title'
  | 'upper'
  | 'lower'
  | 'camel'
  | 'kebab'
  | 'snake'

function words(text: string): string[] {
  return text
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .split(/[\s_-]+/)
    .filter(Boolean)
}

export function convertCase(text: string, mode: CaseId): string {
  switch (mode) {
    case 'upper':
      return text.toUpperCase()
    case 'lower':
      return text.toLowerCase()
    case 'sentence': {
      const lower = text.toLowerCase()
      return lower.replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase())
    }
    case 'title':
      return words(text)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(' ')
    case 'camel':
      return words(text)
        .map((w, i) =>
          i === 0
            ? w.toLowerCase()
            : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(),
        )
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
