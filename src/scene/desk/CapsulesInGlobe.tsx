import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Color, DynamicDrawUsage, MathUtils, Object3D, Quaternion, Sphere, Vector3, type InstancedMesh } from 'three'
import {
  CAPSULE_RADIUS, CAPSULE_STEP, GLOBE_CENTER_Y, GLOBE_HEIGHT_RADIUS, capsules, createCapsulePile, jostleCapsules, stepCapsules,
} from '../../gacha/capsuleMotion'
import { useCapsuleSound } from '../../gacha/useCapsuleSound'

const count = capsules.length
const sideAxis = new Vector3(1, 0, 0)
const bottomTurn = new Quaternion().setFromAxisAngle(sideAxis, Math.PI)
const seamTurn = new Quaternion().setFromAxisAngle(sideAxis, -Math.PI / 2)

export function CapsulesInGlobe({ lifted, draws, reduced }: { lifted: boolean; draws: number; reduced: boolean }) {
  const top = useRef<InstancedMesh>(null)
  const bottom = useRef<InstancedMesh>(null)
  const seams = useRef<InstancedMesh>(null)
  const setup = useMemo(() => {
    const pile = createCapsulePile()
    const dummy = new Object3D()
    return {
      pile,
      write(topMesh: InstancedMesh, bottomMesh: InstancedMesh, seamMesh: InstancedMesh) {
        pile.balls.forEach(({ position, rotation }, index) => {
          dummy.position.copy(position)
          dummy.quaternion.copy(rotation)
          dummy.updateMatrix()
          topMesh.setMatrixAt(index, dummy.matrix)
          dummy.quaternion.copy(rotation).multiply(bottomTurn)
          dummy.updateMatrix()
          bottomMesh.setMatrixAt(index, dummy.matrix)
          dummy.quaternion.copy(rotation).multiply(seamTurn)
          dummy.updateMatrix()
          seamMesh.setMatrixAt(index, dummy.matrix)
        })
        topMesh.instanceMatrix.needsUpdate = true
        bottomMesh.instanceMatrix.needsUpdate = true
        seamMesh.instanceMatrix.needsUpdate = true
      },
    }
  }, [])
  const previous = useRef({ lifted: false, draws })
  const motion = useRef({ elapsed: 0, end: 0, settleAt: 0, pending: 0, secondJolt: false })
  const play = useCapsuleSound()
  const invalidate = useThree((state) => state.invalidate)

  useLayoutEffect(() => {
    if (!top.current || !bottom.current || !seams.current) return
    const tint = new Color()
    for (const mesh of [top.current, bottom.current, seams.current]) {
      mesh.instanceMatrix.setUsage(DynamicDrawUsage)
      mesh.boundingSphere = new Sphere(new Vector3(0, GLOBE_CENTER_Y, 0), GLOBE_HEIGHT_RADIUS)
      capsules.forEach(({ color }, index) => mesh.setColorAt(index, tint.set(color)))
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }
    setup.write(top.current, bottom.current, seams.current)
  }, [setup])

  useEffect(() => {
    const drawing = draws !== previous.current.draws
    const lifting = lifted && !previous.current.lifted
    previous.current = { lifted, draws }
    if (reduced) {
      motion.current.end = 0
      setup.pile.balls.forEach((ball) => ball.velocity.set(0, 0, 0))
    }
    if (!drawing && !lifting) return

    const force = drawing ? 1 : 0.59
    play('roll', drawing ? 0.81 : 0.56)
    play('tap', force * 0.4)
    if (reduced) return
    jostleCapsules(setup.pile, force)
    const settleAt = drawing ? 1.1 : 0.82
    motion.current = { elapsed: 0, end: settleAt + 0.68, settleAt, pending: 0, secondJolt: drawing }
    invalidate()
  }, [draws, lifted, reduced, setup, play, invalidate])

  useFrame((_, delta) => {
    const now = motion.current
    if (now.elapsed >= now.end || !top.current || !bottom.current || !seams.current) return
    now.pending += Math.min(delta, 0.05)
    let impact = 0
    while (now.pending >= CAPSULE_STEP && now.elapsed < now.end) {
      now.pending -= CAPSULE_STEP
      now.elapsed += CAPSULE_STEP
      if (now.secondJolt && now.elapsed >= 0.245) {
        now.secondJolt = false
        jostleCapsules(setup.pile, 0.75)
      }
      const settling = MathUtils.smoothstep(now.elapsed, now.settleAt - 0.43, now.settleAt)
      impact = Math.max(impact, stepCapsules(setup.pile, MathUtils.lerp(0.977, 0.84, settling)))
      if (now.elapsed >= now.settleAt && setup.pile.balls.every(({ velocity }) => velocity.lengthSq() < 0.04 ** 2)) {
        now.end = now.elapsed
      }
    }

    setup.write(top.current, bottom.current, seams.current)
    if (impact > 0.134) play('tap', Math.min(0.83, impact * 1.65))
    if (now.elapsed < now.end) invalidate()
    else setup.pile.balls.forEach((ball) => ball.velocity.set(0, 0, 0))
  })

  return (
    <>
      <instancedMesh ref={top} args={[undefined, undefined, count]} receiveShadow>
        <sphereGeometry args={[CAPSULE_RADIUS, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color="#ffffff" roughness={0.2} ior={1.47} clearcoat={0.67} clearcoatRoughness={0.15} />
      </instancedMesh>
      <instancedMesh ref={bottom} args={[undefined, undefined, count]} receiveShadow>
        <sphereGeometry args={[CAPSULE_RADIUS, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color="#fff0db" roughness={0.33} ior={1.47} clearcoat={0.5} clearcoatRoughness={0.21} />
      </instancedMesh>
      <instancedMesh ref={seams} args={[undefined, undefined, count]} receiveShadow>
        <torusGeometry args={[CAPSULE_RADIUS * 0.997, 0.00038, 5, 28]} />
        <meshStandardMaterial color="#dac6ad" roughness={0.39} />
      </instancedMesh>
    </>
  )
}
