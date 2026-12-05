'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { Link, useLang } from '@/components/i18n'
import { localPath } from '@/lib/i18n'
import type { Tool } from '@/lib/tools'

/*
 * The homepage's pocket knife, drawn in characters. The blades are made of
 * the letters of the popular tools' names, and the handle of . : = + # % @ in
 * the accent red, with the cross left empty. A pointed-at blade turns red
 * and opens its tool when clicked. The same tools are listed below it.
 *
 * It is drawn as soon as it's ready, without waiting for an animation, so
 * it also shows in background tabs and on slow devices.
 *
 * The shape is drawn as SVG once per size, then read cell by cell. This is
 * unslop's glyph treatment, by Damir Sokolovsky (@heydamir), CC BY 4.0.
 */

const VIEW = { x: 20, y: 8, width: 730, height: 392 }
const PIVOT = { x: 432, y: 312 }
const LENGTH = 300
const WIDTH = 40
const ANGLES = [-6, -24, -42, -60, -78]
/** Character cells, smaller on phones so the knife keeps its detail. */
const cellFor = (width: number) => (width < 560 ? { width: 5, height: 8 } : { width: 8, height: 12 })
/** From the lightest part of the handle to the darkest. */
const RAMP = '.:-=+*#%@'
const HANDLE = 20
const CROSS = 30
const RIVET = 40

function tip(index: number): string {
  const h = WIDTH / 2
  const end = LENGTH
  switch (index % 5) {
    case 0: // knife blade
      return `M0 ${-h} L${end - 40} ${-h} Q${end - 6} ${-h} ${end} ${h - 4} L${end - 6} ${h} L0 ${h} Z`
    case 1: // screwdriver
      return `M0 ${-h} L${end - 22} ${-h} L${end - 8} ${-h + 7} L${end} ${-h + 7} L${end} ${h - 7} L${end - 8} ${h - 7} L${end - 22} ${h} L0 ${h} Z`
    case 2: // scissors
      return `M0 ${-h} L${end - 4} ${-h} L${end} ${-h + 4} L${end - 14} 0 L${end} ${h - 4} L${end - 4} ${h} L0 ${h} Z`
    case 3: // saw
      return (
        `M0 ${-h} L${end - 18} ${-h} L${end} ${h - 2} L${end - 4} ${h} ` +
        Array.from({ length: 12 }, (_, i) => `L${end - 18 - i * 16} ${h} L${end - 26 - i * 16} ${h + 5}`).join(' ') +
        ` L0 ${h} Z`
      )
    default: // awl
      return `M0 ${-h + 4} L${end - 60} ${-h + 4} L${end} 0 L${end - 60} ${h - 4} L0 ${h - 4} Z`
  }
}

/**
 * The knife as SVG. In the map, each part has its own red value, so a cell
 * can be traced back to its part. The shading gives the handle a light streak.
 */
function drawing(blades: number, kind: 'map' | 'shade', angles: number[] = ANGLES): string {
  const map = kind === 'map'
  const fill = (value: number, other: string) => (map ? `rgb(${value},0,0)` : other)
  const parts = Array.from(
    { length: blades },
    (_, i) =>
      `<path transform="translate(${PIVOT.x} ${PIVOT.y}) rotate(${angles[i]})" d="${tip(i)}" fill="${fill(i + 1, '#000')}"/>`,
  ).join('')
  const handle =
    `<rect x="36" y="268" width="436" height="88" rx="44" fill="${fill(HANDLE, 'url(#g)')}"/>` +
    (map ? '' : '<rect x="60" y="276" width="390" height="14" rx="7" fill="#fff" opacity=".7"/>')
  const cross = `<g transform="translate(254 312)" fill="${fill(CROSS, '#fff')}"><rect x="-6" y="-17" width="12" height="34"/><rect x="-17" y="-6" width="34" height="12"/></g>`
  const rivets = [PIVOT.x, 76].map((cx) => `<circle cx="${cx}" cy="312" r="9" fill="${fill(RIVET, '#888')}"/>`).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}" shape-rendering="${map ? 'crispEdges' : 'auto'}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#666"/><stop offset="1" stop-color="#000"/></linearGradient></defs>${parts}${handle}${cross}${rivets}</svg>`
}

function loadImage(svg: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  })
}

/** Reads the drawing at `columns` × `rows` cells. Done once per size, never per frame. */
function sample(image: HTMLImageElement, columns: number, rows: number): Uint8ClampedArray {
  const canvas = document.createElement('canvas')
  canvas.width = columns
  canvas.height = rows
  const context = canvas.getContext('2d', { willReadFrequently: true })!
  context.imageSmoothingEnabled = false
  context.drawImage(image, 0, 0, columns, rows)
  return context.getImageData(0, 0, columns, rows).data
}

interface Cell {
  x: number
  y: number
  /** 1 to 5 for a blade, or HANDLE or RIVET. */
  part: number
  char: string
  shade: number
}

