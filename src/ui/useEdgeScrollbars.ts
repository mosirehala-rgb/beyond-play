import { useEffect } from 'react'
import './edge-scrollbars.css'

type Point = { x: number; y: number }
type Edges = { x: HTMLElement | null; y: HTMLElement | null }

function findEdges(point: Point, range: number): Edges {
  const edges: Edges = { x: null, y: null }
  // Walk only the hit path. A scrollable child takes precedence per axis.
  for (let node = document.elementFromPoint(point.x, point.y); node; node = node.parentElement) {
    if (!(node instanceof HTMLElement)) continue
    const horizontal = !edges.x && node.clientWidth > 0 && node.scrollWidth > node.clientWidth
    const vertical = !edges.y && node.clientHeight > 0 && node.scrollHeight > node.clientHeight
    if (!horizontal && !vertical) continue
    const root = node === document.scrollingElement
    const bounds = node.getBoundingClientRect()
    const style = getComputedStyle(node)
    const bottom = root ? window.innerHeight : bounds.bottom
    const right = root ? window.innerWidth : bounds.right
    if (horizontal && bottom - point.y <= range && (root || /^(auto|scroll)$/.test(style.overflowX))) {
      edges.x = node
    }
    const distance = style.direction === 'rtl' ? point.x - bounds.left : right - point.x
    if (vertical && distance <= range && (root || /^(auto|scroll)$/.test(style.overflowY))) {
      edges.y = node
    }
    if (edges.x && edges.y) break
  }
  return edges
}

// Native scrollbars keep wheel, keyboard, text selection and thumb dragging
// working. Only the paint state changes; no extra overlay intercepts input.
export function useEdgeScrollbars() {
  useEffect(() => {
    const root = document.documentElement
    const tokens = getComputedStyle(root)
    const range = parseFloat(tokens.getPropertyValue('--space-6')) || 24
    // Minification can turn 140ms into .14s.
    function milliseconds(name: string) {
      const time = tokens.getPropertyValue(name).trim()
      return parseFloat(time) * (time.endsWith('ms') ? 1 : 1000)
    }
    const fadeIn = milliseconds('--motion-fast')
    const fadeOut = milliseconds('--motion-base')
    const hold = 320
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let current: Edges = { x: null, y: null }
    let point: Point | null = null
    let frame = 0

    // Scrollbar pseudo-elements don't reliably run CSS transitions. Animate
    // their color weight, leaving the panel's own transitions untouched.
    function createTrack(axis: keyof Edges) {
      const attr = 'data-scroll-' + axis
      const prop = '--scroll-opacity-' + axis
      const tracks = new Map<HTMLElement, { level: number; frame: number; timer: number }>()

      function remove(node: HTMLElement) {
        const track = tracks.get(node)
        if (!track) return
        cancelAnimationFrame(track.frame)
        clearTimeout(track.timer)
        node.removeAttribute(attr)
        node.style.removeProperty(prop)
        tracks.delete(node)
      }

      function fade(node: HTMLElement, target: 0 | 1) {
        const track = tracks.get(node) ?? { level: 0, frame: 0, timer: 0 }
        tracks.set(node, track)
        clearTimeout(track.timer)
        cancelAnimationFrame(track.frame)
        const start = performance.now()
        const from = track.level
        const duration = Math.abs(target - from) * (target ? fadeIn : fadeOut)
        function tick(now: number) {
          if (!node.isConnected) return remove(node)
          const t = reduced.matches || !duration ? 1 : Math.min(1, Math.max(0, now - start) / duration)
          track.level = from + (target - from) * t * t * (3 - 2 * t)
          node.style.setProperty(prop, track.level * 100 + '%')
          if (t < 1) track.frame = requestAnimationFrame(tick)
          else if (!target) remove(node)
        }
        node.setAttribute(attr, '')
        tick(start)
      }

      return {
        update(previous: HTMLElement | null, next: HTMLElement | null) {
          if (previous === next) return
          const track = previous && tracks.get(previous)
          if (previous && track) track.timer = window.setTimeout(() => fade(previous, 0), hold)
          if (next) fade(next, 1)
        },
        dispose() { tracks.forEach((_, node) => remove(node)) },
      }
    }

    const horizontal = createTrack('x')
    const vertical = createTrack('y')
    function setEdges(next: Edges) {
      horizontal.update(current.x, next.x)
      vertical.update(current.y, next.y)
      current = next
    }
    function paint() {
      frame = 0
      if (point) setEdges(findEdges(point, range))
    }
    function schedule() {
      if (point && !frame) frame = requestAnimationFrame(paint)
    }
    function clear() {
      cancelAnimationFrame(frame)
      frame = 0
      point = null
      setEdges({ x: null, y: null })
    }
    function move(event: PointerEvent) {
      if (event.pointerType === 'touch') { clear(); return }
      point = { x: event.clientX, y: event.clientY }
      schedule()
    }

    const controller = new AbortController()
    const options = { passive: true, capture: true, signal: controller.signal }
    window.addEventListener('pointermove', move, options)
    window.addEventListener('pointerover', move, options)
    window.addEventListener('pointercancel', clear, options)
    root.addEventListener('pointerleave', clear, { ...options, capture: false })
    window.addEventListener('scroll', schedule, options)
    window.addEventListener('resize', schedule, options)
    window.addEventListener('blur', clear, { signal: controller.signal })
    document.addEventListener('visibilitychange', clear, options)
    return () => {
      controller.abort()
      cancelAnimationFrame(frame)
      horizontal.dispose()
      vertical.dispose()
    }
  }, [])
}
