import soundUrl from './arcade.wav'
import { gachaTiming, mixerSpeed, type CapsuleSound } from './timeline'

// One mono bank of original foley and the arcade confirmation. Offsets and
// lengths in seconds so the browser can decode at the device's sample rate.
type Recorded = Exclude<CapsuleSound, 'deskHit' | 'shellHit'>
const regions: Record<Recorded, [number, number]> = {
  turn: [0, 0.95], mix: [0.95, 2.30], tap: [3.25, 0.145], roll: [3.395, 0.65],
  drop: [4.045, 0.44], lift: [4.485, 0.58], open: [5.065, 0.4], paper: [5.465, 1.04],
}

// A short dry plastic attack over damped shell resonances. The wood
// contact has a lower body and the rim-to-rim contact a brighter tick.
function plasticImpact(context: AudioContext, tap: AudioBuffer, wood: boolean) {
  const rate = context.sampleRate
  const clip = context.createBuffer(1, Math.ceil(rate * 0.113), rate)
  const samples = clip.getChannelData(0)
  const attack = tap.getChannelData(0)
  const modes = wood ? [356, 782, 1580, 2860] : [914, 1670, 2430, 3710]
  let peak = 0
  let previous = 0
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate
    const noise = Math.random() * 2 - 1
    let value = (noise - previous) * 0.3 * Math.exp(-t * 650)
    previous = noise
    value += attack[i] * Math.exp(-t * 64)
    modes.forEach((frequency, n) => {
      value += Math.sin(2 * Math.PI * frequency * t) * Math.exp(-t * (70 + n * 36)) * (n === 1 ? 0.38 : 0.23)
    })
    samples[i] = value
    peak = Math.max(peak, Math.abs(value))
  }
  for (let i = 0; i < samples.length; i++) samples[i] *= 0.94 / peak
  return clip
}

export async function loadArcadeSounds(context: AudioContext) {
  const response = await fetch(soundUrl)
  if (!response.ok) throw new Error('扭蛋机音效加载失败')
  const source = await context.decodeAudioData(await response.arrayBuffer())
  const rate = source.sampleRate
  const clips = {} as Record<CapsuleSound, AudioBuffer>
  for (const kind of Object.keys(regions) as Recorded[]) {
    const [offset, duration] = regions[kind]
    const start = Math.round(offset * rate)
    const clip = context.createBuffer(1, Math.round(duration * rate), rate)
    const channel = clip.getChannelData(0)
    channel.set(source.getChannelData(0).subarray(start, start + channel.length))
    if (kind === 'mix') {
      for (let i = 0; i < channel.length; i++) {
        channel[i] *= Math.sqrt(mixerSpeed(gachaTiming.windup + i / rate))
      }
    }
    clips[kind] = clip
  }
  clips.deskHit = plasticImpact(context, clips.tap, true)
  clips.shellHit = plasticImpact(context, clips.tap, false)
  return clips
}
