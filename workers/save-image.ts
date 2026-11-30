/* Saves a picture as an image file, away from the page. See lib/save-image.ts. */
import { post } from './messages'
import type { SaveRequest, SaveResponse } from '@/lib/save-image'

self.onmessage = async (event: MessageEvent<SaveRequest>) => {
  const { bitmap, type, quality } = event.data
  let result: SaveResponse = null
  try {
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height)
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.drawImage(bitmap, 0, 0)
      bitmap.close() // frees memory before saving
      result = await canvas.convertToBlob({ type, quality })
    }
  } catch (error) {
    console.error(error)
  }
  post(result)
}
