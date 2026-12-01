/*
 * Ready-made effects for websites, in plain HTML and CSS. The previews use
 * the same code that people copy. Each effect's CSS starts with its main
 * class, which gets the chosen color, size and speed as CSS variables.
 * Without animation, every effect must still be visible.
 */

export type EffectGroup =
  | 'Loaders'
  | 'Progress bars'
  | 'Placeholders'
  | 'Buttons'
  | 'Switches'
  | 'Text effects'

export interface WebEffect {
  /** Also its class name, after "wt-". */
  id: string
  name: string
  group: EffectGroup
  /** Text in the HTML, as {label}. */
  label?: string
  /** Normal size in pixels, for --size. */
  size: number
  /** Normal time in seconds, for --speed. */
  speed?: number
  /** Can contain {label}, {length} (letters in the label) and {value} (progress). */
  html: string
  css: string
}

export interface EffectOptions {
  /** Such as #da291c. */
  color: string
  /** 1 is the normal size. */
  scale: number
  /** 1 is the normal speed, and 2 is twice as fast. */
  rate: number
}

type Parts = Omit<WebEffect, 'group' | 'html' | 'css'> & { html?: string; css: string }

function group(name: EffectGroup, label: string | undefined, html: (cls: string) => string, effects: Parts[]): WebEffect[] {
  return effects.map((e) => ({
    label,
    ...e,
    group: name,
    html: e.html ?? html(`wt-${e.id}`),
    css: e.css.trim(),
  }))
}

const spans = (count: number) => '\n' + '  <span></span>\n'.repeat(count)
const loader = (cls: string, inside = '') =>
  `<div class="${cls}" role="status" aria-label="{label}">${inside}</div>`

