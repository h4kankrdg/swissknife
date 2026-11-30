import { AutoModel, Tensor, type PreTrainedModel } from '@huggingface/transformers'
import { downloadReporter, post, reportError } from './engine'
import { MASK_SIZE, MODEL, type RemoveRequest } from '@/lib/background-remover'

let model: Promise<PreTrainedModel> | null = null

self.onmessage = async (event: MessageEvent<RemoveRequest>) => {
  const { pixels, device } = event.data
  try {
    model ??= AutoModel.from_pretrained(MODEL.id, {
      revision: MODEL.revision,
      device,
      dtype: MODEL.downloads[device].dtype,
      progress_callback: downloadReporter(MODEL.downloads[device].megabytes),
    })
    const loaded = await model
    if (!pixels) {
      post({ type: 'ready' })
      return
    }
    post({ type: 'working' })

    // RGBA bytes to three planes (red, green, blue) of numbers from 0 to 1.
    const count = MASK_SIZE * MASK_SIZE
    const input = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      input[i] = pixels[i * 4] / 255
      input[i + count] = pixels[i * 4 + 1] / 255
      input[i + count * 2] = pixels[i * 4 + 2] / 255
    }

    const inputName = loaded.sessions.model.inputNames[0]
    const output = await loaded({
      [inputName]: new Tensor('float32', input, [1, 3, MASK_SIZE, MASK_SIZE]),
    })
    const result = Object.values(output)[0] as Tensor
    const mask = new Uint8ClampedArray(count)
    for (let i = 0; i < count; i++) mask[i] = Number(result.data[i]) * 255
    post({ type: 'done', mask }, [mask.buffer])
  } catch (error) {
    reportError(error)
  }
}
