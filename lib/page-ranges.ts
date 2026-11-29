/**
 * Read a page selection such as "1-3, 5, 8-" (an open end means "to the last
 * page"). Returns zero-based page indexes in the order given; a page listed
 * twice is kept once.
 */
export function parsePageRanges(
  raw: string,
  pageCount: number,
): { ok: true; pages: number[] } | { ok: false; message: string } {
  const parts = raw.split(/[,;]/).map((p) => p.trim()).filter(Boolean)
  if (parts.length === 0) return { ok: false, message: 'Enter the pages to keep, such as 1-3, 5.' }

  const pages = new Set<number>()
  for (const part of parts) {
    const m = /^(\d{1,6})(?:\s*[-–]\s*(\d{1,6})?)?$/.exec(part)
    if (!m) return { ok: false, message: `"${part}" is not a page or range. Use numbers such as 1-3, 5.` }
    const isRange = /[-–]/.test(part)
    const start = Number(m[1])
    const end = m[2] !== undefined ? Number(m[2]) : isRange ? pageCount : start
    if (start < 1 || start > pageCount || end > pageCount) {
      return {
        ok: false,
        message: `"${part}" is outside this PDF, which has ${pageCount} ${pageCount === 1 ? 'page' : 'pages'}.`,
      }
    }
    if (end < start) return { ok: false, message: `"${part}" is backwards. Put the smaller page number first.` }
    for (let page = start; page <= end; page++) pages.add(page - 1)
  }
  return { ok: true, pages: [...pages] }
}
