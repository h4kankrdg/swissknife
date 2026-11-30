/*
 * Shared setup for the AI workers. Import this before loading a model.
 *
 * The engine's code and WebAssembly are served by this site, so no other
 * site's code runs here. Only model data comes from Hugging Face, and each
 * model is pinned to one exact revision.
 */
import { env, type ProgressInfo } from '@huggingface/transformers'
import type { AiError, AiProgress } from '@/lib/ai-client'

env.allowLocalModels = false

const wasm = env.backends.onnx.wasm
if (wasm) {
  wasm.wasmPaths = {
    wasm: new URL('onnxruntime-web/ort-wasm-simd-threaded.asyncify.wasm', import.meta.url).href,
  }
}

export function post(message: unknown, transfer: Transferable[] = []) {
  ;(self as unknown as Worker).postMessage(message, transfer)
}

/**
 * Report how much of a model has been downloaded. The library's own total
 * can be wrong when the encoder and decoder use different formats, so
 * progress is measured against the model's known size.
 */
export function downloadReporter(megabytes: number) {
  const total = megabytes * 1024 * 1024
  const files = new Map<string, number>()
  let reported = -1
  return (info: ProgressInfo) => {
    if (info.status !== 'progress') return
    files.set(info.file, info.loaded)
    let loaded = 0
    for (const bytes of files.values()) loaded += bytes
    // The known size is rounded, so within 1 MB of it counts as finished.
    if (loaded > total - 1024 * 1024) loaded = total
    const percent = Math.floor((loaded / total) * 100)
    // Reporting only whole percentages keeps the page responsive.
    if (percent <= reported) return
    reported = percent
    post({ type: 'download', loaded, total } satisfies AiProgress)
  }
}

/** Tell the page what went wrong, separating failed downloads from engine problems. */
export function reportError(error: unknown) {
  console.error(error)
  const text = error instanceof Error ? error.message : String(error)
  const download = !navigator.onLine || /fetch|network|could not locate file|error \(\d+\)/i.test(text)
  post({ type: 'error', reason: download ? 'download' : 'engine' } satisfies AiError)
}
