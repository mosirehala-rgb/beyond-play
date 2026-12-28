import { useEffect } from 'react'
import { useReducedMotion } from './useReducedMotion'
import { useEdgeScrollbars } from './ui/useEdgeScrollbars'
import './site-cursor.css'

const kinds = ['arrow', 'link', 'text', 'grab', 'grabbing'] as const
type Kind = typeof kinds[number]
type Sequence = { duration: number; times: number[]; urls: string[] }

// Browsers may freeze an animated SVG used as a native cursor. Read the original
// discrete path tracks once, then swap vector frames on the pointer itself.
async function loadSequence(kind: Kind, signal: AbortSignal): Promise<Sequence> {
  const response = await fetch(`${import.meta.env.BASE_URL}cursors/${kind}-animated.svg?v=56`, { signal })
  if (!response.ok) throw new Error('Missing cursor')
  const svg = new DOMParser().parseFromString(await response.text(), 'image/svg+xml').documentElement
  const tracks = [...svg.querySelectorAll('path > animate[attributeName="d"]')]
  const duration = parseFloat(tracks[0].getAttribute('dur')!) * 1000
  const times = tracks[0].getAttribute('keyTimes')!.split(';').map(t => Number(t) * duration)
  const layers = tracks.map(track => {
    const path = track.parentElement!
    const values = track.getAttribute('values')!.split(';')
    track.remove()
    return { path, values }
  })
  signal.throwIfAborted()
  const urls = times.map((_, index) => {
    for (const { path, values } of layers) path.setAttribute('d', values[index].trim())
    return URL.createObjectURL(new Blob([svg.outerHTML], { type: 'image/svg+xml' }))
  })
  signal.addEventListener('abort', () => urls.forEach(url => URL.revokeObjectURL(url)), { once: true })
  return { duration, times, urls }
}

export function SiteCursor() {
  useEdgeScrollbars()
  const reduced = useReducedMotion()

  useEffect(() => {
    const root = document.documentElement
    const forcedColors = window.matchMedia('(forced-colors: active)')
    const listeners = new AbortController()
    const { signal } = listeners
    const sequences = new Map<Kind, Sequence>()
    let target: HTMLElement | SVGElement | null = null
    let kind: Kind = 'arrow'
    let frame = 0
    let timer = 0
    let point: { x: number; y: number } | null = null

    function stop() {
      clearTimeout(timer)
      target?.style.removeProperty('cursor')
      target = null
    }

    function leave() {
      cancelAnimationFrame(frame)
      frame = 0
      point = null
      delete root.dataset.cursorGrip
      stop()
    }

    function tick() {
      const sequence = sequences.get(kind)
      if (!sequence || !target) return
      const { duration, times, urls } = sequence
      const time = performance.now() % duration
      const next = times.findIndex(t => t > time)
      const index = next < 0 ? times.length - 1 : next - 1
      // The second URL is the matching static cat, including during frame loading.
      target.style.cursor = `url("${urls[index]}") var(--spot-${kind}), var(--cursor-${kind})`
      timer = window.setTimeout(tick, Math.max(1, (times[next] ?? duration) - time))
    }

    function paint() {
      frame = 0
      if (!point || reduced || forcedColors.matches) return
      const hit = document.elementFromPoint(point.x, point.y)
      if (!(hit instanceof HTMLElement || hit instanceof SVGElement)) { stop(); return }
      const next = root.hasAttribute('data-cursor-grip') ? 'grabbing'
        : getComputedStyle(hit).getPropertyValue('--cursor-kind').trim() as Kind
      if (target === hit && kind === next) return
      stop()
      if (!sequences.has(next)) return
      target = hit
      kind = next
      tick()
    }

    function schedulePaint() {
      if (point && !frame && !reduced && !forcedColors.matches) frame = requestAnimationFrame(paint)
    }

    function move(event: PointerEvent) {
      if (event.pointerType !== 'mouse' || forcedColors.matches) { leave(); return }
      if (event.type === 'pointerdown' && event.button === 0 && event.target instanceof Element &&
          getComputedStyle(event.target).getPropertyValue('--cursor-kind').trim() === 'grab') {
        root.dataset.cursorGrip = ''
      }
      if (!(event.buttons & 1)) delete root.dataset.cursorGrip
      point = { x: event.clientX, y: event.clientY }
      schedulePaint()
    }

    if (!reduced) for (const name of kinds) {
      loadSequence(name, signal).then(sequence => {
        if (signal.aborted) return
        sequences.set(name, sequence)
        schedulePaint()
      }).catch(() => { /* Static SVG cursors remain active. */ })
    }
    const scene = document.querySelector('.scene')
    const sceneHover = new MutationObserver(schedulePaint)
    if (scene) sceneHover.observe(scene, { subtree: true, attributeFilter: ['data-device-hover', 'data-handheld-cursor'] })

    const passive = { passive: true, capture: true, signal }
    for (const type of ['pointermove', 'pointerover', 'pointerdown', 'pointerup'] as const) {
      window.addEventListener(type, move, passive)
    }
    window.addEventListener('pointercancel', leave, passive)
    window.addEventListener('blur', leave, { signal })
    window.addEventListener('scroll', schedulePaint, passive)
    window.addEventListener('resize', schedulePaint, passive)
    root.addEventListener('pointerleave', leave, { signal })
    document.addEventListener('visibilitychange', leave, passive)
    forcedColors.addEventListener('change', leave, passive)

    return () => {
      leave()
      listeners.abort()
      sceneHover.disconnect()
    }
  }, [reduced])

  return null
}
