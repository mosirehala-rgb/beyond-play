import { useEffect, useRef } from 'react'
import { useReducedMotion } from './useReducedMotion'
import { useEdgeScrollbars } from './ui/useEdgeScrollbars'
import './site-cursor.css'

const kinds = ['arrow', 'link', 'text', 'grab', 'grabbing'] as const

export function SiteCursor() {
  useEdgeScrollbars()
  const reduced = useReducedMotion()
  const cursor = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const position = cursor.current!
    const root = document.documentElement
    const forcedColors = window.matchMedia('(forced-colors: active)')
    let ready = false
    let disposed = false
    let frame = 0
    let gripping = false
    let point: { x: number; y: number } | null = null

    Promise.all([...position.querySelectorAll('img')].map(image => image.decode()))
      .then(() => {
        if (disposed) return
        ready = true
        schedulePaint()
      })
      .catch(() => { /* Native CSS cursors remain active if an icon cannot load. */ })

    function hide() {
      cancelAnimationFrame(frame)
      frame = 0
      point = null
      gripping = false
      delete root.dataset.animatedCursor
    }

    function paint() {
      frame = 0
      if (!point) return
      const { x, y } = point
      const target = document.elementFromPoint(x, y)
      if (!target) { hide(); return }
      const kind = gripping ? 'grabbing' : getComputedStyle(target).getPropertyValue('--cursor-kind').trim()
      position.style.transform = `translate3d(${x}px, ${y}px, 0)`
      if (root.dataset.animatedCursor !== kind) root.dataset.animatedCursor = kind
    }

    function schedulePaint() {
      if (ready && point && !frame) frame = requestAnimationFrame(paint)
    }

    function move(event: PointerEvent) {
      if (event.pointerType !== 'mouse' || forcedColors.matches) { hide(); return }
      // The hit element can change during pointer capture. Hold the fist until release.
      if (event.type === 'pointerdown' && event.button === 0 && event.target instanceof Element &&
          getComputedStyle(event.target).getPropertyValue('--cursor-kind').trim() === 'grab') {
        gripping = true
      }
      if (!(event.buttons & 1)) gripping = false
      point = { x: event.clientX, y: event.clientY }
      schedulePaint()
    }

    const scene = document.querySelector('.scene')
    const sceneHover = new MutationObserver(schedulePaint)
    if (scene) sceneHover.observe(scene, { subtree: true, attributeFilter: ['data-device-hover', 'data-handheld-cursor'] })

    const listeners = new AbortController()
    const passive = { passive: true, capture: true, signal: listeners.signal }
    for (const type of ['pointermove', 'pointerover', 'pointerdown', 'pointerup'] as const) {
      window.addEventListener(type, move, passive)
    }
    window.addEventListener('pointercancel', hide, passive)
    window.addEventListener('blur', hide, { signal: listeners.signal })
    window.addEventListener('scroll', schedulePaint, passive)
    window.addEventListener('resize', schedulePaint, passive)
    root.addEventListener('pointerleave', hide, { signal: listeners.signal })
    document.addEventListener('visibilitychange', hide, passive)
    forcedColors.addEventListener('change', hide, passive)

    return () => {
      disposed = true
      listeners.abort()
      sceneHover.disconnect()
      hide()
    }
  }, [reduced])

  return (
    <div className="site-cursor-layer" aria-hidden="true">
      <div className="site-cursor-position" ref={cursor}>
        {kinds.map(kind => <img key={kind} data-kind={kind} src={`${import.meta.env.BASE_URL}cursors/${kind}${reduced ? '' : '-animated'}.svg`}
          alt="" width={48} height={48} draggable={false} />)}
      </div>
    </div>
  )
}
