export const gachaTiming = {
  roll: 0.18,
  release: 1.48,
  lip: 1.73,
  landing: 1.91,
  lift: 2.05,
  open: 2.92,
  reveal: 3.58,
} as const

export type GachaDraw = { started: number; fact: number; color: string; reduced: boolean }
export type CapsuleSound = 'turn' | 'roll' | 'tap' | 'drop' | 'lift' | 'open' | 'paper'
export type PlayCapsuleSound = (kind: CapsuleSound, strength: number) => void

export function drawSeconds(draw: GachaDraw) {
  return (performance.now() - draw.started) / 1000
}
