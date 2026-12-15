import { useCallback, useEffect, useRef } from 'react'
import { soundEffectsEnabled, useSoundEffects } from '../soundEffects'
import type { CapsuleSound } from './timeline'

function impactSample(context: AudioContext, pitch: number) {
  const rate = context.sampleRate
  const buffer = context.createBuffer(1, Math.ceil(rate * 0.073), rate)
  const samples = buffer.getChannelData(0)
  let low = 0
  let high = 0
  for (let index = 0; index < samples.length; index += 1) {
    const t = index / rate
    const noise = Math.random() * 2 - 1
    low += (noise - low) * 0.055
    high += (noise - high) * 0.42
    const transient = (high - low) * Math.exp(-t * 146)
    const ring = Math.sin(2 * Math.PI * 430 * pitch * t) * 0.18 * Math.exp(-t * 144)
      + Math.sin(2 * Math.PI * 1160 * pitch * t) * 0.09 * Math.exp(-t * 210)
    samples[index] = Math.min(1, t * 2200) * (0.82 * transient + ring)
  }
  return buffer
}

function rollSample(context: AudioContext) {
  const rate = context.sampleRate
  const buffer = context.createBuffer(1, Math.ceil(rate * 0.74), rate)
  const samples = buffer.getChannelData(0)
  let thrum = 0
  let roughness = 0
  let grain = 0
  for (let index = 0; index < samples.length; index += 1) {
    const t = index / rate
    const noise = Math.random() * 2 - 1
    thrum += (noise - thrum) * 0.045
    roughness += (noise - roughness) * 0.23
    grain *= 0.987
    if (Math.random() < 23 / rate) grain += 0.35 + Math.random() * 0.75
    const envelope = Math.min(1, t / 0.023) * Math.exp(-t * 3.5) * Math.min(1, (0.74 - t) / 0.095)
    samples[index] = envelope * ((0.36 + grain) * (roughness - thrum) + thrum * 0.38)
  }
  return buffer
}

function mechanismSample(context: AudioContext, kind: 'turn' | 'lift' | 'open' | 'paper') {
  const strikes = kind === 'turn' ? [0, 0.105, 0.215, 0.335, 0.472, 0.601] : [0, 0.027]
  const length = kind === 'turn' ? 0.68 : kind === 'open' ? 0.12 : kind === 'lift' ? 0.56 : 0.46
  const rate = context.sampleRate
  const buffer = context.createBuffer(1, Math.ceil(rate * length), rate)
  const samples = buffer.getChannelData(0)
  let low = 0
  let tooth = 0
  for (let index = 0; index < samples.length; index += 1) {
    const t = index / rate
    const noise = Math.random() * 2 - 1
    low += (noise - low) * 0.16
    if (kind === 'lift') {
      const envelope = Math.sin(Math.PI * t / length) ** 2
      samples[index] = low * envelope * (0.37 + Math.sin(t * 72) ** 2 * 0.25)
      continue
    }
    if (kind === 'paper') {
      const drag = Math.min(1, t * 24) * (1 - t / length) ** 1.4
      samples[index] = (noise - low) * drag * (0.12 + 0.24 * Math.sin(t * 61) ** 2 + 0.17 * Math.sin(t * 107) ** 2)
      continue
    }
    if (tooth < strikes.length - 1 && t >= strikes[tooth + 1]) tooth += 1
    const since = t - strikes[tooth]
    const grit = (noise - low) * Math.exp(-since * (kind === 'open' ? 235 : 118))
    const knock = Math.sin(since * Math.PI * (kind === 'open' ? 2040 : 590)) * Math.exp(-since * 117)
    samples[index] = (grit * 0.69 + knock * 0.24) * Math.min(1, since * 3100) * (0.6 + tooth * 0.065)
  }
  return buffer
}

type Sound = {
  context: AudioContext
  taps: AudioBuffer[]
  clips: Record<Exclude<CapsuleSound, 'tap'>, AudioBuffer>
  playing: Set<AudioBufferSourceNode>
  revision: number
  lastTap: number
  lastRoll: { source: AudioBufferSourceNode; gain: GainNode } | null
  output: GainNode
  resume?: Promise<void>
}

