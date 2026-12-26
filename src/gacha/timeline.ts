export const gachaTiming = {
  windup: 0.09,
  roll: 0.12,
  release: 0.46,
  lip: 0.6,
  landing: 0.76,
  lift: 0.94,
  open: 1.34,
  reveal: 1.74,
} as const

export type GachaDraw = { started: number; fact: number; color: string; reduced: boolean }
export type CapsuleSound = 'turn' | 'roll' | 'tap' | 'drop' | 'lift' | 'open' | 'paper'
export type PlayCapsuleSound = (kind: CapsuleSound, strength: number) => void

export function drawSeconds(draw: GachaDraw) {
  return (performance.now() - draw.started) / 1000
}
