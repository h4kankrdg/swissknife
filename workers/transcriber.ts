import { pipeline, type AutomaticSpeechRecognitionPipeline } from '@huggingface/transformers'
import { downloadReporter, post, reportError } from './engine'
import { MODELS, type TranscribeRequest } from '@/lib/transcriber-models'
import { transcribeInOrder, type Chunk } from '@/lib/transcriber'

let transcriber: Promise<AutomaticSpeechRecognitionPipeline> | null = null

// The page starts a new worker when the model or device changes.
self.onmessage = async (event: MessageEvent<TranscribeRequest>) => {
  const { audio, language, model, device } = event.data
  try {
    const { id, revision } = MODELS[model]
    const setup = MODELS[model].setups[device]
    transcriber ??= pipeline('automatic-speech-recognition', id, {
      revision,
      dtype: { ...setup.dtype },
      device: { ...setup.device },
      progress_callback: downloadReporter(setup.megabytes),
    }) as Promise<AutomaticSpeechRecognitionPipeline>
    const transcribe = await transcriber
    if (!audio) {
      post({ type: 'ready' })
      return
    }
    post({ type: 'working' })

    await transcribeInOrder(
      audio,
      async (part) => {
        const output = await transcribe(part, {
          language,
          task: 'transcribe',
          return_timestamps: true,
        })
        const result = Array.isArray(output) ? output[0] : output
        return (result.chunks ?? []) as Chunk[]
      },
      (segments, seconds) => post({ type: 'part', segments, seconds }),
    )
    post({ type: 'done' })
  } catch (error) {
    reportError(error)
  }
}
