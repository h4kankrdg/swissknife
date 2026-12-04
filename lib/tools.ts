/** 'shared' stores encrypted files to share, or sends them straight to someone else. */
export type ProcessingMode = 'local' | 'shared' | 'server'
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
  /** The tool downloads an AI model from Hugging Face, which its page must say. */
  usesAiModel?: boolean
  /** Short note shown on planned tool pages. */
  plannedNote?: string
}

export const CATEGORIES: Category[] = [
  { id: 'files', name: 'Files', description: 'Send files, or check them and remove their hidden data.' },
  {
    id: 'documents',
    name: 'Documents',
    description: 'Merge, split, and convert documents.',
  },
  { id: 'images', name: 'Images', description: 'Resize, compress, and convert images.' },
  {
    id: 'audio',
    name: 'Audio',
    description: 'Cut audio, save the sound from videos, and turn speech into text.',
  },
  { id: 'video', name: 'Video', description: 'Record, convert, shrink and trim videos.' },
  {
    id: 'developer',
    name: 'Developer',
    description: 'Work with code and data, and get effects for websites.',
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
    status: 'available',
  },
  {
    id: 'pdf-merger',
    name: 'PDF Merger',
    description: 'Combine multiple PDF files into one.',
    category: 'documents',
    aliases: ['merge pdf', 'combine pdf', 'join pdf', 'pdf join'],
    source: 'official',
    processing: 'local',
    status: 'available',
  },
  {
    id: 'qr-generator',
    name: 'QR Generator',
    description: 'Turn text or links into a QR code.',
    category: 'generators',
    aliases: ['qr code', 'make qr', 'generate qr', 'barcode'],
    source: 'official',
    processing: 'local',
    status: 'available',
  },
  {
    id: 'pdf-splitter',
    name: 'PDF Splitter',
    description: 'Save chosen pages of a PDF as a new file.',
    category: 'documents',
    aliases: [
      'split pdf',
      'extract pdf pages',
      'separate pdf',
      'remove pdf pages',
      'delete pdf pages',
      'reorder pdf pages',
      'pdf cutter',
    ],
    source: 'official',
    processing: 'local',
    status: 'available',
  },
  {
    id: 'images-to-pdf',
    name: 'Images to PDF',
    description: 'Turn photos and images into one PDF.',
    category: 'documents',
    aliases: [
      'jpg to pdf',
      'jpeg to pdf',
      'png to pdf',
      'webp to pdf',
      'photo to pdf',
      'picture to pdf',
      'image to pdf',
      'combine images',
    ],
    source: 'official',
    processing: 'local',
    status: 'available',
  },
  {
    id: 'audio-cutter',
    name: 'Audio Cutter',
    description: 'Cut audio, or save the sound from a video, as a WAV file.',
    category: 'audio',
    aliases: [
      'trim audio',
      'cut mp3',
      'mp3 cutter',
      'trim song',
      'ringtone maker',
      'extract audio from video',
      'video to audio',
      'mp4 to wav',
      'mp3 to wav',
    ],
    source: 'official',
    processing: 'local',
    status: 'available',
  },
  {
    id: 'screen-recorder',
    name: 'Screen Recorder',
    description: 'Record your screen, a window or a tab as a video.',
    category: 'video',
    aliases: [
      'record screen',
      'screen capture',
      'screen recording',
      'record video',
      'capture screen',
      'record tab',
    ],
    source: 'official',
    processing: 'local',
    status: 'available',
  },
  {
    id: 'csv-json-converter',
    name: 'CSV / JSON Converter',
    description: 'Convert CSV to JSON, or JSON to CSV.',
    category: 'data',
    aliases: [
      'csv to json',
      'json to csv',
      'convert csv',
      'excel to json',
      'json to excel',
      'spreadsheet to json',
      'tsv to json',
    ],
    source: 'official',
    processing: 'local',
    status: 'available',
  },
  {
    id: 'word-counter',
    name: 'Word Counter',
    description: 'Count words, characters, sentences and reading time.',
    category: 'text',
    aliases: [
      'count words',
      'character counter',
      'letter count',
      'character count',
      'essay length',
      'reading time',
      'sentence counter',
    ],
    source: 'official',
    processing: 'local',
    status: 'available',
  },
  {
    id: 'password-generator',
    name: 'Password Generator',
    description: 'Create a strong, random password.',
    category: 'security',
    aliases: [
      'random password',
      'strong password',
      'create password',
      'make password',
      'secure password',
      'passcode',
    ],
    source: 'official',
    processing: 'local',
    status: 'available',
  },
  {
    id: 'unit-converter',
    name: 'Unit Converter',
    description: 'Convert length, weight, temperature, volume and more.',
    category: 'calculators',
    aliases: [
      'cm to inches',
      'kg to lbs',
      'celsius to fahrenheit',
      'km to miles',
      'liters to gallons',
      'measurement converter',
      'metric converter',
      'mph to kmh',
      'mb to gb',
      'feet to meters',
    ],
    source: 'official',
    processing: 'local',
    status: 'available',
  },
  {
    id: 'fancy-text-generator',
    name: 'Fancy Text Generator',
    description: 'See your text in over 100 fancy styles you can copy and paste.',
    category: 'text',
    aliases: [
      'fancy fonts',
      'font generator',
      'font tester',
      'instagram fonts',
      'discord fonts',
      'cool text',
      'bold text',
      'cursive text',
      'gothic text',
      'bubble text',
      'small caps',
      'upside down text',
      'strikethrough text',
      'unicode text',
      'nickname generator',
    ],
    source: 'official',
    processing: 'local',
    status: 'available',
  },
  {
    id: 'background-remover',
    name: 'Background Remover',
    description: 'Cut out people, pets and objects, and save them as a transparent PNG.',
    category: 'images',
    aliases: [
      'remove background',
      'bg remover',
      'transparent background',
      'transparent png',
      'cut out image',
      'cutout',
      'photo background',
      'change background',
      'white background',
      'product photo',
      'profile picture',
      'ai',
    ],
    source: 'official',
    processing: 'local',
    status: 'available',
    usesAiModel: true,
  },
  {
    id: 'photo-upscaler',
    name: 'AI Photo Upscaler',
    description: 'Make small or blurry photos 2 or 4 times larger and sharper with AI.',
    category: 'images',
    aliases: [
      'upscale',
      'upscaler',
      'image upscaler',
      'enlarge photo',
      'enlarge image',
      'increase resolution',
      'enhance photo',
      'sharpen photo',
      'super resolution',
      'make image bigger',
      'improve quality',
      'hd',
      'real-esrgan',
      'ai',
    ],
    source: 'official',
    processing: 'local',
    status: 'available',
  },
  {
    id: 'transcriber',
    name: 'Audio & Video Transcriber',
    description: 'Turn speech in MP3, MP4 and other files into text or subtitles, in 57 languages.',
    category: 'audio',
    aliases: [
      'transcribe',
      'transcription',
      'transcript',
      'speech to text',
      'audio to text',
      'video to text',
      'mp3 to text',
      'mp4 to text',
      'subtitle generator',
      'srt',
      'vtt',
      'captions',
      'turkish transcription',
      'voice notes',
      'whisper',
      'ai',
    ],
    source: 'official',
    processing: 'local',
    status: 'available',
    usesAiModel: true,
  },
  {
    id: 'video-converter',
    name: 'Video Converter',
    description: 'Convert videos to MP4, make them smaller, trim them or save just the sound.',
    category: 'video',
    aliases: [
      'compress video',
      'video compressor',
      'reduce video size',
      'shrink video',
      'make video smaller',
      'trim video',
      'cut video',
      'video cutter',
      'mov to mp4',
      'webm to mp4',
      'mkv to mp4',
      'video to mp4',
      'video to audio',
      'extract audio',
      'mp4 to m4a',
      'remove sound from video',
      'mute video',
      'discord',
    ],
    source: 'official',
    processing: 'local',
    status: 'available',
  },
  {
    id: 'metadata-remover',
    name: 'Metadata Inspector & Remover',
    description: 'See and remove hidden data in photos and PDFs, such as location and author.',
    category: 'files',
    aliases: [
      'metadata',
      'exif',
      'exif viewer',
      'exif remover',
      'remove exif',
      'remove metadata',
      'view metadata',
      'photo location',
      'remove location from photo',
      'remove gps',
      'photo privacy',
      'pdf metadata',
      'remove author from pdf',
      'strip metadata',
      'xmp',
      'iptc',
      'ai prompt in image',
    ],
    source: 'official',
    processing: 'local',
    status: 'available',
  },
  {
    id: 'web-toolkit',
    name: 'Web Toolkit',
    description:
      'Get loading animations, progress bars, buttons and more for your website. Customize them and copy the code.',
    category: 'developer',
    aliases: [
      'css loader',
      'loading animation',
      'loading bar',
      'loading spinner',
      'progress bar',
      'css spinner',
      'css animation',
      'skeleton loader',
      'css button',
      'button hover effect',
      'toggle switch',
      'text animation',
      'html css snippets',
      'web design',
      'ui components',
    ],
    source: 'official',
    processing: 'local',
    status: 'available',
  },
  {
    id: 'file-transfer',
    name: 'File Sharing',
    description: 'Upload a file and share it with a link for 7 days, or send big files straight to someone.',
    category: 'files',
    aliases: [
      'send file',
      'upload file',
      'file upload',
      'file hosting',
      'share link',
      'mediafire',
      'wetransfer',
      'google drive',
      'share file',
      'file sharing',
      'download link',
      'send large files',
      'transfer files',
      'p2p',
      'peer to peer',
      'file link',
      'phone to pc',
      'pc to phone',
      'send video',
      'webrtc',
    ],
    source: 'official',
    processing: 'shared',
    status: 'available',
  },
]

/**
 * Default "Popular tools" on the homepage, in order. Admins can replace
 * this list in the admin panel. Only tools with status 'available' are shown; planned tools listed here
 * appear automatically once they are built.
 */
export const POPULAR_TOOL_IDS = [
  'background-remover',
  'transcriber',
  'fancy-text-generator',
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

/**
 * Categories that contain at least one of the given tools, in CATEGORIES
 * order. Pass the visible tools, so a category whose tools are all hidden
 * is not linked from navigation. Empty categories stay defined.
 */
export function getCategoriesWithTools(tools: Tool[]): Category[] {
  return CATEGORIES.filter((c) => tools.some((t) => t.category === c.id))
}
