import { useLayoutEffect, useRef } from 'react'
import { useReducedMotion } from '../../useReducedMotion'
import { useInteractionSound } from '../../ui/useInteractionSound'
import { CaseMotion, offset, wrap } from './caseMotion'

type RailControls = {
  move: (by: number, focus?: boolean) => void
  sync: (index: number, detail: boolean) => void
  freeze: (index: number) => void
}

export function useCaseRail(entries: { id: string }[], index: number, visible: boolean,
  detail: boolean, autoplay: boolean, select: (id: string) => void) {
  const rail = useRef<HTMLUListElement>(null)
  const controls = useRef<RailControls | null>(null)
  const reduced = useReducedMotion()
  const tickSound = useInteractionSound('card')
  const current = useRef(index)
  const count = entries.length

  useLayoutEffect(() => { current.current = index }, [index])
  useLayoutEffect(() => {
    const row = rail.current
    if (!row || !count || !visible) return
    const cards = Array.from(row.children) as HTMLElement[]
    const motion = new CaseMotion(current.current)
    let selected = current.current
    let lastSound = -Infinity
    let frame = 0, last = 0, timer = 0
    let stride = 1, width = 1
    let paused = false, manual = false, drifting = false
    let blockClick = false
    let drag: { id: number; x: number; y: number; lastX: number; time: number; speed: number; moved: boolean } | null = null
    const listeners = new AbortController()
    const { signal } = listeners

    function paint() {
      const nearest = wrap(Math.round(motion.position), count)
      const followFocus = !paused && nearest !== selected && row!.contains(document.activeElement)
      if (!paused && nearest !== selected) {
        selected = nearest
        select(entries[nearest].id)
        // Trigger at the center crossing, never on raw wheel or pointer deltas.
        const now = performance.now()
        if (!document.hidden && now - lastSound >= 55 && (!drifting || navigator.userActivation?.hasBeenActive)) {
          tickSound()
          lastSound = now
        }
      }
      for (let i = 0; i < count; i++) {
        const tile = cards[i]
        const delta = count === 2 ? i - Math.abs(offset(motion.position, 2)) : offset(i - motion.position, count)
        const x = delta * stride
        const hidden = Math.abs(x) > width * 0.66 + stride / 2 || (count > 2 && count / 2 - Math.abs(delta) < 0.01)
        if (tile.hidden !== hidden) tile.hidden = hidden
        if (hidden) continue
        const d = x / (width * 0.55)
        const depth = Math.min(Math.abs(d), 1.5)
        // Fade at the seam only for short searches, where the seam is onscreen.
        if (count < 7 && count > 2) tile.style.opacity = String(Math.min(1, (count / 2 - Math.abs(delta)) * 3))
        tile.style.zIndex = String(Math.round((1.5 - depth) * 100))
        tile.style.transform = `translate3d(${x}px,0,${-120 * depth}px) rotateY(${-14 * d}deg) scale(${1 - depth * 0.35})`
      }
      if (followFocus) cards[nearest].querySelector('a')?.focus({ preventScroll: true })
    }
    function tick(now: number) {
      frame = 0
      const dt = Math.min((now - last) / 1000, 0.064)
      last = now
      if (drifting) motion.snap(motion.position + 27 * dt / stride, true)
      const moving = !drifting && motion.step(dt, now)
      paint()
      if (moving || drifting) frame = requestAnimationFrame(tick)
    }
    function run() {
      if (reduced) { paint(); return }
      if (frame) return
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
    function stop() {
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      frame = 0
      drifting = false
      motion.snap(motion.position, true)
    }
    function idle() {
      clearTimeout(timer)
      if (row!.closest('.case-browser')?.querySelector('input:focus')) return
      if (!autoplay || reduced || paused || manual || count < 2 || document.hidden || row!.matches(':hover')) return
      timer = window.setTimeout(() => { drifting = true; run() }, 3200)
    }
    function pauseDrift() {
      clearTimeout(timer)
      if (!drifting) return
      drifting = false
      motion.snap(Math.round(motion.position))
      run()
    }
    function move(by: number, focus = false) {
      if (count < 2 || paused) return
      pauseDrift()
      manual = true
      const target = Math.round(motion.target) + by
      motion.snap(target, reduced)
      if (focus) cards[selected].querySelector('a')?.focus({ preventScroll: true })
      run()
    }
    function measure() {
      width = row!.clientWidth
      stride = cards[selected].offsetWidth + parseFloat(getComputedStyle(row!).columnGap)
      paint()
    }
    controls.current = {
      move,
      freeze(next) {
        manual = true
        paused = true
        stop()
        cards.forEach((tile, i) => tile.toggleAttribute('data-opening', i === next))
      },
      sync(next, detailOpen) {
        if (detailOpen || paused || next !== selected) {
          stop()
          cards.forEach(tile => tile.removeAttribute('data-opening'))
          paused = detailOpen
          selected = next
          const distance = offset(next - motion.position, count)
          motion.snap(motion.position + distance, reduced || !detailOpen || Math.abs(distance) > 3)
          run()
        }
      },
    }
    cards.forEach((card, i) => {
      card.hidden = false
      card.style.removeProperty('opacity')
      if (autoplay && !reduced && Math.abs(offset(i - selected, count)) < 4) {
        card.firstElementChild?.animate([
          { opacity: 0, transform: 'translateY(52px) scale(.94)' },
          { opacity: 1, transform: 'none' },
        ], { duration: 620, delay: Math.abs(offset(i - selected, count)) * 65, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' })
      }
    })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(row)
    row.addEventListener('pointerenter', pauseDrift, { signal })
    row.addEventListener('pointerleave', idle, { signal })
    row.closest('.case-browser')?.addEventListener('focusin', e => {
      if (e.target instanceof HTMLHeadingElement) return
      manual = true
      pauseDrift()
    }, { signal })
    document.addEventListener('visibilitychange', () => document.hidden ? pauseDrift() : idle(), { signal })
    row.addEventListener('wheel', event => {
      if (count < 2 || event.ctrlKey || paused || drag) return
      const amount = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX
      if (!amount) return
      event.preventDefault()
      pauseDrift()
      manual = true
      const unit = event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? 100 : 1
      motion.wheel(amount * unit, performance.now(), reduced)
      run()
    }, { passive: false, signal })
    row.addEventListener('pointerdown', e => {
      blockClick = false
      if (!e.isPrimary || e.button || paused || count < 2) return
      manual = true
      stop()
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, lastX: e.clientX, time: e.timeStamp, speed: 0, moved: false }
    }, { signal })
    row.addEventListener('dragstart', e => e.preventDefault(), { signal })
    window.addEventListener('pointermove', e => {
      if (!drag || drag.id !== e.pointerId) return
      if (!drag.moved) {
        const dx = Math.abs(e.clientX - drag.x), dy = Math.abs(e.clientY - drag.y)
        if (Math.max(dx, dy) < 6) return
        if (dx < dy * 1.2) { drag = null; move(0); return }
        drag.moved = true
        blockClick = true
        row.setPointerCapture(e.pointerId)
        row.dataset.dragging = 'true'
      }
      const delta = (drag.lastX - e.clientX) / stride
      drag.speed = drag.speed * 0.4 + delta * 600 / Math.max(8, e.timeStamp - drag.time)
      drag.lastX = e.clientX
      drag.time = e.timeStamp
      motion.snap(motion.position + delta, true)
      paint()
    }, { signal })
    function release(e: PointerEvent) {
      if (!drag || e.pointerId !== drag.id) return
      delete row!.dataset.dragging
      motion.release(e.type === 'pointerup' && e.timeStamp - drag.time < 90 ? drag.speed : 0, reduced)
      drag = null
      run()
    }
    window.addEventListener('pointerup', release, { signal })
    window.addEventListener('pointercancel', release, { signal })
    window.addEventListener('blur', () => {
      if (!drag) return
      delete row.dataset.dragging
      drag = null
      move(0)
    }, { signal })
    row.addEventListener('click', e => {
      if (!blockClick || !e.detail) return
      e.preventDefault()
      e.stopPropagation()
      blockClick = false
    }, { capture: true, signal })
    row.addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') move(e.key === 'ArrowRight' ? 1 : -1, true)
      else if (e.key === 'Home' || e.key === 'End') {
        stop()
        manual = true
        motion.snap(e.key === 'Home' ? 0 : count - 1, true)
        paint()
      } else return
      e.preventDefault()
    }, { signal })
    idle()
    return () => {
      listeners.abort()
      observer.disconnect()
      controls.current = null
      stop()
    }
  }, [entries, count, visible, autoplay, reduced, select, tickSound])
  useLayoutEffect(() => { controls.current?.sync(index, detail) }, [index, detail, entries, reduced, visible])
  return { rail, controls }
}
