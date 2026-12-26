import { useLayoutEffect, useRef } from 'react'
import { useReducedMotion } from '../useReducedMotion'

// Measure relative to the list so scrolling doesn't look like a reorder.
export function useLayoutMotion<T extends HTMLElement>() {
  const list = useRef<T>(null)
  const positions = useRef(new Map<Element, DOMRect>())
  const reduced = useReducedMotion()

  useLayoutEffect(() => {
    const parent = list.current
    if (!parent || reduced) {
      positions.current.clear()
      return
    }
    const bounds = parent.getBoundingClientRect()
    const previous = positions.current
    const next = new Map<Element, DOMRect>()
    const animations: Animation[] = []
    for (const child of parent.children) {
      const rect = child.getBoundingClientRect()
      const before = previous.get(child)
      const current = new DOMRect(rect.left - bounds.left + parent.scrollLeft, rect.top - bounds.top + parent.scrollTop)
      next.set(child, current)
      if (!before) continue
      const dx = before.x - current.x
      const dy = before.y - current.y
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue
      animations.push(child.animate([{ translate: dx + 'px ' + dy + 'px' }, { translate: '0 0' }], {
        duration: 220, easing: 'cubic-bezier(.2,.75,.25,1)',
      }))
    }
    positions.current = next
    return () => { animations.forEach(animation => animation.cancel()) }
  })
  return list
}
