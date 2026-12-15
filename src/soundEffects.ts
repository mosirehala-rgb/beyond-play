import { useSyncExternalStore } from 'react'

const storageKey = 'knowledge-room:sound-effects'
const changeEvent = 'knowledge-room:sound-change'
let runtimeEnabled = true

export function soundEffectsEnabled() {
  try {
    const saved = localStorage.getItem(storageKey)
    return saved === null ? runtimeEnabled : saved !== 'off'
  } catch {
    return runtimeEnabled
  }
}

export function toggleSoundEffects() {
  runtimeEnabled = !soundEffectsEnabled()
  try { localStorage.setItem(storageKey, runtimeEnabled ? 'on' : 'off') } catch { /* Keep this visit's setting. */ }
  window.dispatchEvent(new Event(changeEvent))
}

function subscribe(change: () => void) {
  const onStorage = (event: StorageEvent) => { if (!event.key || event.key === storageKey) change() }
  window.addEventListener(changeEvent, change)
  window.addEventListener('storage', onStorage)
  return () => {
    window.removeEventListener(changeEvent, change)
    window.removeEventListener('storage', onStorage)
  }
}

export function useSoundEffects() {
  return useSyncExternalStore(subscribe, soundEffectsEnabled, () => true)
}

export function playMechanicalSound(audio: HTMLAudioElement | null, volume = 1) {
  if (!audio || !soundEffectsEnabled()) return
  audio.currentTime = 0
  audio.volume = volume
  void audio.play().catch((error: unknown) => {
    if (error instanceof DOMException && error.name === 'AbortError') return
    console.warn('交互音效播放失败', error)
  })
}
