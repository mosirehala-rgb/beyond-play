import { useCallback, useEffect, useRef } from 'react'
import { soundEffectsEnabled, useSoundEffects } from '../soundEffects'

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

type Sound = {
  context: AudioContext
  taps: AudioBuffer[]
  roll: AudioBuffer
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
        sound.current = { context, taps: [0.89, 1.02, 1.13].map((pitch) => impactSample(context, pitch)),
          roll: rollSample(context), lastTap: -Infinity, lastRoll: null, output }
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

  return useCallback(function play(kind: 'tap' | 'roll', strength: number) {
    const player = sound.current
    if (!player || !soundEffectsEnabled()) return
    if (player.context.state !== 'running') {
      if (kind === 'roll' && player.resume) {
        const requested = performance.now()
        void player.resume.then(() => {
          if (sound.current === player && player.context.state === 'running' && performance.now() - requested < 260) play(kind, strength)
        })
      }
      return
    }
    const { context, output, taps, roll, lastRoll, lastTap } = player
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
    } else {
      if (lastRoll) {
        lastRoll.gain.gain.setTargetAtTime(0, now, 0.012)
        lastRoll.source.stop(now + 0.05)
      }
      source.buffer = roll
      source.playbackRate.value = 0.93 + Math.random() * 0.26
      gain.gain.value = strength * 0.54
      player.lastRoll = { source, gain }
    }
    source.onended = () => {
      source.disconnect()
      gain.disconnect()
      if (player.lastRoll?.source === source) player.lastRoll = null
    }
    source.start()
  }, [])
}
