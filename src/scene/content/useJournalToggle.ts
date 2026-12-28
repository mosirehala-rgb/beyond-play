import { useLayoutEffect, useRef, type MouseEvent } from 'react'
import { useReducedMotion } from '../../useReducedMotion'
import { useInteractionSound } from '../../ui/useInteractionSound'
import { animateCardHeight, cardFrames, springDuration } from '../../ui/disclosure'

export function useJournalToggle(layout: 'grid' | 'list') {
  const reduced = useReducedMotion()
  const snap = useInteractionSound('chapter')
  const running = useRef<Animation[]>([])
  useLayoutEffect(() => () => {
    running.current.forEach(animation => animation.cancel())
    running.current = []
  }, [reduced])

  return (event: MouseEvent<HTMLElement>) => {
    const active = event.currentTarget.closest('details')
    const container = active?.parentElement
    if (!active || !container) return
    event.preventDefault()
    // Only sibling cards participate. Nested answer histories are independent.
    const cards = Array.from(container.querySelectorAll<HTMLDetailsElement>(':scope > details'))
    const opening = !active.open
    // Capture live geometry before cancelling, so a quick reversal starts in place.
    const before = cards.map(card => card.getBoundingClientRect())
    const oldHeight = layout === 'grid' ? container.offsetHeight + parseFloat(getComputedStyle(container).marginBottom) : 0
    const scrollTop = container.scrollTop
    running.current.forEach(animation => animation.cancel())
    running.current = []
    for (const card of cards) card.open = card === active && opening
    snap(opening)
    if (reduced) {
      if (layout === 'list' && opening) event.currentTarget.scrollIntoView({ block: 'nearest' })
      return
    }

    const after = cards.map(card => card.getBoundingClientRect())
    const titleTop = after[cards.indexOf(active)].top - container.getBoundingClientRect().top + container.scrollTop
    const delta = layout === 'grid' ? oldHeight - container.offsetHeight : 0
    const shrinking = before.some((rect, i) => rect.width > after[i].width + 1)
    const lead = shrinking ? 88 : 0
    const frames = cardFrames(lead)
    const timing = { duration: springDuration + lead, easing: 'linear' }
    cards.forEach((card, i) => {
      const from = before[i], to = after[i]
      const dx = from.left - to.left, dy = from.top - to.top
      const dw = from.width - to.width, dh = from.height - to.height
      if (!(dx || dy || dw || dh)) return
      if (layout === 'list') {
        if (dh) running.current.push(animateCardHeight(card, from.height, to.height))
        return
      }
      // Keep the grid tracks at their final size while the cards slide and resize.
      // Animating dimensions instead of scale keeps the text at its reading size.
      running.current.push(card.animate(frames.map(({ vertical: p, narrow, widen }) => {
        const across = dw < 0 ? widen : narrow
        return {
          translate: `${dx * (1 - across)}px ${dy * (1 - p)}px`,
          width: `${to.width + dw * (1 - across)}px`,
          height: `${to.height + dh * (1 - p)}px`,
          marginBottom: `${-dh * (1 - p)}px`,
        }
      }), timing))
    })
    if (delta) running.current.push(container.animate(frames.map(({ vertical: p }) => ({
      marginBottom: `${delta * (1 - p)}px`,
    })), timing))
    if (layout === 'list') {
      // Collapsing a long answer above the clicked card can pull its title offscreen.
      container.scrollTop = scrollTop
      if (opening && titleTop < scrollTop) {
        container.scrollTo({ top: titleTop - parseFloat(getComputedStyle(container).paddingTop), behavior: 'smooth' })
      }
    }
    const list = active.querySelector(':scope > ul, :scope > .journal-attempt-content')
    if (opening && list) running.current.push(list.animate(
      [{ opacity: 0, translate: '0 -8px' }, { opacity: 1, translate: '0 0' }],
      { duration: 220, delay: timing.duration - 300, easing: 'cubic-bezier(.2,.85,.3,1.25)', fill: 'backwards' },
    ))
  }
}
