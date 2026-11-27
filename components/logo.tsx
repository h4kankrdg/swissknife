import { cn } from '@/lib/utils'

interface LogoProps {
  /** Size of the emblem in pixels. */
  size?: number
  withWordmark?: boolean
  className?: string
}

/**
 * The Swiss Knife emblem: a red circle with a white cross, paired with a
 * clean wordmark. Geometric and legible at small sizes.
 */
export function Logo({ size = 28, withWordmark = true, className }: LogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        role="img"
        aria-label="Swiss Knife"
        className="shrink-0"
      >
        <circle cx="16" cy="16" r="16" fill="var(--color-primary)" />
        <rect x="14" y="7" width="4" height="18" rx="0.5" fill="white" />
        <rect x="7" y="14" width="18" height="4" rx="0.5" fill="white" />
      </svg>
      {withWordmark && (
        <span className="text-[15px] font-semibold tracking-tight text-foreground">
          Swiss Knife
        </span>
      )}
    </span>
  )
}
