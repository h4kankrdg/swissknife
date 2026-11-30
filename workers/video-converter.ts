/*
 * Converts videos with Mediabunny and the browser's own encoders. Only
 * ordinary video files are accepted: streaming playlists (HLS) can point to
 * other websites, so they are left out on purpose.
 */
import {
  BlobSource,
  BufferTarget,
  Conversion,
  Input,
  MATROSKA,
  MP4,
  MPEG_TS,
  Mp4OutputFormat,
  Output,
  QTFF,
  Quality,
  WEBM,
  WavOutputFormat,
  getFirstEncodableAudioCodec,
  getFirstEncodableVideoCodec,
  type ConversionAudioOptions,
  type ConversionVideoOptions,
  type InputAudioTrack,
  type InputVideoTrack,
} from 'mediabunny'
import {
  MAX_OUTPUT_BYTES,
  even,
  nextScale,
  planSize,
  projectTooBig,
  type ConvertOptions,
  type ConvertProblem,
  type ConvertRequest,
  type ConvertResponse,
  type VideoInfo,
} from '@/lib/video-converter'

const MAX_ATTEMPTS = 4

class ConvertError extends Error {
  constructor(readonly problem: ConvertProblem) {
    super(problem)
  }
}

function post(message: ConvertResponse, transfer: Transferable[] = []) {
  ;(self as unknown as Worker).postMessage(message, transfer)
}

function openFile(file: File) {
  return new Input({
    source: new BlobSource(file),
    formats: [MP4, QTFF, WEBM, MATROSKA, MPEG_TS],
  })
}

async function getInfo(file: File): Promise<VideoInfo> {
  const input = openFile(file)
  try {
    if (!(await input.canRead())) throw new ConvertError('unreadable')
    const video = await input.getPrimaryVideoTrack()
    if (!video) throw new ConvertError('no-video')
    const sound = await input.getPrimaryAudioTrack()
    const tracks = sound ? [video, sound] : [video]
    // The converter also skips anything before 0.
    const startsAt = Math.max(0, await input.getFirstTimestamp(tracks))
    // Despite its name, this is the time when the last track ends.
    const seconds = (await input.computeDuration(tracks)) - startsAt
    if (!(seconds > 0)) throw new ConvertError('unreadable')
    return {
      seconds,
      startsAt,
      width: await video.getDisplayWidth(),
      height: await video.getDisplayHeight(),
      hasSound: sound !== null,
      hdr: await video.hasHighDynamicRange(),
    }
  } finally {
    input.dispose()
  }
}

/** The result was too big, or was clearly going to be. */
class OverLimit extends Error {
  constructor(readonly bytes: number) {
    super('over limit')
  }
}

/**
 * The file's index goes at the end, so the file can be written as it is
 * made. That uses less memory, and its size is known all the way through.
 * Keeping space for the index at the start made small files much bigger.
 */
function mp4() {
  return new Mp4OutputFormat({ fastStart: false })
}

interface Settings {
  format: Mp4OutputFormat | WavOutputFormat
  video: ConversionVideoOptions
  audio: ConversionAudioOptions
  trim: ConvertOptions['trim']
  /** Stop and try again if the result will be bigger than this. */
  maxBytes?: number
}

/** Run one conversion and return the finished file. */
async function runOnce(file: File, settings: Settings, attempt: number): Promise<ArrayBuffer> {
  const input = openFile(file)
  try {
    const target = new BufferTarget()
    const conversion = await Conversion.init({
      input,
      output: new Output({ format: settings.format, target }),
      tracks: 'primary',
      video: settings.video,
      audio: settings.audio,
      ...(settings.trim && { trim: settings.trim }),
      // Copying can keep moments outside the chosen part, which someone may
      // have cut for privacy. Re-encoding cuts exactly where they asked.
      ...(settings.trim && { copy: false as const }),
      // Leave out tags, which can include where a video was filmed.
      tags: {},
      showWarnings: false,
    })

    // Say so now if part of the video would be left out, not after the wait.
    for (const { track, reason } of conversion.discardedTracks) {
      if (reason === 'discarded_by_user') continue
      if (reason === 'no_encodable_target_codec') throw new ConvertError('cannot-encode')
      throw new ConvertError(track.isAudioTrack() ? 'sound-unsupported' : 'video-unsupported')
    }
    if (!conversion.isValid) throw new ConvertError('cannot-encode')

    let written = 0
    let tooLarge = false
    let overLimit: number | null = null
    target.on('write', ({ end }) => {
      written = Math.max(written, end)
      if (written <= MAX_OUTPUT_BYTES || tooLarge) return
      tooLarge = true
      void conversion.cancel()
    })

    let reported = -1
    conversion.onProgress = (fraction) => {
      if (settings.maxBytes !== undefined && overLimit === null && fraction < 1) {
        overLimit = projectTooBig(written, fraction, settings.maxBytes)
        if (overLimit !== null) {
          void conversion.cancel()
          return
        }
      }
      const percent = Math.floor(fraction * 100)
      if (percent <= reported) return
      reported = percent
      post({ type: 'progress', attempt, fraction })
    }
    try {
      await conversion.execute()
    } catch (error) {
      if (tooLarge) throw new ConvertError('too-large')
      throw overLimit !== null ? new OverLimit(overLimit) : error
    }
    if (tooLarge || (target.buffer && target.buffer.byteLength > MAX_OUTPUT_BYTES)) {
      throw new ConvertError('too-large')
    }
    if (!target.buffer) throw new ConvertError('failed')
    if (settings.maxBytes !== undefined && target.buffer.byteLength > settings.maxBytes) {
      throw new OverLimit(target.buffer.byteLength)
    }
    return target.buffer
  } finally {
    input.dispose()
  }
}

