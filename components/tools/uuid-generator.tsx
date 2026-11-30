'use client'

import { useT } from '@/components/i18n'
import { useState } from 'react'
import { CopyButton } from '@/components/copy-button'
import { btnPrimary } from '@/lib/ui'

const MIN = 1
const MAX = 100

function generateUuid(): string {
  // Prefer the native crypto UUID; fall back to crypto.getRandomValues.
  if (typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0'))
  return `${hex.slice(0, 4).join('')}-${hex.slice(4, 6).join('')}-${hex
    .slice(6, 8)
    .join('')}-${hex.slice(8, 10).join('')}-${hex.slice(10, 16).join('')}`
}

export function UuidGenerator() {
  const t = useT()
  const [quantity, setQuantity] = useState(1)
  const [uuids, setUuids] = useState<string[]>([])

  function generate() {
    const count = Math.min(MAX, Math.max(MIN, Math.floor(quantity) || MIN))
    setQuantity(count)
    setUuids(Array.from({ length: count }, generateUuid))
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label
            htmlFor="uuid-qty"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            {t('How many? ({0}–{1})', MIN, MAX)}
          </label>
          <input
            id="uuid-qty"
            type="number"
            min={MIN}
            max={MAX}
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            className="h-10 w-28 rounded-md border border-border bg-card px-3 text-sm text-foreground outline-none focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
          />
        </div>
        <button type="button" className={btnPrimary} onClick={generate}>
          {t('Generate UUIDs')}
        </button>
      </div>

      {uuids.length > 0 && (
        <div aria-live="polite">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-foreground">
              {t('Result ({0})', uuids.length)}
            </span>
            <CopyButton value={uuids.join('\n')} className="h-9 px-3" />
          </div>
          <pre className="max-h-80 overflow-auto rounded-md border border-border bg-muted/40 p-3 font-mono text-sm text-foreground">
            {uuids.join('\n')}
          </pre>
        </div>
      )}
    </div>
  )
}