const LOADERS = group('Loaders', 'Loading', (cls) => loader(cls), [
  {
    id: 'ring',
    name: 'Ring',
    size: 48,
    speed: 1,
    css: `
.wt-ring {
  box-sizing: border-box;
  width: var(--size);
  height: var(--size);
  border: calc(var(--size) / 10) solid color-mix(in srgb, var(--color) 20%, transparent);
  border-top-color: var(--color);
  border-radius: 50%;
  animation: wt-ring var(--speed) linear infinite;
}
@keyframes wt-ring {
  to { transform: rotate(360deg); }
}`,
  },
  {
    id: 'arcs',
    name: 'Two arcs',
    size: 48,
    speed: 1.2,
    css: `
.wt-arcs {
  box-sizing: border-box;
  width: var(--size);
  height: var(--size);
  border: calc(var(--size) / 10) solid transparent;
  border-block-color: var(--color);
  border-radius: 50%;
  animation: wt-arcs var(--speed) ease-in-out infinite;
}
@keyframes wt-arcs {
  to { transform: rotate(360deg); }
}`,
  },
  {
    id: 'comet',
    name: 'Comet',
    size: 48,
    speed: 1,
    css: `
.wt-comet {
  width: var(--size);
  height: var(--size);
  border-radius: 50%;
  background: conic-gradient(transparent 10%, var(--color));
  -webkit-mask: radial-gradient(closest-side, transparent 76%, #000 78%);
  mask: radial-gradient(closest-side, transparent 76%, #000 78%);
  animation: wt-comet var(--speed) linear infinite;
}
@keyframes wt-comet {
  to { transform: rotate(360deg); }
}`,
  },
  {
    id: 'double-ring',
    name: 'Double ring',
    size: 52,
    speed: 1.4,
    css: `
.wt-double-ring {
  position: relative;
  width: var(--size);
  height: var(--size);
}
.wt-double-ring::before,
.wt-double-ring::after {
  content: "";
  position: absolute;
  inset: 0;
  border: calc(var(--size) / 13) solid transparent;
  border-top-color: var(--color);
  border-radius: 50%;
  animation: wt-double-ring var(--speed) linear infinite;
}
.wt-double-ring::after {
  inset: 22%;
  animation-direction: reverse;
}
@keyframes wt-double-ring {
  to { transform: rotate(360deg); }
}`,
  },
  {
    id: 'orbit',
    name: 'Orbit',
    size: 48,
    speed: 1.2,
    css: `
.wt-orbit {
  position: relative;
  box-sizing: border-box;
  width: var(--size);
  height: var(--size);
  border: 2px solid color-mix(in srgb, var(--color) 25%, transparent);
  border-radius: 50%;
  animation: wt-orbit var(--speed) linear infinite;
}
.wt-orbit::before {
  content: "";
  position: absolute;
  top: calc(var(--size) / -8 - 1px);
  left: 50%;
  width: calc(var(--size) / 4);
  height: calc(var(--size) / 4);
  margin-left: calc(var(--size) / -8);
  border-radius: 50%;
  background: var(--color);
}
@keyframes wt-orbit {
  to { transform: rotate(360deg); }
}`,
  },
  {
    id: 'pulse',
    name: 'Pulse',
    size: 44,
    speed: 1.2,
    css: `
.wt-pulse {
  width: var(--size);
  height: var(--size);
  border-radius: 50%;
  background: var(--color);
  animation: wt-pulse var(--speed) ease-in-out infinite alternate;
}
@keyframes wt-pulse {
  from { transform: scale(0.5); opacity: 0.4; }
}`,
  },
  {
    id: 'ripple',
    name: 'Ripple',
    size: 60,
    speed: 1.8,
    css: `
.wt-ripple {
  position: relative;
  width: var(--size);
  height: var(--size);
}
.wt-ripple::before,
.wt-ripple::after {
  content: "";
  position: absolute;
  inset: 0;
  border: 3px solid var(--color);
  border-radius: 50%;
  animation: wt-ripple var(--speed) ease-out infinite;
}
.wt-ripple::after {
  animation-delay: calc(var(--speed) / -2);
}
@keyframes wt-ripple {
  from { transform: scale(0); opacity: 1; }
  to { transform: scale(1); opacity: 0; }
}`,
  },
  {
    id: 'bouncing-dots',
    name: 'Bouncing dots',
    size: 14,
    speed: 0.6,
    html: loader('wt-bouncing-dots', spans(3)),
    css: `
.wt-bouncing-dots {
  display: inline-flex;
  gap: calc(var(--size) / 2);
  padding-top: var(--size);
}
.wt-bouncing-dots span {
  width: var(--size);
  height: var(--size);
  border-radius: 50%;
  background: var(--color);
  animation: wt-bouncing-dots var(--speed) ease-out infinite alternate;
}
.wt-bouncing-dots span:nth-child(2) { animation-delay: calc(var(--speed) / -3); }
.wt-bouncing-dots span:nth-child(3) { animation-delay: calc(var(--speed) / -1.5); }
@keyframes wt-bouncing-dots {
  to { transform: translateY(-100%); }
}`,
  },
  {
    id: 'fading-dots',
    name: 'Fading dots',
    size: 14,
    speed: 1.2,
    html: loader('wt-fading-dots', spans(3)),
    css: `
.wt-fading-dots {
  display: inline-flex;
  gap: calc(var(--size) / 2);
}
.wt-fading-dots span {
  width: var(--size);
  height: var(--size);
  border-radius: 50%;
  background: var(--color);
  animation: wt-fading-dots var(--speed) ease-in-out infinite;
}
.wt-fading-dots span:nth-child(1) { animation-delay: calc(var(--speed) * -0.4); }
.wt-fading-dots span:nth-child(2) { animation-delay: calc(var(--speed) * -0.2); }
@keyframes wt-fading-dots {
  50% { transform: scale(0.7); opacity: 0.2; }
}`,
  },
  {
    id: 'typing-dots',
    name: 'Chat typing',
    size: 10,
    speed: 1.2,
    html: loader('wt-typing-dots', spans(3)),
    css: `
.wt-typing-dots {
  display: inline-flex;
  gap: calc(var(--size) / 2);
  padding: calc(var(--size) * 1.4) calc(var(--size) * 1.6);
  border-radius: calc(var(--size) * 2) calc(var(--size) * 2) calc(var(--size) * 2) calc(var(--size) / 2);
  background: color-mix(in srgb, var(--color) 15%, transparent);
}
.wt-typing-dots span {
  width: var(--size);
  height: var(--size);
  border-radius: 50%;
  background: var(--color);
  animation: wt-typing-dots var(--speed) ease-in-out infinite;
}
.wt-typing-dots span:nth-child(1) { animation-delay: calc(var(--speed) * -0.3); }
.wt-typing-dots span:nth-child(2) { animation-delay: calc(var(--speed) * -0.15); }
@keyframes wt-typing-dots {
  0%, 60%, 100% { transform: none; }
  30% { transform: translateY(-50%); }
}`,
  },
  {
    id: 'sound-bars',
    name: 'Sound bars',
    size: 44,
    speed: 1,
    html: loader('wt-sound-bars', spans(5)),
    css: `
.wt-sound-bars {
  display: inline-flex;
  gap: calc(var(--size) / 10);
  height: var(--size);
}
.wt-sound-bars span {
  width: calc(var(--size) / 8);
  border-radius: calc(var(--size) / 16);
  background: var(--color);
  animation: wt-sound-bars var(--speed) ease-in-out infinite;
}
.wt-sound-bars span:nth-child(1) { animation-delay: calc(var(--speed) * -0.6); }
.wt-sound-bars span:nth-child(2) { animation-delay: calc(var(--speed) * -0.45); }
.wt-sound-bars span:nth-child(3) { animation-delay: calc(var(--speed) * -0.3); }
.wt-sound-bars span:nth-child(4) { animation-delay: calc(var(--speed) * -0.15); }
@keyframes wt-sound-bars {
  50% { transform: scaleY(0.3); }
}`,
  },
  {
    id: 'flip-square',
    name: 'Flipping square',
    size: 40,
    speed: 1.6,
    css: `
.wt-flip-square {
  width: var(--size);
  height: var(--size);
  border-radius: 12%;
  background: var(--color);
  animation: wt-flip-square var(--speed) ease-in-out infinite;
}
@keyframes wt-flip-square {
  0% { transform: perspective(200px); }
  50% { transform: perspective(200px) rotateX(180deg); }
  100% { transform: perspective(200px) rotateX(180deg) rotateY(180deg); }
}`,
  },
  {
    id: 'grid',
    name: 'Grid',
    size: 48,
    speed: 1.3,
    html: loader('wt-grid', spans(9)),
    css: `
.wt-grid {
  display: inline-grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6%;
  width: var(--size);
  height: var(--size);
}
.wt-grid span {
  border-radius: 20%;
  background: var(--color);
  animation: wt-grid var(--speed) ease-in-out infinite;
}
.wt-grid span:nth-child(3n + 2) { animation-delay: calc(var(--speed) * -0.8); }
.wt-grid span:nth-child(3n) { animation-delay: calc(var(--speed) * -0.6); }
@keyframes wt-grid {
  50% { transform: scale(0.6); opacity: 0.3; }
}`,
  },
  {
    id: 'clock',
    name: 'Clock',
    size: 48,
    speed: 1.5,
    css: `
.wt-clock {
  position: relative;
  box-sizing: border-box;
  width: var(--size);
  height: var(--size);
  border: calc(var(--size) / 14) solid var(--color);
  border-radius: 50%;
}
.wt-clock::before,
.wt-clock::after {
  content: "";
  position: absolute;
  bottom: 50%;
  left: 50%;
  width: calc(var(--size) / 14);
  height: 36%;
  margin-left: calc(var(--size) / -28);
  border-radius: calc(var(--size) / 28);
  background: var(--color);
  transform-origin: bottom;
  animation: wt-clock var(--speed) linear infinite;
}
.wt-clock::after {
  height: 24%;
  animation-duration: calc(var(--speed) * 6);
}
@keyframes wt-clock {
  to { transform: rotate(360deg); }
}`,
  },
])