export function Knife({ tools }: { tools: Tool[] }) {
  const holder = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const highlightRef = useRef<(part: number) => void>(() => {})
  // The names appear once the blades are open.
  const [opened, setOpened] = useState(false)
  const router = useRouter()
  const lang = useLang()
  const blades = tools.slice(0, ANGLES.length)
  const names = blades.map((tool) => tool.name).join('|')
  const ids = blades.map((tool) => tool.id).join('|')

  useEffect(() => {
    const canvas = canvasRef.current!
    const box = holder.current!
    const context = canvas.getContext('2d')!
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    // The closed knife waits half a second after the page loads, then opens.
    const startAt = performance.now() + 500
    const labels = names.split('|')
    const links = ids.split('|')
    let cells: Cell[] = []
    let columns = 0
    let rows = 0
    let hovered = 0
    let CELL = cellFor(box.clientWidth)
    let frame = 0
    let visible = true
    let stopped = false
    /** The opening, one list of cells per step, played once. */
    let opening: Cell[][] = []
    let step = 0
    let finalCells: Cell[] = []
    let played = calm
    if (calm) setOpened(true)
    const finish = () => {
      if (played && !opening.length) return
      played = true
      opening = []
      cells = finalCells
      setOpened(true)
      draw()
    }

    const colors = () => {
      const style = getComputedStyle(box)
      return {
        blade: style.getPropertyValue('--muted-foreground').trim() || '#71717a',
        accent: style.getPropertyValue('--primary').trim() || '#da291c',
        rivet: style.getPropertyValue('--foreground').trim() || '#18181b',
      }
    }
    let palette = colors()

    function draw() {
      const ratio = Math.min(2, window.devicePixelRatio || 1)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      context.clearRect(0, 0, columns * CELL.width, rows * CELL.height)
      context.font = `500 ${CELL.height - 1}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`
      context.textAlign = 'center'
      context.textBaseline = 'middle'
      for (const cell of cells) {
        context.fillStyle =
          cell.part === HANDLE || cell.part === hovered
            ? palette.accent
            : cell.part === RIVET
              ? palette.rivet
              : palette.blade
        // Blades are quieter than the handle, so their names read clearly.
        context.globalAlpha = cell.part === HANDLE || cell.part === RIVET || cell.part === hovered ? 1 : 0.85
        context.fillText(cell.char, cell.x * CELL.width + CELL.width / 2, cell.y * CELL.height + CELL.height / 2)
      }
    }

    async function build() {
      const width = box.clientWidth
      if (!width) return
      const cell = cellFor(width)
      const nextColumns = Math.floor(width / cell.width)
      const nextRows = Math.round((width * VIEW.height) / VIEW.width / cell.height)
      const [map, shade] = await Promise.all([
        loadImage(drawing(labels.length, 'map')),
        loadImage(drawing(labels.length, 'shade')),
      ])
      if (stopped) return
      CELL = cell
      columns = nextColumns
      rows = nextRows
      const light = sample(shade, columns, rows)
      // How far a cell is from a blade's centre line, in drawing units.
      const cellWidth = VIEW.width / columns
      const cellHeight = VIEW.height / rows
      const bladeChar = (angle: number, x: number, y: number) => {
        const dx = VIEW.x + (x + 0.5) * cellWidth - PIVOT.x
        const dy = VIEW.y + (y + 0.5) * cellHeight - PIVOT.y
        const t = (angle * Math.PI) / 180
        const v = -dx * Math.sin(t) + dy * Math.cos(t)
        // Steel: denser in the middle, lighter at the edges. The name sits on top.
        // The edges are drawn harder, so each blade's outline reads clearly.
        return Math.abs(v) > WIDTH / 2 - cellHeight ? '=' : Math.abs(v) < WIDTH / 4 ? ' ' : ':'
      }
      const cellsFor = (parts: Uint8ClampedArray, angles: number[]) => {
        const list: Cell[] = []
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < columns; x++) {
            const i = (y * columns + x) * 4
            const part = parts[i]
            if (parts[i + 3] < 128 || part === 0 || part === CROSS) continue
            const shade = 1 - light[i] / 255
            let char = 'o'
            if (part >= 1 && part <= labels.length) {
              char = bladeChar(angles[part - 1], x, y)
            } else if (part === HANDLE) {
              char = RAMP[Math.min(RAMP.length - 1, Math.floor(shade * RAMP.length))]
            }
            list.push({ x, y, part, char, shade })
          }
        }
        return list
      }
      finalCells = cellsFor(sample(map, columns, rows), ANGLES)

      // The blades swing out of the handle one after another, once per visit.
      if (!played) {
        played = true
        const steps = 22
        const angleSets = Array.from({ length: steps }, (_, f) =>
          ANGLES.map((end, i) => {
            const progress = Math.min(1, Math.max(0, (f / (steps - 1) - i * 0.08) / 0.68))
            const eased = 1 - (1 - progress) ** 3
            return -180 + (end + 180) * eased
          }),
        )
        const maps = await Promise.all(angleSets.map((angles) => loadImage(drawing(labels.length, 'map', angles))))
        if (stopped) return
        opening = maps.map((image, f) => cellsFor(sample(image, columns, rows), angleSets[f]))
        step = 0
        // If the browser doesn't show frames, such as in a hidden tab, open it anyway.
        setTimeout(finish, 3500)
      }
      cells = opening.length ? opening[0] : finalCells
      const ratio = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = columns * CELL.width * ratio
      canvas.height = rows * CELL.height * ratio
      canvas.style.width = `${columns * CELL.width}px`
      canvas.style.height = `${rows * CELL.height}px`
      draw()
    }

    // The opening plays at about 13 steps a second, so it takes about 1.7
    // seconds. Then, about 10 times a second, a few handle characters
    // change, so it feels alive.
    let last = 0
    function tick(now: number) {
      frame = requestAnimationFrame(tick)
      if (opening.length) {
        // Follows the clock, not frames, so a slow device skips steps instead
        // of opening slowly.
        const next = Math.floor((now - startAt) / 75)
        if (next < 0 || next === step) return
        step = next
        if (step >= opening.length) finish()
        else {
          cells = opening[step]
          draw()
        }
        return
      }
      if (!visible || now - last < 100) return
      last = now
      if (calm) return
      const handle = cells.filter((cell) => cell.part === HANDLE)
      if (!handle.length) return
      for (let n = 0; n < Math.ceil(handle.length / 60); n++) {
        const cell = handle[Math.floor(Math.random() * handle.length)]
        const base = Math.min(RAMP.length - 1, Math.floor(cell.shade * RAMP.length))
        cell.char = RAMP[Math.max(0, Math.min(RAMP.length - 1, base + (Math.random() < 0.5 ? -1 : 1)))]
      }
      draw()
    }

    function bladeAt(event: MouseEvent): number {
      const rect = canvas.getBoundingClientRect()
      const x = Math.floor((event.clientX - rect.left) / CELL.width)
      const y = Math.floor((event.clientY - rect.top) / CELL.height)
      // Nearby cells count too, so thin blades are easy to point at.
      for (const cell of cells) {
        if (cell.part <= labels.length && Math.abs(cell.x - x) <= 1 && Math.abs(cell.y - y) <= 1) return cell.part
      }
      return 0
    }
    function highlight(part: number) {
      if (part === hovered) return
      hovered = part
      draw()
    }
    highlightRef.current = highlight

    function onMove(event: MouseEvent) {
      const part = bladeAt(event)
      if (part === hovered) return
      hovered = part
      canvas.style.cursor = part ? 'pointer' : ''
      draw()
    }
    function onLeave() {
      hovered = 0
      canvas.style.cursor = ''
      draw()
    }
    function onClick(event: MouseEvent) {
      const part = bladeAt(event)
      if (part) router.push(localPath(lang, `/tools/${links[part - 1]}`))
    }

    const resized = new ResizeObserver(() => void build())
    resized.observe(box)
    const seen = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting))
    seen.observe(canvas)
    // Dark mode changes the colors.
    const theme = new MutationObserver(() => {
      palette = colors()
      draw()
    })
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })
    canvas.addEventListener('mousemove', onMove)
    canvas.addEventListener('mouseleave', onLeave)
    canvas.addEventListener('click', onClick)
    frame = requestAnimationFrame(tick)
    return () => {
      stopped = true
      cancelAnimationFrame(frame)
      resized.disconnect()
      seen.disconnect()
      theme.disconnect()
      canvas.removeEventListener('mousemove', onMove)
      canvas.removeEventListener('mouseleave', onLeave)
      canvas.removeEventListener('click', onClick)
    }
  }, [names, ids, lang, router])

  return (
    <div
      ref={holder}
      className="relative w-full [container-type:inline-size]"
      style={{ aspectRatio: `${VIEW.width} / ${VIEW.height}` }}
      // The same tools are listed below, so screen readers and the Tab key skip the drawing.
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="block" />
      {blades.map((tool, i) => (
        // Each name lies along its blade, like an engraving.
        <Link
          key={tool.id}
          href={`/tools/${tool.id}`}
          tabIndex={-1}
          onMouseEnter={() => highlightRef.current(i + 1)}
          onMouseLeave={() => highlightRef.current(0)}
          className={`absolute hidden origin-left whitespace-nowrap font-mono text-foreground transition-opacity duration-500 hover:text-primary sm:block ${opened ? 'opacity-100' : 'opacity-0'}`}
          style={{
            left: `${((PIVOT.x - VIEW.x) / VIEW.width) * 100}%`,
            top: `${((PIVOT.y - VIEW.y) / VIEW.height) * 100}%`,
            fontSize: `${(14 / VIEW.width) * 100}cqw`,
            lineHeight: 1,
            transform: `rotate(${ANGLES[i]}deg) translate(${(64 / VIEW.width) * 100}cqw, -50%)`,
          }}
        >
          {String(i + 1).padStart(2, '0')} {tool.name}
        </Link>
      ))}
    </div>
  )
}
