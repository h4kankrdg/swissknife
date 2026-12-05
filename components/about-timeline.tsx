'use client'

import { useEffect, useRef, useState } from 'react'
import { useT } from '@/components/i18n'

export interface Milestone {
  /** Already written in the page's language. */
  date: string
  title: string
  text: string
  /** How many tools the site had after this. */
  tools: number
}

/**
 * The project's history. Each step rises into view once, and a large
 * counter shows how many tools the site had at the step being read, so the
 * motion shows the project growing. People who ask for less motion see
 * every step at once.
 */
export function AboutTimeline({ milestones }: { milestones: Milestone[] }) {
  const t = useT()
  const [active, setActive] = useState(0)
  // Everything starts visible, so the history shows even without scripts.
  const [shown, setShown] = useState<Set<number>>(() => new Set(milestones.map((_, i) => i)))
  const items = useRef<(HTMLLIElement | null)[]>([])

  useEffect(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    // Only steps below the screen wait to rise in, so nothing in view disappears.
    const below = calm
      ? []
      : items.current.filter((item): item is HTMLLIElement => !!item && item.getBoundingClientRect().top > innerHeight * 0.9)
    if (below.length) {
      setShown((now) => {
        const next = new Set(now)
        for (const item of below) next.delete(Number(item.dataset.index))
        return next
      })
    }
    // A step counts as read when it crosses the middle of the screen.
    const reading = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index))
        }
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    const appearing = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const index = Number((entry.target as HTMLElement).dataset.index)
          setShown((now) => new Set(now).add(index))
          appearing.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    )
    for (const item of items.current) if (item) reading.observe(item)
    for (const item of below) appearing.observe(item)
    return () => {
      reading.disconnect()
      appearing.disconnect()
    }
  }, [milestones])

  const count = milestones[active]?.tools ?? 0

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_2fr] md:gap-12">
      {/* Stays in view while the steps scroll past, on larger screens. */}
      <div className="hidden md:block">
        <div className="sticky top-28">
          <p
            className="font-mono text-8xl font-medium tabular-nums tracking-tight text-foreground"
            aria-hidden="true"
          >
            {String(count).padStart(2, '0')}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">{t('tools at this point')}</p>
          <div className="mt-6 h-1 w-full bg-border">
            <div
              className="h-1 bg-primary transition-[width] duration-500 ease-out motion-reduce:transition-none"
              style={{ width: `${(count / (milestones.at(-1)?.tools || 1)) * 100}%` }}
            />
          </div>
        </div>
      </div>

      <ol className="relative border-l border-border">
        {milestones.map((step, i) => (
          <li
            key={i}
            ref={(el) => {
              items.current[i] = el
            }}
            data-index={i}
            className={`relative pb-12 pl-8 transition-[opacity,transform] duration-700 ease-out last:pb-0 motion-reduce:transition-none ${
              shown.has(i) ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`}
          >
            <span
              aria-hidden="true"
              className={`absolute -left-[5px] top-1.5 size-2.5 rounded-full border-2 transition-colors ${
                i <= active ? 'border-primary bg-primary' : 'border-border bg-background'
              }`}
            />
            <p className="font-mono text-xs text-muted-foreground">
              {step.date} · {t('{0} tools', step.tools)}
            </p>
            <h3 className="mt-1 text-xl font-medium tracking-tight text-foreground">{step.title}</h3>
            <p className="mt-2 max-w-xl text-base leading-relaxed text-muted-foreground">{step.text}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
