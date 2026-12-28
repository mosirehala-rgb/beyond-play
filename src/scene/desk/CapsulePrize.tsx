import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { DoubleSide, Euler, MathUtils, Matrix4, PerspectiveCamera, Quaternion, Vector3, type Group, type InstancedMesh } from 'three'
import { CAPSULE_RADIUS } from '../../gacha/capsuleMotion'
import { drawSeconds, gachaTiming, type GachaDraw, type PlayCapsuleSound } from '../../gacha/timeline'
import { createShellTable, readShell, releasePair, tossHalf, type Shell, type ShellTable } from '../../gacha/shellPile'
import { CapsuleShell, shellTint } from './CapsulesInGlobe'
import { exitAngle, prizeCenter } from '../../gacha/prizeMotion'
import { paintContact, usePaintedTexture } from './textures'
import { U } from './layout'

const rollAxis = new Vector3(1, 0, 0)
const tilt = new Quaternion().setFromEuler(new Euler(-0.14, 0.19, -0.26))
const centerHeight = new Vector3(0, 0.269, 0)

// The table remains mounted across replays so moving shells can transfer
// momentum to earlier ones, even while the knowledge slip is open.
export function CapsulePrize({ draw, reduced, play }: {
  draw: GachaDraw | null; reduced: boolean; play: PlayCapsuleSound
}) {
  const [rounds, setRounds] = useState<Shell[][]>([])
  const table = useRef<ShellTable | null>(null)
  const painted = useRef(-1)
  const tops = useRef<InstancedMesh>(null)
  const cups = useRef<InstancedMesh>(null)
  const shadows = useRef<InstancedMesh>(null)
  const contactMap = usePaintedTexture(paintContact, 64, 64)
  const { gl, invalidate } = useThree()
  const matrix = useMemo(() => new Matrix4(), [])
  const shadowScale = useMemo(() => new Vector3(), [])
  const capacity = 2 ** Math.ceil(Math.log2(Math.max(4, rounds.length)))
  const minimal = reduced || !!draw?.reduced

  useEffect(() => {
    let cancelled = false
    void createShellTable().then(instance => {
      if (cancelled) { instance.dispose(); return }
      table.current = instance
      invalidate()
    })
    return () => {
      cancelled = true
      table.current?.dispose()
      table.current = null
    }
  }, [invalidate])

  useLayoutEffect(() => {
    if (!draw) return
    const pair = releasePair(draw.color, draw.started / 1000)
    setRounds(previous => previous.at(-1)?.[0].at === pair[0].at ? previous : [...previous, pair])
  }, [draw])

  useLayoutEffect(() => {
    painted.current = -1
    if (shadows.current) shadows.current.count = 0
    for (const mesh of [tops.current, cups.current]) {
      if (!mesh) continue
      const top = mesh === tops.current
      rounds.forEach(([piece], i) => mesh.setColorAt(i, shellTint(piece.color, top)))
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
      mesh.count = 0
    }
    invalidate()
  }, [rounds, invalidate])

  useFrame(() => {
    const sim = table.current
    if (!sim || !rounds.length || !tops.current || !cups.current || !shadows.current) return
    const waiting = minimal && draw && drawSeconds(draw) < gachaTiming.reducedReveal
    const moving = waiting || sim.advance(rounds, performance.now() / 1000, minimal, play)
    if (moving) invalidate()
    if (painted.current === sim.revision) return
    painted.current = sim.revision
    let contactCount = 0
    for (const mesh of [tops.current, cups.current]) {
      const index = mesh === tops.current ? 1 : 0
      let count = 0
      for (const pair of rounds) {
        const shell = pair[index]
        if (!shell.body) break
        readShell(shell)
        mesh.setMatrixAt(count++, matrix.compose(shell.position, shell.rotation, unit))
        const { x, y, z } = shell.position
        const size = 0.085 * (1 - MathUtils.smoothstep(y, CAPSULE_RADIUS, 0.072))
        if (size > 0) {
          matrix.makeRotationX(-Math.PI / 2).scale(shadowScale.setScalar(size)).setPosition(x, 0.00055, z)
          shadows.current.setMatrixAt(contactCount++, matrix)
        }
      }
      mesh.count = count
      mesh.instanceMatrix.needsUpdate = true
    }
    shadows.current.count = contactCount
    shadows.current.instanceMatrix.needsUpdate = true
    if (cups.current.count) gl.shadowMap.needsUpdate = true
  }, -1)

  const pair = rounds.at(-1)
  return <>
    <instancedMesh name="saved-caps" ref={tops} args={[undefined, undefined, capacity]} castShadow receiveShadow frustumCulled={false}>
      <CapsuleShell top hollow />
    </instancedMesh>
    <instancedMesh name="saved-cups" ref={cups} args={[undefined, undefined, capacity]} castShadow receiveShadow frustumCulled={false}>
      <CapsuleShell hollow />
    </instancedMesh>
    <instancedMesh ref={shadows} args={[undefined, undefined, capacity * 2]} frustumCulled={false}>
      <planeGeometry />
      <meshBasicMaterial map={contactMap} transparent opacity={0.73} depthWrite={false} polygonOffset polygonOffsetFactor={-1} />
    </instancedMesh>
    {draw && pair && <ActivePrize draw={draw} reduced={minimal} pair={pair} />}
  </>
}