export function useCapsuleSound() {
  const sound = useRef<Sound | null>(null)
  const enabled = useSoundEffects()

  useEffect(() => {
    const player = sound.current
    if (player) player.output.gain.setTargetAtTime(enabled ? 1 : 0, player.context.currentTime, 0.012)
  }, [enabled])

  useEffect(() => {
    function unlock(event: Event) {
      if (!event.isTrusted || !soundEffectsEnabled()) return
      if (event instanceof KeyboardEvent && event.key !== 'Enter' && event.key !== ' ') return
      if (!sound.current) {
        const Context = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        if (!Context) return
        const context = new Context()
        const output = context.createGain()
        output.connect(context.destination)
        sound.current = {
          context, taps: [0.89, 1.02, 1.13].map((pitch) => impactSample(context, pitch)),
          clips: { turn: mechanismSample(context, 'turn'), roll: rollSample(context), drop: impactSample(context, 0.62),
            lift: mechanismSample(context, 'lift'), open: mechanismSample(context, 'open'), paper: mechanismSample(context, 'paper') },
          playing: new Set(), revision: 0, lastTap: -Infinity, lastRoll: null, output,
        }
      }
      const player = sound.current
      if (player.context.state !== 'running') {
        const pending = player.context.resume().catch(() => {})
        player.resume = pending
        void pending.finally(() => { if (player.resume === pending) player.resume = undefined })
      }
    }

    window.addEventListener('pointerdown', unlock, true)
    window.addEventListener('click', unlock, true)
    window.addEventListener('keydown', unlock, true)
    return () => {
      window.removeEventListener('pointerdown', unlock, true)
      window.removeEventListener('click', unlock, true)
      window.removeEventListener('keydown', unlock, true)
      if (sound.current) void sound.current.context.close().catch(() => {})
      sound.current = null
    }
  }, [])

  const play = useCallback(function play(kind: CapsuleSound, strength: number) {
    const player = sound.current
    if (!player || !soundEffectsEnabled()) return
    if (player.context.state !== 'running') {
      if (kind !== 'tap' && player.resume) {
        const requested = performance.now()
        const revision = player.revision
        void player.resume.then(() => {
          if (sound.current === player && player.revision === revision && player.context.state === 'running'
            && performance.now() - requested < 260) play(kind, strength)
        })
      }
      return
    }
    const { context, output, taps, clips, lastRoll, lastTap } = player
    const now = context.currentTime
    if (kind === 'tap' && now - lastTap < 0.036) return

    const source = context.createBufferSource()
    const gain = context.createGain()
    source.connect(gain).connect(output)
    if (kind === 'tap') {
      player.lastTap = now
      source.buffer = taps[Math.floor(Math.random() * taps.length)]
      source.playbackRate.value = 0.89 + Math.random() * 0.27
      gain.gain.value = strength * 0.63
    } else if (kind === 'roll') {
      if (lastRoll) {
        lastRoll.gain.gain.setTargetAtTime(0, now, 0.012)
        lastRoll.source.stop(now + 0.05)
      }
      source.buffer = clips.roll
      source.playbackRate.value = 0.93 + Math.random() * 0.26
      gain.gain.value = strength * 0.54
      player.lastRoll = { source, gain }
    } else {
      source.buffer = clips[kind]
      gain.gain.value = strength * 0.63
    }
    player.playing.add(source)
    source.onended = () => {
      source.disconnect()
      gain.disconnect()
      player.playing.delete(source)
      if (player.lastRoll?.source === source) player.lastRoll = null
    }
    source.start()
  }, [])

  const stop = useCallback(() => {
    const player = sound.current
    if (!player) return
    player.revision += 1
    for (const source of player.playing) source.stop()
    player.playing.clear()
    player.lastRoll = null
  }, [])
  return { play, stop }
}
