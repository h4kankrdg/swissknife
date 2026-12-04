'use client'

import { useT } from '@/components/i18n'
import { rich } from '@/lib/rich-text'
import type { ProcessingMode } from '@/lib/tools'

function ShieldIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="mt-0.5 shrink-0"
    >
      <path
        d="M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function InfoIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="mt-0.5 shrink-0"
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
      <path d="M12 11v5M12 8h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

/**
 * The processing privacy disclosure shown near the top of every tool.
 * Uses text + icon (not color alone) so meaning is never color-dependent.
 */
export function PrivacyNotice({
  mode,
  usesAiModel = false,
  serverNote,
}: {
  mode: ProcessingMode
  usesAiModel?: boolean
  serverNote?: string
}) {
  const t = useT()
  if (mode === 'local') {
    return (
      <div
        role="note"
        className="flex items-start gap-2 rounded-md border border-success/30 bg-success-surface px-3 py-2.5 text-sm text-success"
      >
        <ShieldIcon />
        <p className="leading-relaxed">
          {rich(t('{0} — your data stays in your browser. Nothing is uploaded.'), <span className="font-semibold">{t('Processed locally')}</span>)}
          {usesAiModel &&
            ` ${t('The AI model is downloaded from Hugging Face, which can see your IP address but not your files.')}`}
        </p>
      </div>
    )
  }

  return (
    <div
      role="note"
      className="flex items-start gap-2 rounded-md border border-info/30 bg-info-surface px-3 py-2.5 text-sm text-info"
    >
      <InfoIcon />
      <p className="leading-relaxed">
        {mode === 'shared'
          ? rich(t("{0} — uploaded files are encrypted on your device before they're stored for 7 days, so we can't open them or see their names. Direct sending stores nothing, but the other person may see your IP address, and so can Cloudflare, which helps you connect."), <span className="font-semibold">{t('Encrypted sharing')}</span>)
          : rich(t('{0} — your file will be processed temporarily and deleted automatically.'), <span className="font-semibold">{t('Server processing required')}</span>)}
        {serverNote ? ` ${t(serverNote)}` : ''}
      </p>
    </div>
  )
}
