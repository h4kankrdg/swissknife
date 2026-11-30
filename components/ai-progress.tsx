'use client'

import { useT } from '@/components/i18n'
import { useEffect, useRef, useState } from 'react'
import { formatBytes, formatTimeLeft } from '@/lib/format'
import { cn } from '@/lib/utils'

/** Estimates the seconds left from the speed so far, after watching for a moment. */
function useSecondsLeft(loaded: number | undefined, total: number | undefined, on: boolean) {
  const first = useRef<{ time: number; loaded: number } | null>(null)
  const [left, setLeft] = useState<number | null>(null)
  useEffect(() => {
    if (!on || loaded === undefined || total === undefined) return
    const time = performance.now()
    // Going backwards means that the download started again.
    if (!first.current || loaded < first.current.loaded) first.current = { time, loaded }
    const seconds = (time - first.current.time) / 1000
    const bytes = loaded - first.current.loaded
    if (seconds >= 2 && bytes > 0) setLeft(((total - loaded) * seconds) / bytes)
  }, [loaded, total, on])
  return on ? left : null
}

/** A labelled progress bar. Without a total, it shows that work is ongoing. */
export function AiProgressBar({
  label,
  loaded,
  total,
  showBytes = false,
  showTimeLeft = showBytes,
}: {
  label: string
  loaded?: number
  total?: number
  showBytes?: boolean
  showTimeLeft?: boolean
}) {
  const t = useT()
  const known = loaded !== undefined && total !== undefined && total > 0
  const secondsLeft = useSecondsLeft(loaded, total, showTimeLeft)
  const percent = known ? Math.min(100, Math.floor((loaded / total) * 100)) : undefined
  return (
    <div className="space-y-2 rounded-md border border-border bg-muted/40 p-3 text-sm text-foreground">
      <p className="flex flex-wrap justify-between gap-2">
        <span role="status">{label}</span>
        {known && (
          <span className="tabular-nums text-muted-foreground">
            {showBytes && `${t('{0} of {1}', formatBytes(loaded), formatBytes(total))} · `}
            {percent}%{secondsLeft !== null && ` · ${t(formatTimeLeft(secondsLeft))}`}
          </span>
        )}
      </p>
      <progress
        aria-label={label}
        max={100}
        value={percent}
        // Browsers only allow a custom color once their own style is off.
        className={cn(
          'h-2 w-full appearance-none overflow-hidden rounded-full border-0 bg-border',
          '[&::-webkit-progress-bar]:bg-border [&::-webkit-progress-value]:bg-primary [&::-moz-progress-bar]:bg-primary',
          !known && 'animate-pulse motion-reduce:animate-none',
        )}
      />
    </div>
  )
}
