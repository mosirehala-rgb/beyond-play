import { useCallback, useEffect, useRef } from 'react'
import type { Route } from '../route'
import { soundEffectsEnabled, useSoundEffects } from '../soundEffects'
// Trimmed from planish's public-domain field recording: https://commons.wikimedia.org/wiki/File:Turning_a_page.ogg
import pageTurn from './audio/page-turn.wav'
import screenStart from './audio/lab-start.wav'
import typing from '../opening/keyboard-typing.wav'

const cues = {
  page: { url: pageTurn, volume: 0.48 },
  screen: { url: screenStart, volume: 0.31 },
  typing: { url: typing, volume: 0.46 },
}
type Cue = keyof typeof cues
export type PlayDeskSound = (cue: Cue) => void
type Voice = { source: AudioBufferSourceNode; gain: GainNode }
type Player = {
  context: AudioContext
  samples: Map<Cue, Promise<AudioBuffer | null>>
  resuming?: Promise<void>
  voice?: Voice
}

async function loadCue(context: AudioContext, cue: Cue) {
  try {
    const response = await fetch(cues[cue].url)
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return await context.decodeAudioData(await response.arrayBuffer())
  } catch (error) {
    if (context.state !== 'closed') console.warn('场景音效加载失败', error)
    return null
  }
}

export function useDeskSound(route: Route) {
  const player = useRef<Player | null>(null)
  const request = useRef(0)
  const enabled = useSoundEffects()

  const stop = useCallback(() => {
    request.current += 1
    const audio = player.current
    const voice = audio?.voice
    if (!voice) return
    audio.voice = undefined
    const now = audio.context.currentTime
    voice.gain.gain.setTargetAtTime(0, now, 0.012)
    voice.source.stop(now + 0.055)
  }, [])

  useEffect(() => {
    stop()
  }, [route, enabled, stop])

  useEffect(() => {
    function unlock(event: Event) {
      if (!event.isTrusted || !soundEffectsEnabled()) return
      if (event instanceof KeyboardEvent && event.key !== 'Enter' && event.key !== ' ') return
      if (!player.current) {
        const Context = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        if (!Context) return
        const context = new Context()
        player.current = { context, samples: new Map() }
      }
      const audio = player.current
      if (audio.context.state !== 'running' && !audio.resuming) {
        audio.resuming = audio.context.resume().catch(() => {}).finally(() => { audio.resuming = undefined })
      }
      for (const cue of Object.keys(cues) as Cue[]) {
        if (!audio.samples.has(cue)) audio.samples.set(cue, loadCue(audio.context, cue))
      }
    }

    window.addEventListener('pointerup', unlock, true)
    window.addEventListener('click', unlock, true)
    window.addEventListener('keydown', unlock, true)
    return () => {
      window.removeEventListener('pointerup', unlock, true)
      window.removeEventListener('click', unlock, true)
      window.removeEventListener('keydown', unlock, true)
      const audio = player.current
      player.current = null
      if (audio) void audio.context.close().catch(() => {})
    }
  }, [])

  return useCallback((cue: Cue) => {
    const audio = player.current
    if (!audio || !soundEffectsEnabled()) return
    stop()
    const version = request.current
    const requestedAt = performance.now()
    void Promise.all([audio.samples.get(cue), audio.resuming]).then(([sample]) => {
      // A decoder or device that wakes up late must not sound after the visual beat.
      if (!sample || player.current !== audio || version !== request.current || !soundEffectsEnabled()
        || audio.context.state !== 'running' || performance.now() - requestedAt > 100) return
      const source = audio.context.createBufferSource()
      const gain = audio.context.createGain()
      source.buffer = sample
      gain.gain.value = cues[cue].volume
      source.connect(gain).connect(audio.context.destination)
      audio.voice = { source, gain }
      source.onended = () => {
        source.disconnect()
        gain.disconnect()
        if (audio.voice?.source === source) audio.voice = undefined
      }
      source.start()
    })
  }, [stop])
}
