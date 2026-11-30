export interface SaveRequest {
  bitmap: ImageBitmap
  type: string
  quality: number
}

/** The finished file, or null if the worker could not make it. */
export type SaveResponse = Blob | null

function saveOnPage(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality))
}

async function saveInWorker(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number,
): Promise<Blob | null> {
  const bitmap = await createImageBitmap(canvas)
  let worker: Worker | null = null
  try {
    const w = new Worker(new URL('../workers/save-image.ts', import.meta.url), { type: 'module' })
    worker = w
    return await new Promise<Blob | null>((resolve) => {
      w.onerror = () => resolve(null)
      w.onmessage = (event: MessageEvent<SaveResponse>) => resolve(event.data)
      w.postMessage({ bitmap, type, quality } satisfies SaveRequest, [bitmap])
    })
  } finally {
    worker?.terminate()
    bitmap.close()
  }
}

/**
 * Turn a canvas into an image file. Browsers can save slowly on the page,
 * because they fit it around other work such as animations, so this uses a
 * worker. If that doesn't work, such as in older browsers, the page saves it.
 */
export async function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number,
): Promise<Blob | null> {
  if (typeof OffscreenCanvas !== 'undefined') {
    const blob = await saveInWorker(canvas, type, quality).catch(() => null)
    // A browser that can't make this type returns a PNG instead.
    if (blob?.type === type) return blob
  }
  return saveOnPage(canvas, type, quality)
}
