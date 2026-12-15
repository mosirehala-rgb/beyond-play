import { useEffect, useRef } from 'react'
import './site-cursor.css'

const kinds = ['arrow', 'link', 'text'] as const

export function SiteCursor() {
  const cursor = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const position = cursor.current!
    const root = document.documentElement
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let ready = false
    let disposed = false
    let frame = 0
    let point: { x: number; y: number } | null = null

    Promise.all([...position.querySelectorAll('img')].map((image) => image.decode()))
      .then(() => {
        if (disposed) return
        ready = true
        schedulePaint()
      })
      .catch(() => { /* Keep the native cursor if an animation fails to load. */ })

    function hide() {
      cancelAnimationFrame(frame)
      frame = 0
      point = null
      delete root.dataset.animatedCursor
    }

    function paint() {
      frame = 0
      if (!point) return
      const { x, y } = point
      const target = document.elementFromPoint(x, y)
      if (!target) { hide(); return }

      const kind = getComputedStyle(target).getPropertyValue('--cursor-kind').trim()
      position.style.transform = `translate3d(${x}px, ${y}px, 0)`
      if (root.dataset.animatedCursor !== kind) root.dataset.animatedCursor = kind
    }

    function schedulePaint() {
      if (ready && point && !frame) frame = requestAnimationFrame(paint)
    }

    function move(event: PointerEvent) {
      if (event.pointerType !== 'mouse' || reducedMotion.matches) { hide(); return }
      point = { x: event.clientX, y: event.clientY }
      schedulePaint()
    }

    // The 3D furniture can change hover state while the pointer is on the same canvas.
    const scene = document.querySelector('.scene')
    const sceneHover = new MutationObserver(schedulePaint)
    if (scene) sceneHover.observe(scene, { attributeFilter: ['data-device-hover'] })

    const listeners = new AbortController()
    const passive = { passive: true, signal: listeners.signal }
    window.addEventListener('pointermove', move, passive)
    window.addEventListener('pointerover', move, passive)
    window.addEventListener('pointercancel', hide, passive)
    window.addEventListener('blur', hide, passive)
    window.addEventListener('scroll', schedulePaint, { ...passive, capture: true })
    root.addEventListener('pointerleave', hide, passive)
    document.addEventListener('visibilitychange', hide, passive)
    reducedMotion.addEventListener('change', hide, passive)

    return () => {
      disposed = true
      listeners.abort()
      sceneHover.disconnect()
      hide()
    }
  }, [])

  return (
    <div className="site-cursor-layer" aria-hidden="true">
      <div className="site-cursor-position" ref={cursor}>
        {kinds.map((kind) => <img key={kind} data-kind={kind} src={`${import.meta.env.BASE_URL}cursors/${kind}-animated.png`}
          alt="" width={48} height={48} draggable={false} />)}
      </div>
    </div>
  )
}
