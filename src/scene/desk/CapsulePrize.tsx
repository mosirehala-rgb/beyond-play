import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { DoubleSide, Euler, MathUtils, PerspectiveCamera, Quaternion, Vector3, type Group } from 'three'
import { CAPSULE_RADIUS } from '../../gacha/capsuleMotion'
import { drawSeconds, gachaTiming, type GachaDraw } from '../../gacha/timeline'
import { CapsuleShell } from './CapsulesInGlobe'
import { U } from './layout'

const outlet = new Vector3(0, 0.073, 0.113)
const lip = new Vector3(0.004, 0.052, 0.171)
const landing = new Vector3(0.013, CAPSULE_RADIUS, 0.262)
const rest = new Vector3(0.021, CAPSULE_RADIUS, 0.329)
const centerHeight = new Vector3(0, 0.269, 0)
const rollAxis = new Vector3(1, 0, 0)
const tilt = new Quaternion().setFromEuler(new Euler(-0.14, 0.19, -0.26))
const exitAngle = (rest.z - outlet.z) / CAPSULE_RADIUS

export function CapsulePrize({ draw }: { draw: GachaDraw | null }) {
  const root = useRef<Group>(null)
  const upper = useRef<Group>(null)
  const lower = useRef<Group>(null)
  const paper = useRef<Group>(null)
  const invalidate = useThree((state) => state.invalidate)
  const axes = useMemo(() => ({ liftTarget: new Vector3(), direction: new Vector3(), machine: new Vector3(),
    viewRotation: new Quaternion(), roll: new Quaternion() }), [])
  useEffect(() => { invalidate() }, [draw, invalidate])

  useFrame(({ camera, gl }) => {
    const capsule = root.current
    if (!capsule || !upper.current || !lower.current || !paper.current || !capsule.parent) return
    const elapsed = draw && !draw.reduced ? drawSeconds(draw) : Infinity
    const visible = elapsed >= gachaTiming.release && elapsed < gachaTiming.reveal
    if (capsule.visible || visible) gl.shadowMap.needsUpdate = true
    capsule.visible = visible
    if (!visible) {
      if (elapsed < gachaTiming.release) invalidate()
      return
    }

    const opening = MathUtils.smoothstep(elapsed, gachaTiming.open, gachaTiming.reveal - 0.06)
    const lift = MathUtils.smoothstep(elapsed, gachaTiming.lift, gachaTiming.open - 0.08)
    const retreat = MathUtils.smoothstep(opening, 0.59, 1)
    capsule.scale.setScalar(1)
    if (elapsed < gachaTiming.lip) {
      capsule.position.lerpVectors(outlet, lip, MathUtils.smoothstep(elapsed, gachaTiming.release, gachaTiming.lip))
    } else if (elapsed < gachaTiming.landing) {
      const falling = (elapsed - gachaTiming.lip) / (gachaTiming.landing - gachaTiming.lip)
      capsule.position.lerpVectors(lip, landing, falling)
      capsule.position.y = MathUtils.lerp(lip.y, landing.y, falling ** 2)
    } else {
      const rolling = MathUtils.smoothstep(elapsed, gachaTiming.landing, gachaTiming.lift)
      capsule.position.lerpVectors(landing, rest, rolling)
      capsule.position.y += Math.sin(rolling * Math.PI) * 0.012
      const impact = Math.max(0, 1 - rolling * 4)
      capsule.scale.set(1 + 0.06 * impact, 1 - 0.12 * impact, 1 + 0.06 * impact)
    }
    capsule.quaternion.setFromAxisAngle(rollAxis, (capsule.position.z - outlet.z) / CAPSULE_RADIUS)

    if (lift > 0) {
      const lens = camera as PerspectiveCamera
      const parent = capsule.parent
      parent.updateWorldMatrix(true, false)
      parent.localToWorld(axes.machine.copy(centerHeight))
      const depth = Math.max(0.48, camera.position.distanceTo(axes.machine) - 0.52)
      axes.liftTarget.copy(camera.position).addScaledVector(camera.getWorldDirection(axes.direction), depth)
      parent.worldToLocal(axes.liftTarget)
      capsule.position.lerpVectors(rest, axes.liftTarget, lift)
      capsule.position.x += 0.035 * Math.sin(lift * Math.PI)
      capsule.quaternion.copy(axes.roll.setFromAxisAngle(rollAxis, exitAngle + lift * Math.PI * 2))
        .slerp(axes.viewRotation.copy(camera.quaternion).multiply(tilt), lift)
      const viewHeight = 2 * Math.tan(MathUtils.degToRad(lens.fov * 0.5)) * depth / U
      const diameter = viewHeight * Math.min(0.23, lens.aspect * 0.38)
      capsule.scale.setScalar(MathUtils.lerp(1, diameter / (2 * CAPSULE_RADIUS), lift))
    }

    upper.current.position.set(-0.021 * opening, 0.059 * opening, -0.012 * opening)
    upper.current.rotation.set(-0.95 * opening, 0.16 * opening, 0.49 * opening)
    lower.current.position.set(0.024 * opening, -0.039 * opening, -0.01 * opening)
    lower.current.rotation.set(Math.PI + 0.62 * opening, -0.28 * opening, 0.26 * opening)
    upper.current.scale.setScalar(1 - 0.995 * retreat)
    lower.current.scale.setScalar(1 - 0.995 * retreat)
    paper.current.visible = opening > 0.12
    paper.current.scale.setScalar(MathUtils.lerp(0.46, 1.65, opening))
    paper.current.rotation.z = 0.27 * (1 - opening)
    invalidate()
  })

  return <group ref={root} name="gacha-prize" visible={false}>
    <group ref={upper}>
      <mesh castShadow><CapsuleShell top color={draw?.color} /></mesh>
    </group>
    <group ref={lower} rotation-x={Math.PI}>
      <mesh castShadow><CapsuleShell color={draw?.color} /></mesh>
      <mesh rotation-x={-Math.PI / 2}>
        <torusGeometry args={[CAPSULE_RADIUS * 0.999, 0.00046, 6, 40]} />
        <meshStandardMaterial color={draw?.color} roughness={0.46} />
      </mesh>
    </group>
    <group ref={paper} position-z={0.014} visible={false}>
      <mesh rotation-y={0.24} position-x={-0.0085}>
        <planeGeometry args={[0.018, 0.023]} />
        <meshStandardMaterial color="#fff0cb" side={DoubleSide} roughness={0.87} />
      </mesh>
      <mesh rotation-y={-0.24} position-x={0.0085}>
        <planeGeometry args={[0.018, 0.023]} />
        <meshStandardMaterial color="#f2d9a6" side={DoubleSide} roughness={0.87} />
      </mesh>
    </group>
  </group>
}
