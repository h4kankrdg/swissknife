/*
 * Runs the Photo Upscaler's model. The model and the engine are both served
 * by this site, so this worker contacts no other site.
 */
import * as ort from 'onnxruntime-web/webgpu'
import { post, reportError } from './messages'
import type { AiDevice, AiProgress } from '@/lib/ai-client'
import {
  MODEL,
  fillTransparent,
  hasTransparency,
  planTiles,
  tileInput,
  tileOutput,
  tileWork,
  type UpscaleRequest,
} from '@/lib/photo-upscaler'

ort.env.wasm.wasmPaths = {
  wasm: new URL('onnxruntime-web/ort-wasm-simd-threaded.asyncify.wasm', import.meta.url).href,
}

const MODEL_URLS: Record<AiDevice, URL> = {
  webgpu: new URL('./models/realesr-general-x4v3-dn0.5_fp16.onnx', import.meta.url),
  wasm: new URL('./models/realesr-general-x4v3-dn0.5.onnx', import.meta.url),
}

let session: Promise<ort.InferenceSession> | null = null

/** Download the model, reporting whole percentages. */
async function download(device: AiDevice): Promise<Uint8Array> {
  const response = await fetch(MODEL_URLS[device])
  if (!response.ok || !response.body) throw new Error(`Model download error (${response.status})`)
  const total = MODEL.bytes[device]
  const data = new Uint8Array(total)
  const reader = response.body.getReader()
  let loaded = 0
  let reported = -1
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    if (loaded + value.length > total) throw new Error('Model download error (size)')
    data.set(value, loaded)
    loaded += value.length
    const percent = Math.floor((loaded / total) * 100)
    if (percent > reported) {
      reported = percent
      post({ type: 'download', loaded, total } satisfies AiProgress)
    }
  }
  if (loaded !== total) throw new Error('Model download error (size)')
  return data
}

async function load(device: AiDevice) {
  const model = await download(device)
  return ort.InferenceSession.create(model, {
    executionProviders: [device],
    graphOptimizationLevel: 'all',
  })
}

self.onmessage = async (event: MessageEvent<UpscaleRequest>) => {
  const { pixels, width, height, scale, device } = event.data
  try {
    session ??= load(device)
    const model = await session
    if (!pixels) {
      post({ type: 'ready' })
      return
    }
    if (hasTransparency(pixels)) fillTransparent(pixels, width, height)

    const tiles = planTiles(width, height)
    let total = 0
    for (const tile of tiles) total += tileWork(tile)
    // The first tile can take a while, so say that the work has started.
    post({ type: 'working', total })
    let done = 0
    for (const tile of tiles) {
      const w = tile.x.end - tile.x.start
      const h = tile.y.end - tile.y.start
      const input = new ort.Tensor('float32', tileInput(pixels, width, tile), [1, 3, h, w])
      const result = await model.run({ [model.inputNames[0]]: input })
      const output = result[model.outputNames[0]]
      const piece = tileOutput(output.data as Float32Array, tile, scale)
      input.dispose()
      output.dispose()
      done += tileWork(tile)
      post({ type: 'piece', piece, done, total }, [piece.pixels.buffer])
    }
    post({ type: 'done' })
  } catch (error) {
    reportError(error)
  }
}
