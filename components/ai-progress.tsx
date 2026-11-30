import { formatBytes } from '@/lib/format'
import { cn } from '@/lib/utils'

/** A labelled progress bar. Without a total, it shows that work is ongoing. */
export function AiProgressBar({
  label,
  loaded,
  total,
  showBytes = false,
}: {
  label: string
  loaded?: number
  total?: number
  showBytes?: boolean
}) {
  const known = loaded !== undefined && total !== undefined && total > 0
  const percent = known ? Math.min(100, Math.floor((loaded / total) * 100)) : undefined
  return (
    <div className="space-y-2 rounded-md border border-border bg-muted/40 p-3 text-sm text-foreground">
      <p className="flex flex-wrap justify-between gap-2">
        <span role="status">{label}</span>
        {known && (
          <span className="tabular-nums text-muted-foreground">
            {showBytes && `${formatBytes(loaded)} of ${formatBytes(total)} · `}
            {percent}%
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
