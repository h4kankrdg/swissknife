'use client'

import dynamic from 'next/dynamic'
import type { ComponentType } from 'react'
import { useT } from '@/components/i18n'
import { ToolErrorBoundary } from '@/components/tool-error-boundary'

function Loading() {
  const t = useT()
  return (
    <div className="rounded-lg border border-border bg-muted/40 p-8 text-center text-sm text-muted-foreground">
      {t('Loading tool…')}
    </div>
  )
}

/**
 * Each functional tool is loaded on demand so the home page and search
 * never need to bundle every tool implementation.
 */
const REGISTRY: Record<string, ComponentType> = {
  'json-formatter': dynamic(
    () => import('@/components/tools/json-formatter').then((m) => m.JsonFormatter),
    { loading: Loading },
  ),
  'uuid-generator': dynamic(
    () => import('@/components/tools/uuid-generator').then((m) => m.UuidGenerator),
    { loading: Loading },
  ),
  'sha256-hash': dynamic(
    () => import('@/components/tools/sha256-hash').then((m) => m.Sha256Hash),
    { loading: Loading },
  ),
  'text-case-converter': dynamic(
    () =>
      import('@/components/tools/text-case-converter').then(
        (m) => m.TextCaseConverter,
      ),
    { loading: Loading },
  ),
  'image-compressor': dynamic(
    () => import('@/components/tools/image-compressor').then((m) => m.ImageCompressor),
    { loading: Loading },
  ),
  'qr-generator': dynamic(
    () => import('@/components/tools/qr-generator').then((m) => m.QrGenerator),
    { loading: Loading },
  ),
  'pdf-merger': dynamic(
    () => import('@/components/tools/pdf-merger').then((m) => m.PdfMerger),
    { loading: Loading },
  ),
  'pdf-splitter': dynamic(
    () => import('@/components/tools/pdf-splitter').then((m) => m.PdfSplitter),
    { loading: Loading },
  ),
  'images-to-pdf': dynamic(
    () => import('@/components/tools/images-to-pdf').then((m) => m.ImagesToPdf),
    { loading: Loading },
  ),
  'audio-cutter': dynamic(
    () => import('@/components/tools/audio-cutter').then((m) => m.AudioCutter),
    { loading: Loading },
  ),
  'screen-recorder': dynamic(
    () => import('@/components/tools/screen-recorder').then((m) => m.ScreenRecorder),
    { loading: Loading },
  ),
  'csv-json-converter': dynamic(
    () => import('@/components/tools/csv-json-converter').then((m) => m.CsvJsonConverter),
    { loading: Loading },
  ),
  'word-counter': dynamic(
    () => import('@/components/tools/word-counter').then((m) => m.WordCounter),
    { loading: Loading },
  ),
  'password-generator': dynamic(
    () => import('@/components/tools/password-generator').then((m) => m.PasswordGenerator),
    { loading: Loading },
  ),
  'unit-converter': dynamic(
    () => import('@/components/tools/unit-converter').then((m) => m.UnitConverter),
    { loading: Loading },
  ),
  'fancy-text-generator': dynamic(
    () => import('@/components/tools/fancy-text-generator').then((m) => m.FancyTextGenerator),
    { loading: Loading },
  ),
  'background-remover': dynamic(
    () => import('@/components/tools/background-remover').then((m) => m.BackgroundRemover),
    { loading: Loading },
  ),
  'photo-upscaler': dynamic(
    () => import('@/components/tools/photo-upscaler').then((m) => m.PhotoUpscaler),
    { loading: Loading },
  ),
  transcriber: dynamic(
    () => import('@/components/tools/transcriber').then((m) => m.Transcriber),
    { loading: Loading },
  ),
  'video-converter': dynamic(
    () => import('@/components/tools/video-converter').then((m) => m.VideoConverter),
    { loading: Loading },
  ),
  'metadata-remover': dynamic(
    () => import('@/components/tools/metadata-remover').then((m) => m.MetadataRemover),
    { loading: Loading },
  ),
  'web-toolkit': dynamic(
    () => import('@/components/tools/web-toolkit').then((m) => m.WebToolkit),
    { loading: Loading, ssr: false },
  ),
  'file-transfer': dynamic(
    () => import('@/components/tools/file-transfer').then((m) => m.FileTransfer),
    { loading: Loading, ssr: false },
  ),
}

export function ToolRunner({ toolId }: { toolId: string }) {
  const t = useT()
  const Component = REGISTRY[toolId]

  if (!Component) {
    return (
      <div className="rounded-lg border border-border bg-muted/40 p-8 text-sm text-muted-foreground">
        {t('This tool is not available yet.')}
      </div>
    )
  }

  return (
    <ToolErrorBoundary>
      <Component />
    </ToolErrorBoundary>
  )
}
