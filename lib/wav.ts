/** Read a time such as "75", "1:15" or "1:02:03.5" as seconds, or null if it is not one. */
export function parseTime(raw: string): number | null {
  const text = raw.trim().replace(',', '.')
  if (!/^(?:(?:\d{1,3}:)?\d{1,3}:)?\d{1,6}(?:\.\d{1,3})?$/.test(text)) return null
  const parts = text.split(':').map(Number)
  // After the first part, minutes and seconds only go up to 59.
  if (parts.slice(1).some((p) => p >= 60)) return null
  return parts.reduce((total, p) => total * 60 + p, 0)
}

/** Seconds as "1:15.5" or "1:02:03", rounded down to a thousandth so it never passes the end. */
export function formatTime(seconds: number): string {
  // The allowance stops values such as 1.1 from becoming 1.099.
  const ms = Math.max(0, Math.floor(seconds * 1000 + 1e-6))
  const h = Math.floor(ms / 3_600_000)
  const m = Math.floor((ms % 3_600_000) / 60_000)
  const s = Math.floor((ms % 60_000) / 1000)
  const fraction = ms % 1000 ? `.${String(ms % 1000).padStart(3, '0').replace(/0+$/, '')}` : ''
  const ss = `${String(s).padStart(2, '0')}${fraction}`
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`
}

/**
 * Write part of some audio as a 16-bit WAV file. `channels` holds one array
 * of samples (-1 to 1) per channel; start and end are sample positions.
 */
export function encodeWav(
  channels: Float32Array[],
  sampleRate: number,
  start: number,
  end: number,
): Uint8Array<ArrayBuffer> {
  const frames = end - start
  const channelCount = channels.length
  const blockSize = channelCount * 2
  const dataSize = frames * blockSize
  const buffer = new ArrayBuffer(44 + dataSize)
  const view = new DataView(buffer)
  const ascii = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i))
  }

  ascii(0, 'RIFF')
  view.setUint32(4, 36 + dataSize, true)
  ascii(8, 'WAVEfmt ')
  view.setUint32(16, 16, true) // size of the format section
  view.setUint16(20, 1, true) // uncompressed
  view.setUint16(22, channelCount, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * blockSize, true)
  view.setUint16(32, blockSize, true)
  view.setUint16(34, 16, true) // bits per sample
  ascii(36, 'data')
  view.setUint32(40, dataSize, true)

  let offset = 44
  for (let frame = start; frame < end; frame++) {
    for (const channel of channels) {
      const sample = Math.max(-1, Math.min(1, channel[frame]))
      view.setInt16(offset, Math.round(sample < 0 ? sample * 0x8000 : sample * 0x7fff), true)
      offset += 2
    }
  }
  return new Uint8Array(buffer)
}
