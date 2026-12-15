import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { MathUtils, PerspectiveCamera, Vector3 } from 'three'
import type { Route } from '../route'
import { useReducedMotion } from '../useReducedMotion'
import { isNarrowDesk } from './desk/layout'
import { fitFrame, GACHA, INTRO, SHOTS } from './shots'

export type ShotKey = Route | 'intro' | 'gacha'
export type ShotMotion = { from: ShotKey; progress: number; projection: number }

// Critically damped motion preserves velocity when visitors interrupt a shot.
function moveToward(value: Vector3, velocity: Vector3, target: Vector3, speed: number, dt: number, offset: Vector3, step: Vector3) {
  const decay = Math.exp(-speed * dt)
  offset.copy(value).sub(target)
  step.copy(velocity).addScaledVector(offset, speed).multiplyScalar(dt)
  value.copy(target).addScaledVector(offset, decay).addScaledVector(step, decay)
  velocity.addScaledVector(step, -speed).multiplyScalar(decay)
}

export function CameraRig({ route, wide, gacha, stage, room, onShotChange }: {
  route: Route
  wide: boolean
  gacha: boolean
  stage: RefObject<ShotMotion>
  room: RefObject<HTMLDivElement | null>
  onShotChange: (shot: ShotKey | null) => void
}) {
  const { camera, size, invalidate } = useThree()
  const { width, height } = size
  const { frame, eye } = useMemo(() => {
    const shot = wide ? INTRO : gacha ? GACHA : SHOTS[route]
    const frame = isNarrowDesk(width, height) ? (shot.phone ?? shot) : shot
    return { frame, eye: width && height ? fitFrame(frame, width, height) : null }
  }, [wide, gacha, route, width, height])
  const reduceMotion = useReducedMotion()
  const motion = useMemo(() => ({
    look: new Vector3(), lens: new Vector3(),
    goalPos: new Vector3(), goalLook: new Vector3(), goalLens: new Vector3(),
    positionVelocity: new Vector3(), lookVelocity: new Vector3(), lensVelocity: new Vector3(),
    offset: new Vector3(), step: new Vector3(),
  }), [])
  const initialized = useRef(false)
  const lastShot = useRef<ShotKey | null>(null)
  // 离开开场宽景的那一次推近放慢，读作一次推轨；其余镜头切换保持原来的速度。
  const lastGoal = useRef<ShotKey>(wide ? 'intro' : route)
  const dolly = useRef(false)
  const startingError = useRef(0)
  const shotProgress = useRef(1)
  const lastShade = useRef('')

  useEffect(() => { invalidate() }, [wide, route, gacha, reduceMotion, size, invalidate])

  useFrame((_, dt) => {
    if (!eye) return

    const goalKey: ShotKey = wide ? 'intro' : gacha ? 'gacha' : route
    const newShot = lastGoal.current !== goalKey
    if (newShot) {
      stage.current.from = lastGoal.current
      dolly.current = lastGoal.current === 'intro'
      lastGoal.current = goalKey
    }

    const { look, lens, goalPos, goalLook, goalLens, positionVelocity, lookVelocity, lensVelocity, offset, step } = motion
    const dtStep = Math.min(dt, 0.06)
    goalPos.copy(eye)
    goalLook.set(...frame.target)
    goalLens.set(frame.fov, 0, 0)
    const cut = reduceMotion || !initialized.current
    initialized.current = true

    const cam = camera as PerspectiveCamera
    const error = Math.max(camera.position.distanceTo(goalPos), look.distanceTo(goalLook), Math.abs(lens.x - frame.fov) / 8)
    if (newShot) {
      startingError.current = error
      shotProgress.current = 0
    }
    const settled = camera.position.distanceToSquared(goalPos) < 0.000025
      && look.distanceToSquared(goalLook) < 0.000025
      && lens.distanceToSquared(goalLens) < 0.0009
    if (cut || settled) {
      camera.position.copy(goalPos)
      look.copy(goalLook)
      lens.copy(goalLens)
      positionVelocity.set(0, 0, 0)
      lookVelocity.set(0, 0, 0)
      lensVelocity.set(0, 0, 0)
      dolly.current = false
    } else {
      const projectionShot = goalKey === 'library' || stage.current.from === 'library'
      const pace = dolly.current ? 0.3 : projectionShot ? 0.91 : 1
      moveToward(camera.position, positionVelocity, goalPos, 11.6 * pace, dtStep, offset, step)
      moveToward(look, lookVelocity, goalLook, 13 * pace, dtStep, offset, step)
      moveToward(lens, lensVelocity, goalLens, 11.6 * pace, dtStep, offset, step)
      invalidate()
    }

    cam.fov = lens.x
    cam.aspect = width / height
    cam.updateProjectionMatrix()
    camera.lookAt(look)
    camera.updateMatrixWorld()

    const progress = cut || settled ? 1 : startingError.current > 0
      ? Math.max(shotProgress.current, 1 - error / startingError.current)
      : 1
    shotProgress.current = progress
    stage.current.progress = progress
    const projectionGoal = route === 'library' ? MathUtils.smoothstep(progress, 0.06, 0.68) : 0
    const next = cut ? projectionGoal : MathUtils.damp(stage.current.projection, projectionGoal, 12, dtStep)
    stage.current.projection = Math.abs(next - projectionGoal) < 0.003 ? projectionGoal : next
    const shade = stage.current.projection.toFixed(3)
    if (shade !== lastShade.current && room.current) {
      room.current.style.setProperty('--projection-level', shade)
      room.current.dataset.dimmed = String(stage.current.projection >= 0.66)
      lastShade.current = shade
    }
    if (stage.current.projection !== projectionGoal) invalidate()

    const shotKey = cut || settled ? goalKey : null
    if (lastShot.current !== shotKey) {
      lastShot.current = shotKey
      onShotChange(shotKey)
    }
  }, -1)

  return null
}