const progress = (cls: string, inside = '') =>
  `<div class="${cls}" role="progressbar" aria-label="{label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="{value}" style="--value: {value}">${inside}</div>`
const waiting = (cls: string) => `<div class="${cls}" role="progressbar" aria-label="{label}"></div>`

/** The empty part of a progress bar, with a filled part that has its own extra rules. */
const bar = (cls: string, fill: string) => `
.${cls} {
  overflow: hidden;
  width: calc(var(--size) * 20);
  max-width: 100%;
  height: var(--size);
  border-radius: var(--size);
  background: color-mix(in srgb, var(--color) 20%, transparent);
}
.${cls}::before {
  content: "";
  display: block;
  ${fill}
}`

const PROGRESS = group('Progress bars', 'Progress', (cls) => progress(cls), [
  {
    id: 'bar',
    name: 'Simple bar',
    size: 12,
    css: bar(
      'wt-bar',
      `width: calc(var(--value) * 1%);
  height: 100%;
  border-radius: inherit;
  background: var(--color);
  transition: width 0.4s;`,
    ),
  },
  {
    id: 'striped-bar',
    name: 'Striped bar',
    size: 16,
    speed: 1,
    css:
      bar(
        'wt-striped-bar',
        `width: calc(var(--value) * 1%);
  height: 100%;
  background: var(--color) linear-gradient(45deg, #fff4 25%, #0000 25% 50%, #fff4 50% 75%, #0000 75%) 0 0 / var(--size) var(--size);
  transition: width 0.4s;
  animation: wt-striped-bar var(--speed) linear infinite;`,
      ) +
      `
@keyframes wt-striped-bar {
  to { background-position: var(--size) 0; }
}`,
  },
  {
    id: 'shine-bar',
    name: 'Shiny bar',
    size: 14,
    speed: 1.8,
    css:
      bar(
        'wt-shine-bar',
        `width: calc(var(--value) * 1%);
  height: 100%;
  border-radius: inherit;
  background: var(--color) linear-gradient(90deg, #fff0 35%, #fff9 50%, #fff0 65%) 150% 0 / 300% 100%;
  transition: width 0.4s;
  animation: wt-shine-bar var(--speed) linear infinite;`,
      ) +
      `
@keyframes wt-shine-bar {
  from { background-position: 100% 0; }
  to { background-position: 0 0; }
}`,
  },
  {
    id: 'step-bar',
    name: 'Block bar',
    size: 16,
    css: `
.wt-step-bar {
  width: calc(var(--size) * 15);
  max-width: 100%;
  height: var(--size);
  background: linear-gradient(var(--color) 0 0) 0 0 / calc(var(--value) * 1%) 100% no-repeat
    color-mix(in srgb, var(--color) 20%, transparent);
  -webkit-mask: linear-gradient(90deg, #000 80%, transparent 0) 0 0 / 10% 100%;
  mask: linear-gradient(90deg, #000 80%, transparent 0) 0 0 / 10% 100%;
  transition: background-size 0.4s;
}`,
  },
  {
    id: 'circle',
    name: 'Circle with number',
    size: 88,
    html: progress('wt-circle', '{value}%'),
    css: `
.wt-circle {
  position: relative;
  display: grid;
  place-items: center;
  width: var(--size);
  height: var(--size);
  font: 600 calc(var(--size) / 4.5) system-ui, sans-serif;
}
.wt-circle::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: conic-gradient(var(--color) calc(var(--value) * 1%), color-mix(in srgb, var(--color) 20%, transparent) 0);
  -webkit-mask: radial-gradient(closest-side, transparent 79%, #000 81%);
  mask: radial-gradient(closest-side, transparent 79%, #000 81%);
}`,
  },
  {
    id: 'sliding-bar',
    name: 'Sliding bar',
    size: 8,
    speed: 1.4,
    html: waiting('wt-sliding-bar'),
    css:
      bar(
        'wt-sliding-bar',
        `width: 40%;
  height: 100%;
  border-radius: inherit;
  background: var(--color);
  animation: wt-sliding-bar var(--speed) ease-in-out infinite;`,
      ) +
      `
@keyframes wt-sliding-bar {
  from { transform: translateX(-100%); }
  to { transform: translateX(250%); }
}`,
  },
  {
    id: 'swing-bar',
    name: 'Back-and-forth bar',
    size: 12,
    speed: 1,
    html: waiting('wt-swing-bar'),
    css:
      bar(
        'wt-swing-bar',
        `width: 25%;
  height: 100%;
  border-radius: inherit;
  background: var(--color);
  animation: wt-swing-bar var(--speed) ease-in-out infinite alternate;`,
      ) +
      `
@keyframes wt-swing-bar {
  to { transform: translateX(300%); }
}`,
  },
])

