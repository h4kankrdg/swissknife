'use client'

import { useT } from '@/components/i18n'
import { useState } from 'react'
import { CopyButton } from '@/components/copy-button'
import { btnPrimary } from '@/lib/ui'
import {
  generatePassword,
  LENGTH_MAX,
  LENGTH_MIN,
  passwordBits,
  type CharacterSet,
  type PasswordOptions,
} from '@/lib/password'

const SETS: { id: CharacterSet; label: string }[] = [
  { id: 'lower', label: 'Lowercase letters (a-z)' },
  { id: 'upper', label: 'Uppercase letters (A-Z)' },
  { id: 'digits', label: 'Numbers (0-9)' },
  { id: 'symbols', label: 'Symbols (!@#$…)' },
]

function strength(bits: number): string {
  if (bits < 50) return 'Weak'
  if (bits < 70) return 'Fair'
  if (bits < 100) return 'Strong'
  return 'Very strong'
}

const checkbox = 'size-4 accent-primary'

export function PasswordGenerator() {
  const t = useT()
  const [options, setOptions] = useState<PasswordOptions>({
    length: 20,
    sets: ['lower', 'upper', 'digits', 'symbols'],
    avoidLookalikes: false,
  })
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  function change(next: Partial<PasswordOptions>) {
    setOptions((prev) => ({ ...prev, ...next }))
    // The old password no longer matches the options.
    setPassword('')
    setError(null)
  }

  function generate() {
    try {
      setPassword(generatePassword(options))
      setError(null)
    } catch (e) {
      setPassword('')
      setError(e instanceof Error ? e.message : 'Could not create a password.')
    }
  }

  const bits = passwordBits(options)

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="password-length" className="mb-1.5 block text-sm font-medium text-foreground">
          {t('Length: {0}', options.length)}
        </label>
        <input
          id="password-length"
          type="range"
          min={LENGTH_MIN}
          max={LENGTH_MAX}
          value={options.length}
          onChange={(e) => change({ length: Number(e.target.value) })}
          className="h-10 w-full max-w-md accent-primary"
        />
      </div>

      <fieldset aria-describedby={error ? 'password-error' : undefined}>
        <legend className="mb-1.5 text-sm font-medium text-foreground">{t('Include')}</legend>
        <div className="grid gap-x-4 sm:grid-cols-2">
          {SETS.map(({ id, label }) => (
            <label key={id} className="flex min-h-10 items-center gap-2.5 text-sm text-foreground">
              <input
                type="checkbox"
                className={checkbox}
                checked={options.sets.includes(id)}
                onChange={(e) =>
                  change({
                    sets: SETS.map((s) => s.id).filter((s) =>
                      s === id ? e.target.checked : options.sets.includes(s),
                    ),
                  })
                }
              />
              {t(label)}
            </label>
          ))}
          <label className="flex min-h-10 items-center gap-2.5 text-sm text-foreground">
            <input
              type="checkbox"
              className={checkbox}
              checked={options.avoidLookalikes}
              onChange={(e) => change({ avoidLookalikes: e.target.checked })}
            />
            {t('Leave out lookalikes (I, l, 1, O, 0, o)')}
          </label>
        </div>
      </fieldset>

      <button type="button" className={btnPrimary} onClick={generate}>
        {t('Generate password')}
      </button>

      <div aria-live="polite">
        {error && (
          <p id="password-error" role="alert" className="text-sm text-destructive">
            {t(error)}
          </p>
        )}
        {password && (
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-foreground">
                {t('{0} ({1} bits)', t(strength(bits)), Math.floor(bits))}
              </span>
              <CopyButton value={password} label={t('Copy password')} className="h-9 px-3" />
            </div>
            <p className="break-all rounded-md border border-border bg-muted/40 p-3 font-mono text-base text-foreground">
              {password}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              {t('It is made in your browser and never saved or sent. Use a different password for each account, and keep them in a password manager.')}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
