import type { AiDevice, AiError, AiProgress } from '@/lib/ai-client'
import type { Segment } from '@/lib/transcriber'

/**
 * Whisper models, Apache-2.0. With a graphics card, it runs the encoder
 * while the processor runs the decoder: in tests of the accurate model,
 * that was faster than using the graphics card for both. Sizes match
 * formatBytes(), which the progress bar uses.
 */
export const MODELS = {
  accurate: {
    id: 'Xenova/whisper-small',
    revision: '2d67713f236afa48a18992566e7647f6ca848e13',
    setups: {
      webgpu: {
        dtype: { encoder_model: 'q4f16', decoder_model_merged: 'q8' },
        device: { encoder_model: 'webgpu', decoder_model_merged: 'wasm' },
        megabytes: 204,
      },
      wasm: {
        dtype: { encoder_model: 'q8', decoder_model_merged: 'q8' },
        device: { encoder_model: 'wasm', decoder_model_merged: 'wasm' },
        megabytes: 240,
      },
    },
  },
  fast: {
    id: 'onnx-community/whisper-base',
    revision: '27a07b4b52b3a4c5886134bb4320e93e1a4bbc7c',
    setups: {
      webgpu: {
        dtype: { encoder_model: 'fp16', decoder_model_merged: 'q8' },
        device: { encoder_model: 'webgpu', decoder_model_merged: 'wasm' },
        megabytes: 93,
      },
      wasm: {
        dtype: { encoder_model: 'q8', decoder_model_merged: 'q8' },
        device: { encoder_model: 'wasm', decoder_model_merged: 'wasm' },
        megabytes: 76,
      },
    },
  },
} as const

export type ModelId = keyof typeof MODELS

export interface TranscribeRequest {
  /** Null only loads the model, ready for later. */
  audio: Float32Array | null
  language: string
  model: ModelId
  device: AiDevice
}

export type TranscribeResponse =
  | AiProgress
  | AiError
  | { type: 'ready' }
  | { type: 'working' }
  /** More text, and how many seconds of the recording are finished. */
  | { type: 'part'; segments: Segment[]; seconds: number }
  | { type: 'done' }
