import { useReducedMotion } from '../useReducedMotion'
import { useInteractionSound } from './useInteractionSound'

// Let rows overshoot by about 7%, but keep horizontal travel inside the page.
export const springDuration = 520
const smooth = (fraction: number) => {
  const t = Math.min(1, Math.max(0, fraction))
  return t * t * (3 - 2 * t)
}

export function cardFrames(lead: number) {
  // Narrow the outgoing pair before merging rows. Widen the incoming pair once apart.
  return Array.from({ length: 41 }, (_, i) => {
    const ms = i * (springDuration + lead) / 40
    const t = Math.max(0, ms - lead) / 1000
    const vertical = i === 40 ? 1 : 1 - Math.exp(-13 * t) *
      (Math.cos(15 * t) + 13 / 15 * Math.sin(15 * t))
    return { vertical, narrow: smooth(ms / 120), widen: smooth((ms - lead - 120) / 148) }
  })
}

const frames = cardFrames(0)
const heightId = 'disclosure-height'

export function animateCardHeight(card: HTMLElement, from: number, to: number) {
  // Cap the overshoot for long articles so the title remains readable.
  return card.animate(frames.map(({ vertical }) => {
    const offset = (from - to) * (1 - vertical)
    const travel = vertical <= 1 ? offset : Math.max(-8, Math.min(16, offset))
    return { height: to + travel + 'px', overflow: 'clip' }
  }), { id: heightId, duration: springDuration, easing: 'linear' })
}

// Only user actions call this. Restoring a saved panel stays silent.
export function useDisclosure() {
  const reduced = useReducedMotion()
  const snap = useInteractionSound('chapter')

  return (card: HTMLElement, opening: boolean, commit: () => void) => {
    snap(opening)
    // Read the live height before interrupting a quick reversal.
    const from = reduced ? 0 : card.getBoundingClientRect().height
    card.getAnimations().forEach(a => { if (a.id === heightId) a.cancel() })
    commit()
    if (reduced) return
    const to = card.getBoundingClientRect().height
    if (from !== to) animateCardHeight(card, from, to)
  }
}
