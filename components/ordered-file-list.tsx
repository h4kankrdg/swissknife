'use client'

import { useT } from '@/components/i18n'
const iconBtn =
  'inline-flex size-9 items-center justify-center rounded-md border border-border bg-background text-foreground hover:bg-muted disabled:pointer-events-none disabled:opacity-40'

function Icon({ d }: { d: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={d} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** A numbered list of files that can be moved up, moved down or removed. */
export function OrderedFileList({
  items,
  disabled,
  onMove,
  onRemove,
}: {
  items: { id: number; name: string; detail: string }[]
  disabled: boolean
  onMove: (index: number, delta: -1 | 1) => void
  onRemove: (id: number) => void
}) {
  const t = useT()
  return (
    <ol className="space-y-2">
      {items.map((item, index) => (
        <li
          key={item.id}
          className="flex items-center gap-3 rounded-md border border-border bg-card px-3 py-2"
        >
          <span className="w-6 shrink-0 text-right text-sm text-muted-foreground">{index + 1}.</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground" title={item.name}>
              {item.name}
            </p>
            <p className="text-xs text-muted-foreground">{item.detail}</p>
          </div>
          <div className="flex shrink-0 gap-1">
            <button
              type="button"
              className={iconBtn}
              onClick={() => onMove(index, -1)}
              disabled={disabled || index === 0}
              aria-label={t('Move {0} up', item.name)}
            >
              <Icon d="M6 15l6-6 6 6" />
            </button>
            <button
              type="button"
              className={iconBtn}
              onClick={() => onMove(index, 1)}
              disabled={disabled || index === items.length - 1}
              aria-label={t('Move {0} down', item.name)}
            >
              <Icon d="M6 9l6 6 6-6" />
            </button>
            <button
              type="button"
              className={iconBtn}
              onClick={() => onRemove(item.id)}
              disabled={disabled}
              aria-label={t('Remove {0}', item.name)}
            >
              <Icon d="M6 6l12 12M18 6L6 18" />
            </button>
          </div>
        </li>
      ))}
    </ol>
  )
}

/** A copy of the list with one item moved up (-1) or down (1). */
export function moveItem<T>(list: T[], index: number, delta: -1 | 1): T[] {
  const next = [...list]
  const [item] = next.splice(index, 1)
  next.splice(index + delta, 0, item)
  return next
}