const unit = new Vector3(1, 1, 1)

function ActivePrize({ draw, reduced, pair }: { draw: GachaDraw; reduced: boolean; pair: Shell[] }) {
  const root = useRef<Group>(null)
  const upper = useRef<Group>(null)
  const lower = useRef<Group>(null)
  const paper = useRef<Group>(null)
  const invalidate = useThree((state) => state.invalidate)
  const axes = useMemo(() => ({ liftTarget: new Vector3(), direction: new Vector3(), machine: new Vector3(),
    inverse: new Quaternion(), spin: new Quaternion(), viewRotation: new Quaternion(), roll: new Quaternion() }), [])
  useEffect(() => { invalidate() }, [draw, invalidate])

  useFrame(({ camera, gl }) => {
    const capsule = root.current
    if (!capsule || !upper.current || !lower.current || !paper.current || !capsule.parent) return
    const elapsed = drawSeconds(draw)
    const playing = !reduced && elapsed < gachaTiming.reveal
    capsule.visible = playing && elapsed >= gachaTiming.release
    if (playing) invalidate()
    if (!capsule.visible) return
    gl.shadowMap.needsUpdate = true
    const opening = MathUtils.smoothstep(elapsed, gachaTiming.open, gachaTiming.reveal - 0.06)
    const lift = MathUtils.smoothstep(elapsed, gachaTiming.lift, gachaTiming.closeUp)
    const impact = elapsed < gachaTiming.landing ? 0 : 1 - MathUtils.smoothstep(elapsed, gachaTiming.landing, gachaTiming.landing + 0.08)
    capsule.scale.set(1 + 0.06 * impact, 1 - 0.12 * impact, 1 + 0.06 * impact)
    if (lift > 0) {
      const lens = camera as PerspectiveCamera
      const parent = capsule.parent
      parent.updateWorldMatrix(true, false)
      parent.localToWorld(axes.machine.copy(centerHeight))
      const depth = Math.max(0.48, camera.position.distanceTo(axes.machine) - 0.52)
      axes.liftTarget.copy(camera.position).addScaledVector(camera.getWorldDirection(axes.direction), depth)
      parent.worldToLocal(axes.liftTarget)
      capsule.quaternion.copy(axes.roll.setFromAxisAngle(rollAxis, exitAngle + lift * Math.PI * 2))
        .slerp(axes.viewRotation.copy(camera.quaternion).multiply(tilt), lift)
      const viewHeight = 2 * Math.tan(MathUtils.degToRad(lens.fov * 0.5)) * depth / U
      const diameter = viewHeight * Math.min(0.23, lens.aspect * 0.38)
      capsule.scale.setScalar(MathUtils.lerp(1, diameter / (2 * CAPSULE_RADIUS), lift))
    }
    prizeCenter(capsule.position, elapsed, axes.liftTarget)
    if (lift === 0) {
      capsule.quaternion.setFromAxisAngle(rollAxis, (capsule.position.z - 0.113) / CAPSULE_RADIUS)
    }

    axes.inverse.copy(capsule.quaternion).invert()
    tossHalf(upper.current, capsule, pair[1], draw.started / 1000 + elapsed, axes.inverse, axes.spin)
    tossHalf(lower.current, capsule, pair[0], draw.started / 1000 + elapsed, axes.inverse, axes.spin)
    paper.current.visible = opening > 0.12
    paper.current.scale.setScalar(MathUtils.lerp(0.46, 1.65, opening))
    paper.current.rotation.z = 0.27 * (1 - opening)
  })

  return <group ref={root} name="gacha-prize" visible={false}>
    <group ref={upper}>
      <mesh castShadow receiveShadow><CapsuleShell top color={draw.color} /></mesh>
    </group>
    <group ref={lower} rotation-x={Math.PI}>
      <mesh castShadow receiveShadow><CapsuleShell color={draw.color} /></mesh>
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