/** Gray-like shapes with a light that moves across them. */
const shimmer = (cls: string) => `
.${cls} span {
  border-radius: calc(var(--size) / 3);
  background: linear-gradient(
    90deg,
    color-mix(in srgb, var(--color) 15%, transparent) 35%,
    color-mix(in srgb, var(--color) 35%, transparent) 50%,
    color-mix(in srgb, var(--color) 15%, transparent) 65%
  ) 100% 0 / 300% 100%;
  animation: ${cls} var(--speed) linear infinite;
}`
const shimmerFrames = (cls: string) => `
@keyframes ${cls} {
  from { background-position: 100% 0; }
  to { background-position: 0 0; }
}`
const placeholder = (cls: string, count: number) =>
  `<div class="${cls}" aria-hidden="true">${spans(count)}</div>`

const PLACEHOLDERS = group('Placeholders', undefined, (cls) => placeholder(cls, 3), [
  {
    id: 'text-lines',
    name: 'Text lines',
    size: 14,
    speed: 1.8,
    css:
      `
.wt-text-lines {
  display: grid;
  gap: calc(var(--size) * 0.8);
  width: calc(var(--size) * 16);
  max-width: 100%;
}` +
      shimmer('wt-text-lines') +
      `
.wt-text-lines span { height: var(--size); }
.wt-text-lines span:last-child { width: 60%; }` +
      shimmerFrames('wt-text-lines'),
  },
  {
    id: 'profile',
    name: 'Profile',
    size: 14,
    speed: 1.8,
    css:
      `
.wt-profile {
  display: grid;
  grid-template-columns: calc(var(--size) * 3.6) 1fr;
  gap: calc(var(--size) * 0.8);
  width: calc(var(--size) * 16);
  max-width: 100%;
}` +
      shimmer('wt-profile') +
      `
.wt-profile span { height: var(--size); }
.wt-profile span:first-child {
  grid-row: span 2;
  height: calc(var(--size) * 3.6);
  border-radius: 50%;
}
.wt-profile span:last-child { width: 60%; }` +
      shimmerFrames('wt-profile'),
  },
  {
    id: 'card',
    name: 'Card',
    size: 12,
    speed: 1.8,
    css:
      `
.wt-card {
  display: grid;
  gap: calc(var(--size) * 0.8);
  width: calc(var(--size) * 14);
  max-width: 100%;
}` +
      shimmer('wt-card') +
      `
.wt-card span { height: var(--size); }
.wt-card span:first-child { height: calc(var(--size) * 6); }
.wt-card span:last-child { width: 60%; }` +
      shimmerFrames('wt-card'),
  },
  {
    id: 'fading-lines',
    name: 'Fading lines',
    size: 14,
    speed: 1,
    css: `
.wt-fading-lines {
  display: grid;
  gap: calc(var(--size) * 0.8);
  width: calc(var(--size) * 16);
  max-width: 100%;
  animation: wt-fading-lines var(--speed) ease-in-out infinite alternate;
}
.wt-fading-lines span {
  height: var(--size);
  border-radius: calc(var(--size) / 3);
  background: color-mix(in srgb, var(--color) 30%, transparent);
}
.wt-fading-lines span:nth-child(2) { width: 85%; }
.wt-fading-lines span:last-child { width: 60%; }
@keyframes wt-fading-lines {
  to { opacity: 0.4; }
}`,
  },
])

