export type ProcessingMode = 'local' | 'server'
export type ToolStatus = 'available' | 'planned' | 'experimental' | 'disabled'
export type ToolSource = 'official' | 'community'

export type CategoryId =
  | 'files'
  | 'documents'
  | 'images'
  | 'audio'
  | 'video'
  | 'developer'
  | 'network'
  | 'security'
  | 'data'
  | 'text'
  | 'generators'
  | 'calculators'

export interface Category {
  id: CategoryId
  name: string
  description: string
}

export interface Tool {
  id: string
  name: string
  description: string
  category: CategoryId
  aliases: string[]
  source: ToolSource
  processing: ProcessingMode
  status: ToolStatus
  /** Short note shown on planned tool pages. */
  plannedNote?: string
}

export const CATEGORIES: Category[] = [
  { id: 'files', name: 'Files', description: 'Work with files and archives.' },
  {
    id: 'documents',
    name: 'Documents',
    description: 'Merge, split, and convert documents.',
  },
  { id: 'images', name: 'Images', description: 'Resize, compress, and convert images.' },
  { id: 'audio', name: 'Audio', description: 'Trim and convert audio.' },
  { id: 'video', name: 'Video', description: 'Convert and compress video.' },
  {
    id: 'developer',
    name: 'Developer',
    description: 'Format, validate, and inspect code and data.',
  },
  { id: 'network', name: 'Network', description: 'Inspect and test network things.' },
  {
    id: 'security',
    name: 'Security',
    description: 'Hashing, encoding, and safety checks.',
  },
  { id: 'data', name: 'Data', description: 'Transform and convert data formats.' },
  { id: 'text', name: 'Text', description: 'Clean, convert, and analyze text.' },
  {
    id: 'generators',
    name: 'Generators',
    description: 'Generate IDs, tokens, and placeholder data.',
  },
  {
    id: 'calculators',
    name: 'Calculators & Converters',
    description: 'Calculate and convert units and values.',
  },
]

export const TOOLS: Tool[] = [
  {
    id: 'json-formatter',
    name: 'JSON Formatter',
    description: 'Format, validate, or compact JSON.',
    category: 'developer',
    aliases: [
      'json pretty',
      'prettify json',
      'beautify json',
      'validate json',
      'minify json',
      'compact json',
      'format json',
      'json lint',
    ],
    source: 'official',
    processing: 'local',
    status: 'available',
  },
  {
    id: 'uuid-generator',
    name: 'UUID Generator',
    description: 'Generate secure random UUIDs.',
    category: 'generators',
    aliases: [
      'random id',
      'guid',
      'unique id',
      'uuid v4',
      'generate id',
      'identifier',
    ],
    source: 'official',
    processing: 'local',
    status: 'available',
  },
  {
    id: 'sha256-hash',
    name: 'SHA-256 Hash Generator',
    description: 'Create a SHA-256 hash from text.',
    category: 'security',
    aliases: [
      'check hash',
      'hash text',
      'sha256',
      'sha-256',
      'checksum',
      'digest',
      'hash generator',
    ],
    source: 'official',
    processing: 'local',
    status: 'available',
  },
  {
    id: 'text-case-converter',
    name: 'Text Case Converter',
    description: 'Convert text to common writing and code cases.',
    category: 'text',
    aliases: [
      'text uppercase',
      'lowercase',
      'camelcase',
      'snake case',
      'kebab case',
      'title case',
      'change case',
      'convert case',
    ],
    source: 'official',
    processing: 'local',
    status: 'available',
  },
  {
    id: 'image-compressor',
    name: 'Image Compressor',
    description: 'Make images smaller without leaving your browser.',
    category: 'images',
    aliases: [
      'make image smaller',
      'compress photo',
      'compress image',
      'reduce image size',
      'shrink picture',
      'optimize image',
    ],
    source: 'official',
    processing: 'local',
    status: 'planned',
    plannedNote:
      'Image processing will happen locally in your browser whenever supported.',
  },
  {
    id: 'pdf-merger',
    name: 'PDF Merger',
    description: 'Combine multiple PDF files into one.',
    category: 'documents',
    aliases: ['merge pdf', 'combine pdf', 'join pdf', 'pdf join'],
    source: 'official',
    processing: 'local',
    status: 'planned',
    plannedNote:
      'PDF merging will happen locally in your browser whenever supported.',
  },
  {
    id: 'qr-generator',
    name: 'QR Generator',
    description: 'Turn text or links into a QR code.',
    category: 'generators',
    aliases: ['qr code', 'make qr', 'generate qr', 'barcode'],
    source: 'official',
    processing: 'local',
    status: 'planned',
    plannedNote:
      'QR generation will happen locally in your browser whenever supported.',
  },
]

/**
 * IDs shown in the "Popular tools" section of the homepage, in order.
 * Only tools with status 'available' are shown; planned tools listed here
 * appear automatically once they are built.
 */
export const POPULAR_TOOL_IDS = [
  'json-formatter',
  'image-compressor',
  'pdf-merger',
  'qr-generator',
  'sha256-hash',
  'uuid-generator',
  'text-case-converter',
]

export function getTool(id: string): Tool | undefined {
  return TOOLS.find((t) => t.id === id)
}

export function getCategory(id: string): Category | undefined {
  return CATEGORIES.find((c) => c.id === id)
}

export function getToolsByCategory(id: CategoryId): Tool[] {
  return TOOLS.filter((t) => t.category === id)
}

/**
 * Categories that contain at least one tool (available or planned), in
 * CATEGORIES order. Empty categories stay defined but are not linked from
 * navigation until a tool is added to them.
 */
export function getCategoriesWithTools(): Category[] {
  return CATEGORIES.filter((c) => TOOLS.some((t) => t.category === c.id))
}

export function getPopularTools(): Tool[] {
  return POPULAR_TOOL_IDS.map((id) => getTool(id)).filter(
    (t): t is Tool => t?.status === 'available',
  )
}
