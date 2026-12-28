// Seconds from the click. Let the ball settle, then pause again at the
// center before the shell separates. The camera stays on the machine.
export const gachaTiming = {
  windup: 0.18,
  roll: 0.14,
  turnEnd: 0.86,
  release: 2.48,
  lip: 2.72,
  landing: 2.96,
  rest: 3.22,
  lift: 3.40,
  closeUp: 3.98,
  open: 4.20,
  // Keep the landing visible before the knowledge slip covers the desk.
  reveal: 5.42,
  reducedReveal: 0.24,
} as const

// Build, ease off, surge once, then coast to a stop. These are additive
// changes to the drive speed, shared by physics, motor audio and light.
const drive = [
  [gachaTiming.windup, 0.95, 0.68],
  [1.04, 1.39, -0.24],
  [1.39, 1.89, 0.38],
  [1.96, gachaTiming.release, -0.82],
] as const

function fraction(t: number, start: number, end: number) {
  return Math.max(0, Math.min(1, (t - start) / (end - start)))
}

export function mixerSpeed(t: number) {
  if (t <= gachaTiming.windup || t >= gachaTiming.release) return 0
  let speed = 0
  for (const [start, end, change] of drive) {
    const u = fraction(t, start, end)
    speed += change * u * u * (3 - 2 * u)
  }
  return Math.max(0, speed)
}

// Integral of smoothstep. A slower motor must not make the light run
// backwards, even when frames are dropped.
export function mixerTravel(t: number) {
  let travel = 0
  for (const [start, end, change] of drive) {
    const u = fraction(t, start, end)
    travel += change * ((end - start) * u ** 3 * (1 - 0.5 * u) + Math.max(0, t - end))
  }
  return travel
}

export function stripPower(t: number, delay: number) {
  if (t <= delay || t >= gachaTiming.open) return 0
  const rise = fraction(t, delay, delay + 0.32)
  const fade = fraction(t, gachaTiming.lip, gachaTiming.open)
  return rise * rise * (3 - 2 * rise) * (0.46 + 0.64 * mixerSpeed(t)) * (1 - fade * fade * (3 - 2 * fade))
}

export type GachaDraw = { started: number; fact: number; color: string; reduced: boolean }
export type CapsuleSound = 'turn' | 'mix' | 'roll' | 'tap' | 'drop' | 'lift' | 'open' | 'paper' | 'deskHit' | 'shellHit'
export type PlayCapsuleSound = (kind: CapsuleSound, strength: number) => void

export function drawSeconds(draw: GachaDraw) {
  return (performance.now() - draw.started) / 1000
}