/** What filled buttons have in common, before their own rules. */
const button = (cls: string, rules: string) => `
.${cls} {
  padding: 0.7em 1.4em;
  border: 0;
  border-radius: 0.5em;
  background: var(--color);
  color: var(--text);
  font: 600 var(--size) system-ui, sans-serif;
  cursor: pointer;
  ${rules}
}`

const BUTTONS = group('Buttons', 'Click me', (cls) => `<button type="button" class="${cls}">{label}</button>`, [
  {
    id: 'lift',
    name: 'Lift',
    size: 16,
    css:
      button('wt-lift', 'transition: transform 0.2s, box-shadow 0.2s;') +
      `
.wt-lift:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 18px color-mix(in srgb, var(--color) 45%, transparent);
}
.wt-lift:active { transform: none; }`,
  },
  {
    id: 'push',
    name: '3D push',
    size: 16,
    css:
      button(
        'wt-push',
        `box-shadow: 0 0.35em 0 color-mix(in srgb, var(--color) 65%, #000);
  transition: transform 0.1s, box-shadow 0.1s;`,
      ) +
      `
.wt-push:active {
  transform: translateY(0.35em);
  box-shadow: 0 0 0 color-mix(in srgb, var(--color) 65%, #000);
}`,
  },
  {
    id: 'fill',
    name: 'Fill from the side',
    size: 16,
    css: `
.wt-fill {
  padding: 0.7em 1.4em;
  border: 2px solid var(--color);
  border-radius: 0.5em;
  background: linear-gradient(var(--color) 0 0) 0 0 / 0 100% no-repeat;
  color: var(--color);
  font: 600 var(--size) system-ui, sans-serif;
  cursor: pointer;
  transition: background-size 0.3s, color 0.3s;
}
.wt-fill:hover,
.wt-fill:focus-visible {
  background-size: 100% 100%;
  color: var(--text);
}`,
  },
  {
    id: 'shine',
    name: 'Shine',
    size: 16,
    css:
      button(
        'wt-shine',
        `background: var(--color) linear-gradient(120deg, #fff0 40%, #fff8 50%, #fff0 60%) 100% 0 / 300% 100%;`,
      ) +
      `
.wt-shine:hover,
.wt-shine:focus-visible {
  background-position: 0 0;
  transition: background-position 0.7s;
}`,
  },
  {
    id: 'arrow',
    name: 'Moving arrow',
    size: 16,
    css:
      button('wt-arrow', '') +
      `
.wt-arrow::after {
  content: "→";
  content: "→" / "";
  display: inline-block;
  margin-left: 0.5em;
  transition: transform 0.2s;
}
.wt-arrow:hover::after,
.wt-arrow:focus-visible::after {
  transform: translateX(0.3em);
}`,
  },
  {
    id: 'attention',
    name: 'Attention pulse',
    size: 16,
    speed: 1.6,
    css:
      button('wt-attention', 'animation: wt-attention var(--speed) ease-out infinite;') +
      `
@keyframes wt-attention {
  from { box-shadow: 0 0 0 0 color-mix(in srgb, var(--color) 60%, transparent); }
  to { box-shadow: 0 0 0 1em transparent; }
}`,
  },
  {
    id: 'loading-button',
    name: 'Loading button',
    label: 'Loading',
    size: 16,
    speed: 0.8,
    html: '<button type="button" class="wt-loading-button" disabled>{label}</button>',
    css:
      button('wt-loading-button', '').replace('cursor: pointer', 'cursor: progress') +
      `
.wt-loading-button::before {
  content: "";
  display: inline-block;
  box-sizing: border-box;
  width: 1em;
  height: 1em;
  margin-right: 0.6em;
  border: 0.15em solid;
  border-top-color: transparent;
  border-radius: 50%;
  vertical-align: -0.1em;
  animation: wt-loading-button var(--speed) linear infinite;
}
@keyframes wt-loading-button {
  to { transform: rotate(360deg); }
}`,
  },
])