/** AAC plays almost everywhere, so other formats are only used without it. */
async function pickSoundCodec(track: InputAudioTrack, reencode: boolean) {
  if (!reencode && (await track.getCodec()) === 'aac') return 'aac'
  return getFirstEncodableAudioCodec(['aac', 'opus'], {
    numberOfChannels: Math.min(2, await track.getNumberOfChannels()),
    sampleRate: await track.getSampleRate(),
  })
}

async function pickVideoCodec(
  track: InputVideoTrack,
  size: { width: number; height: number },
  reencode: boolean,
) {
  if (!reencode && (await track.getCodec()) === 'avc') return 'avc'
  return getFirstEncodableVideoCodec(['avc', 'vp9', 'av1'], size)
}

async function convert(file: File, info: VideoInfo, options: ConvertOptions) {
  const { saveAs } = options
  const trim = options.trim && {
    start: options.trim.start + info.startsAt,
    end: options.trim.end + info.startsAt,
  }
  const input = openFile(file)
  let videoTrack: InputVideoTrack | null
  let soundTrack: InputAudioTrack | null
  try {
    videoTrack = await input.getPrimaryVideoTrack()
    soundTrack = await input.getPrimaryAudioTrack()

    if (saveAs === 'sound') {
      if (!soundTrack) throw new ConvertError('no-sound')
      const codec = await pickSoundCodec(soundTrack, trim !== null)
      const aac = codec === 'aac'
      const data = await runOnce(
        file,
        {
          format: aac ? mp4() : new WavOutputFormat(),
          video: { discard: true },
          audio: aac ? { codec: 'aac' } : {},
          trim,
        },
        1,
      )
      post(
        {
          type: 'done',
          data,
          mime: aac ? 'audio/mp4' : 'audio/wav',
          extension: aac ? 'm4a' : 'wav',
          width: 0,
          height: 0,
          unusualFormat: false,
        },
        [data],
      )
      return
    }

    if (!videoTrack) throw new ConvertError('no-video')
    const keepSound = soundTrack !== null && !options.removeSound
    const smaller = saveAs === 'smaller'
    const reencode = smaller || trim !== null
    const soundCodec = soundTrack && keepSound ? await pickSoundCodec(soundTrack, reencode) : null
    if (keepSound && !soundCodec) throw new ConvertError('cannot-encode')

    const seconds = trim ? trim.end - trim.start : info.seconds
    const fps = smaller ? (await videoTrack.computePacketStats(200)).averagePacketRate : 0
    let scale = 1
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      const plan = smaller
        ? planSize({ ...info, seconds, sound: keepSound }, options.maxBytes, scale)
        : null
      if (smaller && !plan) {
        throw new ConvertError(attempt === 1 ? 'target-too-small' : 'missed-target')
      }
      const size = plan ?? { width: even(info.width), height: even(info.height) }
      const codec = await pickVideoCodec(videoTrack, size, reencode)
      if (!codec) throw new ConvertError('cannot-encode')

      let data: ArrayBuffer
      try {
        data = await runOnce(
          file,
          {
            format: mp4(),
            video: {
              codec,
              width: size.width,
              height: size.height,
              fit: 'fill', // only ever one pixel different, to make the size even
              // When the picture has to shrink, smooth 60 fps video costs too much.
              ...(plan && fps > 33 && size.width < info.width - 1 && { frameRate: 30 }),
              // Setting a quality always re-encodes, so it is only set when needed.
              // A constant bitrate makes the final size easier to predict.
              ...(plan
                ? { quality: new Quality({ bitrate: plan.videoBitrate, bitrateMode: 'constant' }) }
                : trim && { quality: new Quality('high') }),
            },
            audio: !soundCodec
              ? { discard: true }
              : {
                  codec: soundCodec,
                  ...(plan && {
                    numberOfChannels: Math.min(2, await soundTrack!.getNumberOfChannels()),
                    quality: new Quality({ bitrate: plan.soundBitrate }),
                  }),
                },
            trim,
            ...(smaller && { maxBytes: options.maxBytes }),
          },
          attempt,
        )
      } catch (error) {
        if (!(error instanceof OverLimit)) throw error
        scale = nextScale(scale, error.bytes, options.maxBytes)
        continue
      }
      post(
        {
          type: 'done',
          data,
          mime: 'video/mp4',
          extension: 'mp4',
          width: size.width,
          height: size.height,
          unusualFormat: codec !== 'avc' || (soundCodec !== null && soundCodec !== 'aac'),
        },
        [data],
      )
      return
    }
    throw new ConvertError('missed-target')
  } finally {
    input.dispose()
  }
}

// The page starts a new worker for each file and after cancelling.
self.onmessage = async (event: MessageEvent<ConvertRequest>) => {
  const request = event.data
  try {
    if (request.type === 'open') {
      post({ type: 'opened', info: await getInfo(request.file) })
    } else {
      await convert(request.file, request.info, request.options)
    }
  } catch (error) {
    if (!(error instanceof ConvertError)) console.error(error)
    post({
      type: 'error',
      problem:
        error instanceof ConvertError
          ? error.problem
          : request.type === 'open'
            ? 'unreadable'
            : 'failed',
    })
  }
}
