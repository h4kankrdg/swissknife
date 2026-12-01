'use client'

import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { useT } from '@/components/i18n'
import { CopyButton } from '@/components/copy-button'
import { btnPrimary, btnSecondary } from '@/lib/ui'
import {
  WEB_EFFECTS,
  effectCss,
  effectHtml,
  reducedMotionCss,
  type EffectGroup,
} from '@/lib/web-toolkit'

const GROUPS: ('All effects' | EffectGroup)[] = [
  'All effects',
  'Loaders',
  'Progress bars',
  'Placeholders',
  'Buttons',
  'Switches',
  'Text effects',
]

const PAUSED = '*, *::before, *::after { animation-play-state: paused !important; }'

/** Shows an effect away from the site's own styles, so it looks like the copied code. */
function Preview({ html, css, dark, playing }: { html: string; css: string; dark: boolean; playing: boolean }) {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = host.current!.shadowRoot ?? host.current!.attachShadow({ mode: 'open' })
    root.innerHTML = `<style></style><div id="box">${html}</div>`
    // The example link has nowhere to go.
    const stopLinks = (event: Event) => {
      if ((event.target as Element).closest('a')) event.preventDefault()
    }
    root.addEventListener('click', stopLinks)
    return () => root.removeEventListener('click', stopLinks)
  }, [html])

  // Changing only the styles keeps switches as they were.
  useEffect(() => {
    host.current!.shadowRoot!.querySelector('style')!.textContent = `
:host { all: initial; display: block; }
#box { box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); place-items: center; min-height: 160px; padding: 16px; overflow: auto;
  background: ${dark ? '#18181b' : '#ffffff'}; color: ${dark ? '#ffffff' : '#18181b'}; }
${css}
${playing ? '' : PAUSED}`
  }, [html, css, dark, playing])

  return <div ref={host} />
}

function Slider({
  id,
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  id: string
  label: string
  value: number
  min: number
  max: number
  step: number
  onChange: (value: number) => void
}) {
  return (
    <div className="min-w-36 flex-1">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-foreground">
        {label}
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-10 w-full accent-primary"
      />
    </div>
  )
}

export function WebToolkit() {
  const t = useT()
  const [group, setGroup] = useState<(typeof GROUPS)[number]>('All effects')
  const [color, setColor] = useState('#da291c')
  const [size, setSize] = useState(100)
  const [speed, setSpeed] = useState(100)
  const [progress, setProgress] = useState(65)
  const [dark, setDark] = useState(false)
  // This only loads in the browser. People who prefer less motion can still press Play.
  const [playing, setPlaying] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  // Keeps the sliders smooth while all the previews update.
  const options = useDeferredValue(
    useMemo(() => ({ color, scale: size / 100, rate: speed / 100, progress }), [color, size, speed, progress]),
  )

  const results = useMemo(
    () =>
      WEB_EFFECTS.filter((e) => group === 'All effects' || e.group === group).map((effect) => {
        const css = effectCss(effect, options)
        const html = effectHtml(effect, effect.label ? t(effect.label) : '', options.progress)
        const fullCss = effect.speed || css.includes('transition:') ? `${css}\n${reducedMotionCss(effect)}` : css
        return { effect, html, css, fullCss, code: `<style>\n${fullCss}\n</style>\n\n${html}\n` }
      }),
    [group, options, t],
  )

  return (
    <div className="space-y-5">
      <div role="group" aria-label={t('Type of effect')} className="flex flex-wrap gap-2">
        {GROUPS.map((g) => (
          <button
            key={g}
            type="button"
            aria-pressed={group === g}
            className={group === g ? btnPrimary : btnSecondary}
            onClick={() => setGroup(g)}
          >
            {t(g)}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <div>
          <label htmlFor="effect-color" className="mb-1.5 block text-sm font-medium text-foreground">
            {t('Color')}
          </label>
          <input
            id="effect-color"
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="h-10 w-16 rounded-md border border-border bg-card p-1"
          />
        </div>
        <Slider id="effect-size" label={t('Size: {0}%', size)} value={size} min={50} max={150} step={10} onChange={setSize} />
        <Slider id="effect-speed" label={t('Speed: {0}%', speed)} value={speed} min={50} max={200} step={10} onChange={setSpeed} />
        {(group === 'All effects' || group === 'Progress bars') && (
          <Slider
            id="effect-progress"
            label={t('Progress: {0}%', progress)}
            value={progress}
            min={0}
            max={100}
            step={5}
            onChange={setProgress}
          />
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={btnSecondary} onClick={() => setPlaying(!playing)}>
          {playing ? t('Pause animations') : t('Play animations')}
        </button>
        <button type="button" aria-pressed={dark} className={dark ? btnPrimary : btnSecondary} onClick={() => setDark(!dark)}>
          {t('Dark background')}
        </button>
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {t('{0} effects', results.length)}
        </p>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2">
        {results.map(({ effect, html, css, fullCss, code }) => {
          const interactive =
            effect.group === 'Buttons' || effect.group === 'Switches' || effect.id === 'underline'
          return (
            <li key={effect.id} className="min-w-0 overflow-hidden rounded-lg border border-border">
              {/* Screen readers would otherwise announce every example as loading. */}
              <div aria-hidden={!interactive}>
                <Preview html={html} css={css} dark={dark} playing={playing} />
              </div>
              <div className="border-t border-border p-3">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="min-w-0 text-sm font-medium text-foreground">{t(effect.name)}</h2>
                  <CopyButton value={code} label={t('Copy code')} itemName={t(effect.name)} className="shrink-0 px-3" />
                </div>
                <details className="mt-2">
                  <summary className="cursor-pointer py-1 text-sm text-muted-foreground hover:text-foreground">
                    {t('Show HTML and CSS')}
                    <span className="sr-only">{` ${t(effect.name)}`}</span>
                  </summary>
                  {[
                    ['HTML', html],
                    ['CSS', fullCss],
                  ].map(([name, text]) => (
                    <div key={name} className="mt-2">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-xs font-medium text-muted-foreground">{name}</p>
                        <CopyButton value={text} label={t('Copy')} itemName={`${name}, ${t(effect.name)}`} className="px-3" />
                      </div>
                      <pre
                        tabIndex={0}
                        aria-label={`${name}, ${t(effect.name)}`}
                        className="mt-1.5 max-h-64 overflow-auto rounded-md bg-muted p-3 font-mono text-xs text-foreground"
                      >
                        {text}
                      </pre>
                    </div>
                  ))}
                </details>
              </div>
            </li>
          )
        })}
      </ul>

      <p className="text-sm text-muted-foreground">
        {t('Copy code gives you the CSS and HTML together, ready to paste into a page. The copied animations stop for people who have asked their device to reduce motion.')}
      </p>
      <p className="text-sm text-muted-foreground">
        {t('You can use, change and share the code for free, without credit, including in commercial projects. It comes as is, with no guarantees.')}
      </p>
    </div>
  )
}
