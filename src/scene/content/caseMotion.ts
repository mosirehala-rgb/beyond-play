// Position is measured in cards. Keep the coordinate continuous across
// the seam, and only wrap when mapping a position back to a case.
export const wrap = (n: number, count: number) => ((n % count) + count) % count
export const offset = (n: number, count: number) => wrap(n + count / 2, count) - count / 2

export class CaseMotion {
  position: number
  target: number
  velocity = 0
  private wheelUntil = 0

  constructor(index: number) {
    this.position = this.target = index
  }

  snap(index: number, instant = false) {
    this.wheelUntil = 0
    this.target = index
    if (instant) {
      this.position = index
      this.velocity = 0
    }
  }

  wheel(pixels: number, now: number, reduced: boolean) {
    // One desktop notch advances one card. Accumulate finer trackpad deltas.
    if (now >= this.wheelUntil) this.target = Math.round(this.target)
    this.target += Math.abs(pixels) >= 80 && Math.abs(pixels) < 150
      ? Math.sign(pixels) : Math.max(-3, Math.min(3, pixels / 100))
    this.wheelUntil = now + 115
    if (reduced) this.position = Math.round(this.target)
  }

  release(speed: number, reduced: boolean) {
    this.velocity = Math.max(-10, Math.min(10, speed))
    // Project the remaining travel using the reference's 60 Hz friction.
    const coast = reduced ? 0 : this.velocity / (60 * (1 - 0.935))
    this.snap(Math.round(this.position + coast), reduced)
  }

  step(seconds: number, now: number) {
    if (this.wheelUntil && now >= this.wheelUntil) this.snap(Math.round(this.target))
    // Analytic damped spring. A long frame cannot overshoot an entire card.
    const t = Math.min(seconds, 0.064)
    const distance = this.position - this.target
    const decay = Math.exp(-14 * t)
    const sin = Math.sin(10 * t), cos = Math.cos(10 * t)
    this.position = this.target + decay * (distance * cos + (this.velocity + 14 * distance) / 10 * sin)
    this.velocity = decay * (this.velocity * cos - (14 * this.velocity + 296 * distance) / 10 * sin)
    if (Math.abs(this.position - this.target) < 0.001 && Math.abs(this.velocity) < 0.015) {
      this.position = this.target
      this.velocity = 0
      return Boolean(this.wheelUntil)
    }
    return true
  }
}
