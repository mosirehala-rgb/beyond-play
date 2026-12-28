import { useCallback, useEffect, useRef } from 'react'
import { soundEffectsEnabled, useSoundEffects } from '../soundEffects'
import { loadArcadeSounds } from './arcadeSound'
import { gachaTiming, type CapsuleSound } from './timeline'

const gachaCues: readonly [number, CapsuleSound, number][] = [
  [gachaTiming.windup, 'mix', 0.79], [gachaTiming.release + 0.04, 'tap', 0.85],
  [gachaTiming.lip, 'tap', 0.66], [gachaTiming.landing, 'drop', 1],
  [gachaTiming.lift, 'lift', 0.72],
  [gachaTiming.open, 'open', 0.93], [gachaTiming.open + 0.20, 'paper', 0.87],
]

type Sound = {
  context: AudioContext
  clips?: Record<CapsuleSound, AudioBuffer>
  loading?: Promise<void>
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
          context,
          playing: new Set(), revision: 0, lastTap: -Infinity, lastRoll: null, output,
        }
      }
      const player = sound.current
      if (!player.clips && !player.loading) {
        player.loading = loadArcadeSounds(player.context)
          .then(clips => { player.clips = clips })
          .catch(() => {})
          .finally(() => { player.loading = undefined })
      }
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

  const play = useCallback(function play(kind: CapsuleSound, strength: number, delay = 0) {
    const player = sound.current
    if (!player || !soundEffectsEnabled()) return
    if (!player.clips || player.context.state !== 'running') {
      if (player.loading || player.resume) {
        const requested = performance.now()
        const revision = player.revision
        void Promise.all([player.loading, player.resume]).then(() => {
          const remaining = delay - (performance.now() - requested) / 1000
          if (sound.current === player && player.revision === revision && player.clips
            && player.context.state === 'running' && remaining > -0.12) play(kind, strength, Math.max(0, remaining))
        })
      }
      return
    }
    const { context, output, clips, lastRoll, lastTap } = player
    const now = context.currentTime
    if (kind === 'tap' && !delay && now - lastTap < 0.115) return

    const source = context.createBufferSource()
    const gain = context.createGain()
    source.connect(gain).connect(output)
    if (kind === 'tap') {
      if (!delay) player.lastTap = now
      source.buffer = clips.tap
      source.playbackRate.value = 0.81 + Math.random() * 0.52
      gain.gain.value = strength * (delay ? 0.46 : 0.19)
    } else if (kind === 'deskHit' || kind === 'shellHit') {
      source.buffer = clips[kind]
      source.playbackRate.value = 0.9 + Math.random() * 0.22
      gain.gain.value = strength * (kind === 'deskHit' ? 0.54 : 0.46)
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
    source.start(now + delay)
  }, [])

  // Schedule the scripted sounds on the audio clock. Physical impacts still
  // arrive directly from the simulation, independent of frame rate.
  const playDraw = useCallback((reduced: boolean) => {
    if (reduced) {
      play('tap', 0.85)
      play('paper', 0.55, 0.13)
      return
    }
    play('turn', 1)
    for (const [at, kind, strength] of gachaCues) play(kind, strength, at)
  }, [play])

  const stop = useCallback(() => {
    const player = sound.current
    if (!player) return
    player.revision += 1
    for (const source of player.playing) source.stop()
    player.playing.clear()
    player.lastRoll = null
  }, [])
  return { play, playDraw, stop }
}
