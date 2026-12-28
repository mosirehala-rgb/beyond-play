import { useCallback, useEffect, useRef } from 'react'
import { playMechanicalSound, soundEffectsEnabled, useSoundEffects } from '../soundEffects'
import slide from '../opening/switch-click.wav'
import paper from '../scene/audio/page-turn.wav'

// Reuse the desk's mechanical click and paper recording. No new audio context.
const cues = {
  card: { source: slide, rate: 1.6, volume: .17 },
  chapter: { source: slide, rate: 1.28, volume: .24 },
  page: { source: paper, rate: 1.2, volume: .32 },
}

export function useInteractionSound(kind: keyof typeof cues) {
  const voice = useRef<HTMLAudioElement | null>(null)
  const enabled = useSoundEffects()

  useEffect(() => {
    if (!enabled) return
    const sample = new Audio(cues[kind].source)
    sample.preservesPitch = false
    voice.current = sample
    return () => {
      sample.pause()
      voice.current = null
    }
  }, [enabled, kind])

  return useCallback((opening = true) => {
    const sample = voice.current
    if (!sample || !soundEffectsEnabled()) return
    const { rate, volume } = cues[kind]
    sample.playbackRate = kind === 'chapter' && !opening ? .98 : rate
    playMechanicalSound(sample, volume)
  }, [kind])
}
