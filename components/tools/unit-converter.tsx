'use client'

import { useT } from '@/components/i18n'
import { useState } from 'react'
import { CopyButton } from '@/components/copy-button'
import { btnSecondary, fieldBase } from '@/lib/ui'
import { convertUnit, formatAmount, parseAmount, UNIT_GROUPS } from '@/lib/units'

export function UnitConverter() {
  const t = useT()
  const [group, setGroup] = useState(UNIT_GROUPS[0])
  const [from, setFrom] = useState(group.from)
  const [to, setTo] = useState(group.to)
  const [amount, setAmount] = useState('1')

  function chooseGroup(id: string) {
    const next = UNIT_GROUPS.find((g) => g.id === id)
    if (!next) return
    setGroup(next)
    setFrom(next.from)
    setTo(next.to)
  }

  const parsed = parseAmount(amount)
  const result = parsed.ok ? convertUnit(group.id, parsed.value, from, to) : parsed
  const label = (id: string) => t(group.units.find((x) => x.id === id)?.label ?? '')

  const unitSelect = (id: string, text: string, value: string, onChange: (v: string) => void) => (
    <div className="min-w-0 flex-1 basis-48">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-foreground">
        {t(text)}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${fieldBase} h-10 w-full`}
      >
        {group.units.map((unit) => (
          <option key={unit.id} value={unit.id}>
            {t(unit.label)}
          </option>
        ))}
      </select>
    </div>
  )

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-4">
        <div>
          <label htmlFor="unit-group" className="mb-1.5 block text-sm font-medium text-foreground">
            {t('Type')}
          </label>
          <select
            id="unit-group"
            value={group.id}
            onChange={(e) => chooseGroup(e.target.value)}
            className={`${fieldBase} h-10`}
          >
            {UNIT_GROUPS.map((g) => (
              <option key={g.id} value={g.id}>
                {t(g.label)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="unit-amount" className="mb-1.5 block text-sm font-medium text-foreground">
            {t('Amount')}
          </label>
          <input
            id="unit-amount"
            type="text"
            inputMode={group.id === 'temperature' ? 'text' : 'decimal'}
            autoComplete="off"
            maxLength={40}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            aria-invalid={result.ok ? undefined : true}
            aria-describedby="unit-result"
            className={`${fieldBase} h-10 w-48`}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        {unitSelect('unit-from', 'From', from, setFrom)}
        <button
          type="button"
          className={btnSecondary}
          onClick={() => {
            setFrom(to)
            setTo(from)
          }}
        >
          {t('Swap')}
        </button>
        {unitSelect('unit-to', 'To', to, setTo)}
      </div>

      <div id="unit-result" aria-live="polite">
        {parsed.ok && result.ok ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-muted/40 p-4">
            <div className="min-w-0">
              <p className="break-words text-sm text-muted-foreground">
                {formatAmount(parsed.value)} {label(from)} =
              </p>
              <p className="break-words text-2xl font-semibold text-foreground">
                {formatAmount(result.value)}{' '}
                <span className="text-base font-medium">{label(to)}</span>
              </p>
            </div>
            <CopyButton value={formatAmount(result.value)} className="h-9 px-3" />
          </div>
        ) : (
          !result.ok && <p className="text-sm text-destructive">{t(result.message)}</p>
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        {t('Results are rounded to 10 significant digits. You can use a dot or comma for decimals.')}
      </p>
    </div>
  )
}
