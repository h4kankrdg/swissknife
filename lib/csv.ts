/** CSV <-> JSON conversion. Values from CSV stay text, so "007" keeps its zeros. */

export type Delimiter = ',' | ';' | '\t'

export class CsvError extends Error {}

/** Guess the delimiter from the first row, ignoring anything inside quotes. */
export function detectDelimiter(text: string): Delimiter {
  const counts: Record<Delimiter, number> = { ',': 0, ';': 0, '\t': 0 }
  let quoted = false
  for (const c of text) {
    if (c === '"') quoted = !quoted
    else if (!quoted && (c === '\n' || c === '\r')) break
    else if (!quoted && c in counts) counts[c as Delimiter]++
  }
  return (Object.keys(counts) as Delimiter[]).reduce((best, d) => (counts[d] > counts[best] ? d : best), ',')
}

/** Parse CSV, including quoted fields with delimiters, quotes and line breaks. */
export function parseCsv(input: string, delimiter: Delimiter): string[][] {
  const text = input.replace(/^﻿/, '')
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let quoted = false
  let wasQuoted = false
  let line = 1
  let quoteLine = 1

  const endField = () => {
    row.push(field)
    field = ''
    wasQuoted = false
  }
  const endRow = () => {
    // Skip empty lines, but keep a row whose only value is a quoted "".
    const blank = row.length === 0 && field === '' && !wasQuoted
    endField()
    if (!blank) rows.push(row)
    row = []
  }

  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"'
        i++
      } else if (c === '"') {
        quoted = false
      } else {
        if (c === '\n' || (c === '\r' && text[i + 1] !== '\n')) line++
        field += c
      }
    } else if (c === '"' && field === '' && !wasQuoted) {
      quoted = true
      wasQuoted = true
      quoteLine = line
    } else if (c === delimiter) {
      endField()
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++
      endRow()
      line++
    } else if (wasQuoted) {
      throw new CsvError(`Line ${line}: there is text after a closing quote.`)
    } else {
      field += c
    }
  }
  if (quoted) throw new CsvError(`A quote opened on line ${quoteLine} is never closed.`)
  if (row.length > 0 || field !== '' || wasQuoted) endRow()
  return rows
}

/** Turn CSV into a JSON array of objects, using the first row as names. */
export function csvToJson(
  text: string,
  delimiter: Delimiter,
): { json: string; rows: number; notes: string[] } {
  const [header, ...rows] = parseCsv(text, delimiter)
  if (!header) throw new CsvError('Enter some CSV first.')

  const notes: string[] = []
  // Reserve the names as written, so a generated name never takes one of them.
  const written = new Set(header.map((h) => h.trim()))
  const used = new Set<string>()
  const names = header.map((raw, i) => {
    const original = raw.trim()
    if (original && !used.has(original)) {
      used.add(original)
      return original
    }
    const base = original || 'column'
    let n = original ? 2 : i + 1
    while (used.has(`${base}_${n}`) || written.has(`${base}_${n}`)) n++
    const name = `${base}_${n}`
    used.add(name)
    notes.push(
      original
        ? `The column name "${original}" is used more than once; column ${i + 1} was renamed "${name}".`
        : `Column ${i + 1} has no name; it was named "${name}".`,
    )
    return name
  })

  rows.forEach((row, i) => {
    if (row.length !== names.length) {
      throw new CsvError(
        `Data row ${i + 1} has ${row.length} ${row.length === 1 ? 'value' : 'values'}, but there are ${names.length} column names. Check the separator and quotes.`,
      )
    }
  })

  // Written by hand because JavaScript objects move number-like names
  // (such as "2024") to the front, which would reorder the columns.
  const objects = rows.map(
    (row) =>
      '  {\n' +
      names.map((name, i) => `    ${JSON.stringify(name)}: ${JSON.stringify(row[i])}`).join(',\n') +
      '\n  }',
  )
  return { json: objects.length ? `[\n${objects.join(',\n')}\n]` : '[]', rows: rows.length, notes }
}

function csvField(value: unknown, delimiter: Delimiter): string {
  const text =
    value === null || value === undefined
      ? ''
      : typeof value === 'object'
        ? JSON.stringify(value)
        : String(value)
  return text.includes(delimiter) || /["\r\n]|^\s|\s$/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

/** Turn a JSON object, or an array of objects, into CSV. */
export function jsonToCsv(text: string, delimiter: Delimiter): { csv: string; rows: number; notes: string[] } {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch (e) {
    throw new CsvError(`That is not valid JSON. ${e instanceof Error ? e.message : ''}`.trim())
  }
  const items = Array.isArray(data) ? data : [data]
  if (items.length === 0) throw new CsvError('The JSON list is empty, so there is nothing to convert.')
  const bad = items.findIndex((item) => typeof item !== 'object' || item === null || Array.isArray(item))
  if (bad !== -1) {
    throw new CsvError(
      Array.isArray(data)
        ? `Item ${bad + 1} is not an object. Use a list of objects, such as [{"name": "Ada"}].`
        : 'Use an object or a list of objects, such as [{"name": "Ada"}].',
    )
  }

  const objects = items as Record<string, unknown>[]
  const columns = [...new Set(objects.flatMap((o) => Object.keys(o)))]
  if (columns.length === 0) throw new CsvError('The objects are empty, so there are no columns.')

  const notes: string[] = []
  if (objects.some((o) => Object.values(o).some((v) => typeof v === 'object' && v !== null))) {
    notes.push('Lists and nested objects were written as JSON text inside their cells.')
  }

  const cell = (o: Record<string, unknown>, c: string) =>
    csvField(Object.prototype.hasOwnProperty.call(o, c) ? o[c] : '', delimiter)
  const lines = [
    columns.map((c) => csvField(c, delimiter)),
    ...objects.map((o) => columns.map((c) => cell(o, c))),
  ].map((fields) => {
    const line = fields.join(delimiter)
    // A lone empty value would look like a blank line, so quote it.
    return line === '' ? '""' : line
  })
  return { csv: lines.join('\r\n'), rows: objects.length, notes }
}