/** A track with a round knob that slides when it's on. */
const toggle = (cls: string, knob = '') => `
.${cls} {
  -webkit-appearance: none;
  appearance: none;
  box-sizing: border-box;
  width: calc(var(--size) * 1.8);
  height: var(--size);
  margin: 0;
  padding: calc(var(--size) / 10);
  border-radius: var(--size);
  background: #767676;
  cursor: pointer;
  transition: background 0.2s;
}
.${cls}::before {
  content: "";
  display: block;
  width: calc(var(--size) * 0.8);
  height: 100%;
  border-radius: var(--size);
  background: #fff;
  transition: transform 0.2s${knob};
}
.${cls}:checked { background: var(--color); }
.${cls}:checked::before { transform: translateX(100%); }`

const SWITCHES = group('Switches', 'On', (cls) => `<input type="checkbox" role="switch" class="${cls}" aria-label="{label}">`, [
  { id: 'switch', name: 'Switch', size: 30, css: toggle('wt-switch') },
  {
    id: 'stretch-switch',
    name: 'Stretchy switch',
    size: 30,
    css:
      toggle('wt-stretch-switch', ', width 0.2s') +
      `
.wt-stretch-switch:active::before { width: calc(var(--size) * 1.1); }
.wt-stretch-switch:checked:active::before { transform: translateX(calc(var(--size) * 0.5)); }`,
  },
  {
    id: 'checkbox',
    name: 'Checkbox',
    label: 'Done',
    size: 30,
    html: '<input type="checkbox" class="wt-checkbox" aria-label="{label}">',
    css: `
.wt-checkbox {
  -webkit-appearance: none;
  appearance: none;
  box-sizing: border-box;
  display: inline-grid;
  place-items: center;
  width: var(--size);
  height: var(--size);
  margin: 0;
  border: 2px solid #767676;
  border-radius: 25%;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s;
}
.wt-checkbox::before {
  content: "";
  width: 60%;
  height: 60%;
  background: var(--text);
  clip-path: polygon(14% 44%, 0 65%, 45% 100%, 100% 20%, 84% 8%, 41% 70%);
  transform: scale(0);
  transition: transform 0.2s;
}
.wt-checkbox:checked {
  border-color: var(--color);
  background: var(--color);
}
.wt-checkbox:checked::before { transform: none; }`,
  },
  {
    id: 'like',
    name: 'Like heart',
    label: 'Like',
    size: 40,
    speed: 0.4,
    html: '<input type="checkbox" class="wt-like" aria-label="{label}">',
    css: `
.wt-like {
  -webkit-appearance: none;
  appearance: none;
  margin: 0;
  color: #767676;
  font: var(--size) / 1 system-ui, sans-serif;
  cursor: pointer;
}
.wt-like::before {
  content: "\\2665\\FE0E";
  display: block;
}
.wt-like:checked { color: var(--color); }
.wt-like:checked::before { animation: wt-like var(--speed) ease-out; }
@keyframes wt-like {
  from { transform: scale(0.4); }
  60% { transform: scale(1.3); }
}`,
  },
])

