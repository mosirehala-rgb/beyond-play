import { useCallback, useEffect, useRef, useState } from 'react'

const musicPreference = 'knowledge-room:background-music'

function musicWasEnabled() {
  try { return window.localStorage.getItem(musicPreference) !== 'off' } catch { return true }
}

export function useBackgroundMusic() {
  const audio = useRef<HTMLAudioElement>(null)
  const [enabled, setEnabled] = useState(musicWasEnabled)
  const preference = useRef(enabled)

  const resume = useCallback(() => {
    const player = audio.current
    if (!player?.paused || !preference.current || document.hidden) return
    void player.play().catch((error: unknown) => {
      if (error instanceof DOMException && (error.name === 'NotAllowedError' || error.name === 'AbortError')) return
      console.warn('背景音乐播放失败', error)
    })
  }, [])

  useEffect(() => {
    const player = audio.current
    if (!player) return

    function syncVisibility() {
      if (document.hidden) player?.pause()
      else resume()
    }

    // A direct visit to a section can start playback on its first interaction.
    document.addEventListener('click', resume)
    document.addEventListener('keydown', resume)
    document.addEventListener('visibilitychange', syncVisibility)
    return () => {
      document.removeEventListener('click', resume)
      document.removeEventListener('keydown', resume)
      document.removeEventListener('visibilitychange', syncVisibility)
      player.pause()
    }
  }, [resume])

  function toggle() {
    const player = audio.current
    if (!player) return
    const next = !preference.current
    preference.current = next
    setEnabled(next)
    try { window.localStorage.setItem(musicPreference, next ? 'on' : 'off') } catch { /* Keep the setting for this visit. */ }
    if (next) resume()
    else player.pause()
  }

  return { audio, enabled, resume, toggle }
}
