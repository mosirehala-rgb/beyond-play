import { Euler, MathUtils, Quaternion, Vector3 } from 'three'

export const CAPSULE_RADIUS = 0.0275
export const GLOBE_RADIUS = 0.147
export const GLOBE_HEIGHT_RADIUS = 0.151
export const GLOBE_CENTER_Y = 0.335
export const GLASS_THICKNESS = 0.0026

const DIAMETER = CAPSULE_RADIUS * 2
const FLOOR = 0.216 + CAPSULE_RADIUS
const RIM = GLOBE_RADIUS - CAPSULE_RADIUS - GLASS_THICKNESS
const DOME = GLOBE_HEIGHT_RADIUS - CAPSULE_RADIUS - GLASS_THICKNESS
const RIM_SQUARED = RIM * RIM
const DOME_SQUARED = DOME * DOME
export const CAPSULE_STEP = 1 / 120

function fillGlobe() {
  const colors = ['#ecc879', '#dc9582', '#e5ab96', '#b9ccab', '#efd0a2', '#c3cdb7', '#a2becd', '#efd29a']
  const spacing = DIAMETER + 0.002
  const rowSpacing = spacing * Math.sqrt(3) / 2
  const layerSpacing = spacing * Math.sqrt(2 / 3)
  const columns = Math.ceil(RIM / rowSpacing)
  const pile: { position: [number, number, number]; color: string }[] = []
  let seed = 24601
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }

  // Stagger the layers like stacked spheres and leave clearance under the lid.
  for (let level = 0; level < 5; level += 1) {
    const offset = level % 2
    const y = FLOOR + level * layerSpacing
    for (let row = -columns; row <= columns; row += 1) {
      for (let column = -columns; column <= columns; column += 1) {
        const x = spacing * (column + 0.5 * (Math.abs(row) % 2 + offset))
        const z = rowSpacing * (row + offset / 3)
        if (Math.hypot(x / RIM, (y - GLOBE_CENTER_Y) / DOME, z / RIM) > 0.985) continue
        pile.push({
          position: [x * 0.94 - z * 0.342 + (random() - 0.5) * 0.0014, y,
            x * 0.342 + z * 0.94 + (random() - 0.5) * 0.0014],
          color: colors[Math.floor(random() * colors.length)],
        })
      }
    }
  }
  return pile
}

export const capsules = fillGlobe()

export function createCapsulePile() {
  return {
    balls: capsules.map(({ position }, index) => ({
      position: new Vector3(...position),
      lastPosition: new Vector3(),
      velocity: new Vector3(),
      rotation: new Quaternion().setFromEuler(new Euler(0.05 * (index % 3), 0, -0.07 * (index % 4))),
    })),
    axis: new Vector3(),
    orientation: new Quaternion(),
  }
}

type Pile = ReturnType<typeof createCapsulePile>
type Ball = Pile['balls'][number]

export function jostleCapsules(pile: Pile, strength: number) {
  const heading = MathUtils.randFloat(0, 2 * Math.PI)
  for (const ball of pile.balls) {
    const angle = heading + MathUtils.randFloatSpread(2.8)
    const speed = MathUtils.randFloat(0.13, 0.36) * strength
    ball.velocity.x += speed * Math.cos(angle)
    ball.velocity.z += speed * Math.sin(angle)
    ball.velocity.y += MathUtils.randFloat(0.16, 0.57) * strength
    ball.velocity.clampLength(0, 0.76 * strength)
  }
}

function contain(ball: Ball, axis: Vector3) {
  const { position, velocity } = ball
  const y = position.y - GLOBE_CENTER_Y
  const distanceSquared = (position.x * position.x + position.z * position.z) / RIM_SQUARED + y * y / DOME_SQUARED
  let impact = 0
  if (distanceSquared > 1) {
    const r = Math.sqrt(distanceSquared)
    axis.set(position.x / RIM_SQUARED, y / DOME_SQUARED, position.z / RIM_SQUARED).normalize()
    position.set(position.x / r, GLOBE_CENTER_Y + y / r, position.z / r)
    const speed = velocity.dot(axis)
    if (speed > 0) {
      impact = speed
      velocity.addScaledVector(axis, -1.36 * speed)
    }
  }
  if (position.y < FLOOR) {
    impact = Math.max(impact, -velocity.y)
    position.y = FLOOR
    velocity.y = velocity.y < -0.12 ? -velocity.y * 0.33 : Math.max(0, velocity.y)
    velocity.x *= 0.88
    velocity.z *= 0.88
  }
  return impact
}

// Drive the balls tangentially around a tilted axis. As the axis rocks,
// balls exchange lanes instead of rotating as one rigid mass.
export function stirCapsules(pile: Pile, time: number, power: number) {
  if (power <= 0) return
  const wx = 9 * Math.sin(time * 6.4)
  const wy = 9 + 5 * Math.cos(time * 7.8)
  const wz = -17
  for (const { position, velocity } of pile.balls) {
    const { x, z } = position
    const y = position.y - GLOBE_CENTER_Y
    const target = pile.axis.set(wy * z - wz * y, wz * x - wx * z, wx * y - wy * x)
    const nearWall = Math.min(1, (x * x + y * y + z * z) / RIM_SQUARED)
    target.multiplyScalar(power * (1.26 - 0.34 * nearWall))
    velocity.lerp(target, 0.19 * power)
  }
}

export function stepCapsules(pile: Pile, damping: number) {
  const { balls, axis, orientation } = pile
  let impact = 0
  for (const ball of balls) {
    ball.lastPosition.copy(ball.position)
    ball.velocity.multiplyScalar(damping)
    ball.velocity.y -= 3.8 * CAPSULE_STEP
    ball.position.addScaledVector(ball.velocity, CAPSULE_STEP)
  }

  for (let pass = 0; pass < 6; pass += 1) {
    for (let index = 0; index < balls.length; index += 1) {
      const a = balls[index]
      for (let next = index + 1; next < balls.length; next += 1) {
        const b = balls[next]
        const separationSquared = axis.subVectors(b.position, a.position).lengthSq()
        if (separationSquared >= DIAMETER * DIAMETER || separationSquared < 0.0000000001) continue
        const separation = Math.sqrt(separationSquared)
        axis.divideScalar(separation)
        const overlap = (DIAMETER - separation) * 0.5
        a.position.addScaledVector(axis, -overlap)
        b.position.addScaledVector(axis, overlap)
        const incoming = a.velocity.dot(axis) - b.velocity.dot(axis)
        if (incoming <= 0) continue
        impact = Math.max(impact, incoming)
        const impulse = incoming * (incoming > 0.1 ? 0.69 : 0.5)
        a.velocity.addScaledVector(axis, -impulse)
        b.velocity.addScaledVector(axis, impulse)
      }
    }
    for (const ball of balls) impact = Math.max(impact, contain(ball, axis))
  }

  for (const ball of balls) {
    const dx = ball.position.x - ball.lastPosition.x
    const dz = ball.position.z - ball.lastPosition.z
    const traveled = Math.hypot(dx, dz)
    if (traveled < 0.00001) continue
    axis.set(dz / traveled, 0, -dx / traveled)
    ball.rotation.premultiply(orientation.setFromAxisAngle(axis, traveled / CAPSULE_RADIUS))
  }
  return impact
}
