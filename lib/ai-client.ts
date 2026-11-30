/** Where the AI model runs: the graphics card (WebGPU) or the processor. */
export type AiDevice = 'webgpu' | 'wasm'

export interface AiProgress {
  type: 'download'
  loaded: number
  total: number
}

export interface AiError {
  type: 'error'
  reason: 'download' | 'engine'
}

interface GpuNavigator {
  gpu?: { requestAdapter(): Promise<{ features: { has(name: string): boolean } } | null> }
}

/** Use the graphics card if it supports the half-size numbers our GPU models need. */
export async function detectDevice(): Promise<AiDevice> {
  try {
    const adapter = await (navigator as GpuNavigator).gpu?.requestAdapter()
    return adapter?.features.has('shader-f16') ? 'webgpu' : 'wasm'
  } catch {
    return 'wasm'
  }
}

/**
 * Whether to start downloading a model as soon as a file is chosen, so there
 * is less waiting later. Not on mobile data or with data saver on, where the
 * browser shares that. Otherwise it waits for the button.
 */
export function canLoadEarly(): boolean {
  const { connection } = navigator as { connection?: { saveData?: boolean; type?: string } }
  return !connection?.saveData && connection?.type !== 'cellular'
}

export const DOWNLOAD_FAILED =
  'The AI model could not be downloaded. Check your connection and try again. Some networks block Hugging Face, where it is stored.'

export const GPU_FAILED =
  'Your graphics card could not run the AI model. Try again to use your processor instead. It is slower and needs a different download, shown below.'

export const CPU_FAILED =
  'The AI model could not run. Your device may not have enough free memory. Close other tabs or apps and try again.'