const TEXT = group('Text effects', 'Hello, world!', (cls) => `<span class="${cls}">{label}</span>`, [
  {
    id: 'shimmer-text',
    name: 'Shimmering text',
    size: 28,
    speed: 2.5,
    css: `
.wt-shimmer-text {
  background: linear-gradient(90deg, var(--color) 40%, color-mix(in srgb, var(--color) 35%, transparent) 50%, var(--color) 60%) 100% 0 / 300% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  font: 700 var(--size) system-ui, sans-serif;
  animation: wt-shimmer-text var(--speed) linear infinite;
}
@keyframes wt-shimmer-text {
  from { background-position: 100% 0; }
  to { background-position: 0 0; }
}`,
  },
  {
    id: 'typewriter',
    name: 'Typewriter',
    size: 22,
    speed: 4,
    html: '<span class="wt-typewriter" style="--letters: {length}">{label}</span>',
    css: `
.wt-typewriter {
  display: inline-block;
  overflow: hidden;
  width: calc(var(--letters) * 1ch);
  border-right: 2px solid;
  color: var(--color);
  font: 600 var(--size) ui-monospace, Consolas, monospace;
  white-space: nowrap;
  animation: wt-typewriter var(--speed) steps(var(--letters)) infinite;
}
@keyframes wt-typewriter {
  from { width: 0; }
  60%, 100% { width: calc(var(--letters) * 1ch); }
}`,
  },
  {
    id: 'glow',
    name: 'Glowing text',
    size: 28,
    speed: 1.2,
    css: `
.wt-glow {
  color: var(--color);
  font: 700 var(--size) system-ui, sans-serif;
  animation: wt-glow var(--speed) ease-in-out infinite alternate;
}
@keyframes wt-glow {
  to { text-shadow: 0 0 0.5em var(--color); }
}`,
  },
  {
    id: 'dots-text',
    name: 'Text with dots',
    label: 'Loading',
    size: 22,
    speed: 1.6,
    html: '<span class="wt-dots-text" role="status">{label}</span>',
    css: `
.wt-dots-text {
  color: var(--color);
  font: 600 var(--size) system-ui, sans-serif;
}
.wt-dots-text::after {
  content: "...";
  content: "..." / "";
  display: inline-block;
  animation: wt-dots-text var(--speed) steps(4, jump-none) infinite;
}
@keyframes wt-dots-text {
  from { clip-path: inset(0 100% 0 0); }
  to { clip-path: inset(0); }
}`,
  },
  {
    id: 'underline',
    name: 'Growing underline',
    label: 'Click me',
    size: 22,
    html: '<a class="wt-underline" href="#">{label}</a>',
    css: `
.wt-underline {
  padding-bottom: 0.15em;
  background: linear-gradient(currentColor 0 0) 0 100% / 30% 2px no-repeat;
  color: var(--color);
  font: 600 var(--size) system-ui, sans-serif;
  text-decoration: none;
  transition: background-size 0.3s;
}
.wt-underline:hover,
.wt-underline:focus-visible {
  background-size: 100% 2px;
}`,
  },
])

