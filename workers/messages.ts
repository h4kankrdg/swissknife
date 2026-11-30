/** Messages from the AI workers to the page. This file loads no AI code. */
import type { AiError } from '@/lib/ai-client'

export function post(message: unknown, transfer: Transferable[] = []) {
  ;(self as unknown as Worker).postMessage(message, transfer)
}

/** Tell the page what went wrong, separating failed downloads from engine problems. */
export function reportError(error: unknown) {
  console.error(error)
  const text = error instanceof Error ? error.message : String(error)
  const download = !navigator.onLine || /fetch|network|could not locate file|error \(\d+\)/i.test(text)
  post({ type: 'error', reason: download ? 'download' : 'engine' } satisfies AiError)
}
