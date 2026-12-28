import { MathUtils, Quaternion, Vector3, type Group } from 'three'
import { DESK_DEPTH, DESK_WIDTH, PLACEMENT, U } from '../scene/desk/layout'
import type { RigidBody } from '@dimforge/rapier3d-compat'
import { prizeCenter } from './prizeMotion'
import { CAPSULE_RADIUS } from './capsuleMotion'
import { gachaTiming as cue } from './timeline'

const lowerRelease = 0.37
const upperRelease = 0.44

export type Shell = {
  top: boolean
  color: string
  at: number
  position: Vector3
  rotation: Quaternion
  velocity: Vector3
  angular: Vector3
  axis: Vector3
  body?: RigidBody
}

// Randomise the release, not the landing. The two halves leave the opening
// animation at different heights and carry their spin into the simulation.
export function releasePair(color: string, started: number, random = Math.random): Shell[] {
  const range = (min: number, max: number) => min + (max - min) * random()
  const firstSide = random() < 0.5 ? -1 : 1
  const split = random() < 0.8
  return [false, true].map(top => {
    const side = top && split ? -firstSide : firstSide
    // The two halves can fan out, or chase each other down the same side.
    const heading = range(0.38, 1.24)
    const distance = range(0.218, 0.315)
    const angular = new Vector3(range(-12, 12), range(-10, 10), range(-17, 14))
    const axis = angular.clone().normalize()
    return {
      top, color, at: started + cue.open + (top ? upperRelease : lowerRelease),
      position: new Vector3(side * distance * Math.sin(heading), top ? 0.187 : 0.125, distance * Math.cos(heading)),
      rotation: new Quaternion().setFromAxisAngle(axis, range(0, Math.PI * 2)),
      velocity: new Vector3(side * range(0.04, 0.54), top ? -1.45 : -0.78, range(-0.29, 0.21)),
      angular, axis,
    }
  })
}

// Convert out of the enlarged prize group during separation. Match the
// position, scale and exit velocity of the physical shell at handoff.
export function tossHalf(half: Group, prize: Group, shell: Shell, now: number, inverse: Quaternion, spin: Quaternion) {
  half.visible = !shell.body
  if (!half.visible) return
  const { top, position, velocity, angular } = shell
  const duration = (top ? upperRelease : lowerRelease) - 0.16
  const age = now - shell.at + duration
  const spread = MathUtils.smoothstep(age, -0.16, 0.05)
  half.position.set(top ? -0.021 : 0.024, top ? 0.059 : -0.039, top ? -0.012 : -0.01).multiplyScalar(spread)
  if (top) half.rotation.set(-0.95 * spread, 0.16 * spread, 0.49 * spread)
  else half.rotation.set(Math.PI + 0.62 * spread, -0.28 * spread, 0.26 * spread)
  half.scale.setScalar(1)
  if (age <= 0) return

  const t = Math.min(1, age / duration)
  const ease = MathUtils.smoothstep(t, 0, 1)
  const scale = prize.scale.x
  half.position.multiplyScalar(scale).applyQuaternion(prize.quaternion).add(prize.position)
  const y = half.position.y
  half.position.lerp(position, 1 - (1 - t) ** 2)
  half.position.y = MathUtils.lerp(y, position.y, ease)
  half.position.addScaledVector(velocity, duration * t * (t - 1))
  half.position.y += velocity.y * duration * t * (t - 1) ** 2
  half.position.sub(prize.position).applyQuaternion(inverse).divideScalar(scale)
  half.quaternion.premultiply(prize.quaternion).slerp(shell.rotation, ease)
  spin.setFromAxisAngle(shell.axis, (t - 1) * duration * angular.length() * ease)
  half.quaternion.premultiply(spin).premultiply(inverse)
  half.scale.setScalar(MathUtils.lerp(1, 1 / scale, ease))
}

// Decimetres keep the small plastic lip well above solver tolerance.
const scale = 10
const step = 1 / 120
const radius = CAPSULE_RADIUS * scale
const edge = 0.016
const profile: number[] = []
for (let row = 0; row <= 5; row++) {
  const angle = row * Math.PI / 10
  const r = (radius - edge) * Math.cos(angle)
  for (let i = 0; i < 16; i++) {
    const phi = i * Math.PI / 8
    profile.push(r * Math.cos(phi), Math.max(edge, (radius - edge) * Math.sin(angle)), r * Math.sin(phi))
  }
}

async function loadPhysics() {
  const physics = (await import('@dimforge/rapier3d-compat')).default
  await physics.init()
  return physics
}
let loading: ReturnType<typeof loadPhysics> | undefined
export type ShellTable = Awaited<ReturnType<typeof createShellTable>>
export type Contact = (kind: 'deskHit' | 'shellHit', strength: number) => void

