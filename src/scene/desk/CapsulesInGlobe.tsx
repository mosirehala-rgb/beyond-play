import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Color, DynamicDrawUsage, Euler, MathUtils, Object3D, Quaternion, Sphere, Vector2, Vector3, type InstancedMesh } from 'three'
import {
  CAPSULE_RADIUS, CAPSULE_STEP, GLOBE_CENTER_Y, GLOBE_HEIGHT_RADIUS, capsules, createCapsulePile, jostleCapsules, stepCapsules,
} from '../../gacha/capsuleMotion'
import { drawSeconds, gachaTiming, type GachaDraw, type PlayCapsuleSound } from '../../gacha/timeline'

const count = capsules.length
const sideAxis = new Vector3(1, 0, 0)
const bottomTurn = new Quaternion().setFromAxisAngle(sideAxis, Math.PI)
const seamTurn = new Quaternion().setFromAxisAngle(sideAxis, -Math.PI / 2)
const milkyPlastic = new Color('#fff6df')
const hemisphere = Array.from({ length: 14 }, (_, index) => {
  const angle = MathUtils.lerp(0.062, Math.PI / 2, index / 13)
  return new Vector2(CAPSULE_RADIUS * Math.cos(angle), CAPSULE_RADIUS * Math.sin(angle))
})
const snapCap = [
  new Vector2(CAPSULE_RADIUS - 0.0002, 0), new Vector2(CAPSULE_RADIUS + 0.00045, 0.00045),
  new Vector2(CAPSULE_RADIUS + 0.00045, 0.0011), new Vector2(CAPSULE_RADIUS, 0.00145), ...hemisphere,
]
const cup = [new Vector2(CAPSULE_RADIUS - 0.00015, 0), new Vector2(CAPSULE_RADIUS, 0.0005), ...hemisphere]

// Both the instanced pile and the rolling capsule use the same mould and finish.
export function CapsuleShell({ top, color }: { top?: boolean; color?: string }) {
  const tint = useMemo(() => {
    const tone = new Color(color ?? '#ffffff')
    return top && color ? tone.lerp(milkyPlastic, 0.38) : tone
  }, [top, color])
  return <>
    <latheGeometry args={[top ? snapCap : cup, color ? 48 : 32]} />
    <meshPhysicalMaterial color={tint} ior={1.49} roughness={top ? 0.2 : 0.32}
      clearcoat={top ? 0.78 : 0.44} clearcoatRoughness={top ? 0.115 : 0.2} />
  </>
}

export function CapsulesInGlobe({ lifted, draw, reduced, play }: {
  lifted: boolean; draw: GachaDraw | null; reduced: boolean; play: PlayCapsuleSound
}) {
  const top = useRef<InstancedMesh>(null)
  const bottom = useRef<InstancedMesh>(null)
  const seams = useRef<InstancedMesh>(null)
  const setup = useMemo(() => {
    const pile = createCapsulePile()
    pile.balls.forEach(({ rotation }, index) => {
      rotation.setFromEuler(new Euler(Math.sin(index * 1.12) * 0.79, index * 2.4, Math.cos(index * 0.6) * 1.21))
    })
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
  const previous = useRef({ lifted: false, draw: null as GachaDraw | null })
  const motion = useRef({ elapsed: 0, end: 0, settleAt: 0, pending: 0, secondJolt: false })
  const invalidate = useThree((state) => state.invalidate)

  useLayoutEffect(() => {
    if (!top.current || !bottom.current || !seams.current) return
    const tint = new Color()
    for (const mesh of [top.current, bottom.current, seams.current]) {
      mesh.instanceMatrix.setUsage(DynamicDrawUsage)
      mesh.boundingSphere = new Sphere(new Vector3(0, GLOBE_CENTER_Y, 0), GLOBE_HEIGHT_RADIUS)
      capsules.forEach(({ color }, index) => {
        tint.set(color)
        if (mesh === top.current) tint.lerp(milkyPlastic, 0.38)
        if (mesh === seams.current) tint.multiplyScalar(0.65)
        mesh.setColorAt(index, tint)
      })
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    }
    setup.write(top.current, bottom.current, seams.current)
  }, [setup])

  useEffect(() => {
    const drawing = draw !== null && draw !== previous.current.draw
    const lifting = lifted && !previous.current.lifted
    const cancelled = !draw && previous.current.draw !== null
    previous.current = { lifted, draw }
    if (reduced || cancelled) {
      motion.current.end = 0
      setup.pile.balls.forEach((ball) => ball.velocity.set(0, 0, 0))
    }
    if (!drawing && !lifting) return

    const force = drawing ? 1 : 0.59
    if (lifting && !drawing) {
      play('roll', 0.56)
      play('tap', force * 0.4)
    }
    if (reduced) return
    jostleCapsules(setup.pile, force)
    const settleAt = drawing ? gachaTiming.release - 0.24 : 0.82
    motion.current = { elapsed: 0, end: drawing ? gachaTiming.release : settleAt + 0.48, settleAt, pending: 0, secondJolt: drawing }
    invalidate()
  }, [draw, lifted, reduced, setup, play, invalidate])

  useFrame((_, delta) => {
    const now = motion.current
    if (now.elapsed >= now.end || !top.current || !bottom.current || !seams.current) return
    now.pending = draw ? Math.min(0.2, Math.min(drawSeconds(draw), now.end) - now.elapsed) : now.pending + Math.min(delta, 0.05)
    if (draw && drawSeconds(draw) >= gachaTiming.release) {
      now.end = now.elapsed
      setup.pile.balls.forEach((ball) => ball.velocity.set(0, 0, 0))
      return
    }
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
        <CapsuleShell top />
      </instancedMesh>
      <instancedMesh ref={bottom} args={[undefined, undefined, count]} receiveShadow>
        <CapsuleShell />
      </instancedMesh>
      <instancedMesh ref={seams} args={[undefined, undefined, count]} receiveShadow>
        <torusGeometry args={[CAPSULE_RADIUS * 0.999, 0.00046, 5, 32]} />
        <meshStandardMaterial color="#fff7ed" roughness={0.46} />
      </instancedMesh>
    </>
  )
}