export const WEB_EFFECTS: WebEffect[] = [
  ...LOADERS,
  ...PROGRESS,
  ...PLACEHOLDERS,
  ...BUTTONS,
  ...SWITCHES,
  ...TEXT,
]

/** Black or white, whichever is easier to read on a color such as #da291c. */
export function textColorOn(color: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const part = parseInt(color.slice(i, i + 2), 16) / 255
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4
  })
  const brightness = 0.2126 * r + 0.7152 * g + 0.0722 * b
  // Compares the contrast of white text with the contrast of black text.
  return 1.05 / (brightness + 0.05) >= (brightness + 0.05) / 0.05 ? '#ffffff' : '#000000'
}

/** An effect's HTML, with its label already in the right language. */
export function effectHtml(effect: WebEffect, label: string, value: number): string {
  return effect.html
    .replaceAll('{label}', label)
    .replaceAll('{length}', String([...label].length))
    .replaceAll('{value}', String(value))
}

/** An effect's CSS, starting with the chosen color, size and speed. */
export function effectCss(effect: WebEffect, { color, scale, rate }: EffectOptions): string {
  const variables = [`--color: ${color};`]
  if (effect.css.includes('var(--text)')) variables.push(`--text: ${textColorOn(color)};`)
  variables.push(`--size: ${Math.round(effect.size * scale * 10) / 10}px;`)
  if (effect.speed) variables.push(`--speed: ${Math.round((effect.speed / rate) * 100) / 100}s;`)
  // Some effects have no extra rules, which leaves an empty line.
  return effect.css
    .replace('{\n', `{\n${variables.map((v) => `  ${v}\n`).join('')}`)
    .replace(/\n +(?=\n)/g, '')
}

/** Stops the movement for people who have asked their device for less of it. */
export function reducedMotionCss({ id }: WebEffect): string {
  const cls = `.wt-${id}`
  return `@media (prefers-reduced-motion: reduce) {
  ${cls}, ${cls}::before, ${cls}::after, ${cls} * {
    animation: none !important;
    transition: none !important;
  }
}`
}
