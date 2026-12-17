import {
  Input,
  BlobSource,
  MP4,
  WEBM,
  Output,
  BufferTarget,
  Mp4OutputFormat,
  Conversion,
  canEncodeAudio,
} from 'mediabunny'
import { registerAacEncoder } from '@mediabunny/aac-encoder'

// Stream-copy the H.264 track when possible. Encode only after gameplay.
export async function finalize(blob) {
  const input = new Input({
    formats: [MP4, WEBM],
    source: new BlobSource(blob),
  })
  try {
    const video = await input.getPrimaryVideoTrack(),
      sound = await input.getPrimaryAudioTrack()
    if (!video || !sound) throw Error('Incomplete recording')
    if ((await sound.getCodec()) !== 'aac' && !(await canEncodeAudio('aac')))
      registerAacEncoder()
    const output = new Output({
      format: new Mp4OutputFormat({ fastStart: 'in-memory' }),
      target: new BufferTarget(),
    })
    const conversion = await Conversion.init({
      input,
      output,
      video: { codec: 'avc' },
      audio: { codec: 'aac', bitrate: 160000 },
    })
    if (!conversion.isValid || conversion.discardedTracks.length)
      throw Error('Missing encoder')
    await conversion.execute()
    return new Blob([output.target.buffer], { type: 'video/mp4' })
  } finally {
    input.dispose()
  }
}
