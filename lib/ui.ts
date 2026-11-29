/**
 * Shared button class strings. Buttons are given comfortable touch targets
 * (h-10 / 40px) and obvious button styling per the design rules.
 */
export const btnBase =
  'inline-flex h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50'

export const btnPrimary = `${btnBase} bg-primary text-primary-foreground hover:bg-primary/90`

export const btnSecondary = `${btnBase} border border-border bg-background text-foreground hover:bg-muted`

export const btnGhost = `${btnBase} text-foreground hover:bg-muted`

/** Shared look for inputs, selects and text areas; add a height and width. */
export const fieldBase =
  'rounded-md border border-border bg-card px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20'