export async function createShellTable() {
  const R = await (loading ??= loadPhysics())
  const world = new R.World({ x: 0, y: -7.4 * scale, z: 0 })
  world.timestep = step
  const events = new R.EventQueue(true)
  // In the gacha shot the tabletop is centred horizontally under the machine.
  // Only the actual wood, machine foot and outlet obstruct a rolling shell.
  const floor = world.createCollider(R.ColliderDesc.cuboid(DESK_WIDTH * scale / (2 * U), 0.17, DESK_DEPTH * scale / (2 * U))
    .setTranslation(0, -0.17, -PLACEMENT.gacha[2] * scale / U)
    .setFriction(0.52).setRestitution(0.28))
  world.createCollider(R.ColliderDesc.roundCuboid(0.65, 0.27, 0.65, 0.66)
    .setTranslation(0, -0.08, 0))
  world.createCollider(R.ColliderDesc.roundCuboid(0.4, 0.23, 0.19, 0.06)
    .setTranslation(0, 0.29, 1.41))
  const mould = R.ColliderDesc.roundConvexHull(new Float32Array(profile), edge)!
    .setMass(1).setFriction(0.6).setRestitution(0.3)
    .setActiveEvents(R.ActiveEvents.COLLISION_EVENTS)
  const pieces: Shell[] = []
  const contacts = new Map<number, Shell>()
  const relative = new Vector3(), zero = new Vector3()
  let next = 0
  let time = 0
  let until = 0
  let lastSound = -Infinity
  let revision = 0

  // Old shells are free to roll in front of the chute. Let the next
  // capsule nudge them along its actual path before it rises into view.
  let ball: RigidBody | undefined
  const ballVelocity = new Vector3()
  let rollStart = -Infinity
  let rolled = -1
  const point = new Vector3()
  const lifted = new Vector3(0, 0.269, 0.244)
  function movePrize() {
    if (!ball) return
    const elapsed = time - rollStart
    if (elapsed > cue.lift + 0.23) {
      world.removeRigidBody(ball)
      ball = undefined
      return
    }
    const p = ball.translation()
    prizeCenter(point, elapsed + step, lifted).multiplyScalar(scale)
    ballVelocity.set(point.x - p.x, point.y - p.y, point.z - p.z).divideScalar(step)
    ball.setNextKinematicTranslation(point)
  }

  function spawn(shell: Shell) {
    const { position: p, velocity: v } = shell
    const body = world.createRigidBody(R.RigidBodyDesc.dynamic()
      .setTranslation(p.x * scale, p.y * scale, p.z * scale).setRotation(shell.rotation)
      .setLinvel(v.x * scale, v.y * scale, v.z * scale).setAngvel(shell.angular)
      .setLinearDamping(2.35).setAngularDamping(4.1).setCcdEnabled(true))
    contacts.set(world.createCollider(mould, body).handle, shell)
    shell.body = body
  }

  return {
    get revision() { return revision },
    advance(rounds: Shell[][], now: number, reduced: boolean, sound: Contact) {
      while (pieces.length < rounds.length * 2) pieces.push(...rounds[pieces.length / 2])
      const target = reduced ? Math.max(now + 2, (pieces.at(-1)?.at ?? 0) + 2) : now
      let strongest = 0
      let desk = false
      while (true) {
        if (time >= until) {
          if (next === pieces.length) break
          const pair = rounds[Math.floor(next / 2)]
          const roll = !reduced && next > 0 && next % 2 === 0 && rolled !== next
          const started = pair[0].at - cue.open - lowerRelease
          const wakeAt = roll ? started + cue.lip : pieces[next].at
          if (wakeAt > target) break
          time = wakeAt
          if (roll) {
            rolled = next
            rollStart = started
            const p = prizeCenter(point, cue.lip, lifted).multiplyScalar(scale)
            ball = world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(p.x, p.y, p.z))
            world.createCollider(R.ColliderDesc.ball(radius).setRestitution(0.24), ball)
            until = started + cue.lift + 0.25
          }
        }
        if (time + step > target) break
        while (next < pieces.length && pieces[next].at <= time) {
          spawn(pieces[next++])
          until = time + 1.65
        }
        movePrize()
        // Measure approach speed immediately before the solver dissipates it.
        // Only contact starts count, never the weight of a resting pile.
        const listen = !reduced && target - time < 0.15 && time - lastSound > 0.043
        if (listen) {
          for (const piece of contacts.values()) {
            const v = piece.body!.linvel()
            piece.velocity.set(v.x, v.y, v.z)
          }
        }
        world.step(events)
        revision++
        events.drainCollisionEvents((a, b, started) => {
          if (!listen || !started) return
          const first = contacts.get(a), second = contacts.get(b)
          const wood = a === floor.handle || b === floor.handle
          const prize = ball?.collider(0).handle
          if (!wood && (!first || !second) && a !== prize && b !== prize) return
          relative.copy(first?.velocity ?? (a === prize ? ballVelocity : zero))
            .sub(second?.velocity ?? (b === prize ? ballVelocity : zero))
          const speed = (wood ? Math.abs(relative.y) : relative.length()) / scale
          if (speed > strongest) {
            strongest = speed
            desk = wood
          }
        })
        time += step
      }
      if (strongest > 0.19 && now - lastSound > 0.046) {
        sound(desk ? 'deskHit' : 'shellHit', Math.min(1, Math.sqrt(strongest / 1.85)))
        lastSound = now
      }
      return next < pieces.length || time < until
    },
    dispose() { events.free(); world.free() },
  }
}

export function readShell(shell: Shell) {
  if (!shell.body) return
  const p = shell.body.translation()
  const q = shell.body.rotation()
  shell.position.set(p.x, p.y, p.z).divideScalar(scale)
  shell.rotation.set(q.x, q.y, q.z, q.w)
}
