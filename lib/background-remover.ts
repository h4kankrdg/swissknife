import type { AiDevice, AiError, AiProgress } from '@/lib/ai-client'

/** The model looks at every photo at this width and height. */
export const MASK_SIZE = 1024

/** ORMBG, Apache-2.0. Sizes match formatBytes(), which the progress bar uses. */
export const MODEL = {
  id: 'onnx-community/ormbg-ONNX',
  revision: '034e2d884afbab897e10e78fc5bb566b29533fd6',
  downloads: {
    webgpu: { dtype: 'fp16', megabytes: 84 },
    wasm: { dtype: 'q8', megabytes: 42 },
  },
} as const

export interface RemoveRequest {
  /** Null only loads the model, ready for later. */
  pixels: Uint8ClampedArray | null
  device: AiDevice
}

export type RemoveResponse =
  | AiProgress
  | AiError
  | { type: 'ready' }
  | { type: 'working' }
  | { type: 'done'; mask: Uint8ClampedArray }

/** True if almost nothing in the photo was kept. */
export function isMaskEmpty(mask: Uint8ClampedArray): boolean {
  let kept = 0
  for (const value of mask) if (value > 127) kept++
  return kept < mask.length * 0.001
}
