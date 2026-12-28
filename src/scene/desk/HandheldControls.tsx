import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { BufferGeometry, Float32BufferAttribute, MathUtils, Mesh, Vector3, type Group, type Object3D } from 'three'
import { soundEffectsEnabled } from '../../soundEffects'
import { useReducedMotion } from '../../useReducedMotion'

const controls = [
  ['shoulder-left', -103.9, 50.1, 196], ['minus', -95.5, 41.8, 523], ['stick-left', -102.5, 20.5, 150],
  ['up', -102.5, -1.4, 440], ['down', -102.5, -17.6, 392], ['left', -110.6, -9.5, 349],
  ['right', -94.4, -9.5, 466], ['capture', -96.5, -34, 622],
  ['shoulder-right', 103.9, 50.1, 208], ['plus', 95.5, 41.8, 554], ['y', 94.4, 23, 587],
  ['x', 102.5, 31.1, 659], ['a', 110.6, 23, 698], ['b', 102.5, 14.9, 523],
  ['stick-right', 102.5, -17.5, 165], ['home', 96.5, -34, 330],
] as const

let context: AudioContext | undefined

function clickSound(tone: number, release: boolean) {
  if (!soundEffectsEnabled() || !window.AudioContext) return
  context ??= new AudioContext()
  if (context.state === 'suspended') void context.resume().catch(() => {})
  const start = context.currentTime
  const length = release ? 0.06 : 0.11
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.type = 'triangle'
  oscillator.frequency.setValueAtTime(tone * (release ? 1.42 : 1), start)
  oscillator.frequency.exponentialRampToValueAtTime(tone * (release ? 1.05 : 0.68), start + length)
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(release ? 0.08 : 0.17, start + 0.006)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
  oscillator.connect(gain).connect(context.destination)
  oscillator.start(start)
  oscillator.stop(start + length)
}

// The GLB batches the controls by material. Split only those meshes, retaining the original triangles and normals.
function splitControls(model: Object3D) {
  const parts = controls.map(([id, x, y, tone]) => ({
    id, x: x / 1000, y: y / 1000, tone, stick: id.startsWith('stick'), shoulder: id.startsWith('shoulder'),
    layers: [] as { geometry: BufferGeometry; material: Mesh['material'] }[],
    group: null as Group | null, pressed: false, pressUntil: 0, tilt: new Vector3(),
  }))
  const originals: Mesh[] = []
  model.traverse(node => {
    // GLTFLoader sanitizes object names, keeping the exported name in userData.
    if (!(node instanceof Mesh)) return
    const name = node.userData.name ?? node.name.replaceAll('_', ' ')
    if (!['Molded buttons', 'Thumbstick rubber', 'Button legends'].includes(name)) return
    const { index, attributes: { position, normal } } = node.geometry
    if (!index || !normal) return
    originals.push(node)
    const batches = parts.map(() => ({ positions: [] as number[], normals: [] as number[] }))
    for (let i = 0; i < index.count; i += 3) {
      const vertices = [index.getX(i), index.getX(i + 1), index.getX(i + 2)]
      const x = vertices.reduce((sum, vertex) => sum + position.getX(vertex), 0) / 3
      const y = vertices.reduce((sum, vertex) => sum + position.getY(vertex), 0) / 3
      let nearest = 0
      let distance = Infinity
      parts.forEach((part, j) => {
        // The wide shoulder overlaps the +/- button in projection.
        if (part.shoulder !== (y > 0.047)) return
        const gap = Math.hypot(x - part.x, y - part.y)
        if (gap < distance) {
          nearest = j
          distance = gap
        }
      })
      const part = parts[nearest]
      const batch = batches[nearest]
      for (const vertex of vertices) {
        batch.positions.push(position.getX(vertex) - part.x, position.getY(vertex) - part.y, position.getZ(vertex))
        batch.normals.push(normal.getX(vertex), normal.getY(vertex), normal.getZ(vertex))
      }
    }
    batches.forEach(({ positions, normals }, i) => {
      if (!positions.length) return
      const geometry = new BufferGeometry()
      geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
      geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3))
      parts[i].layers.push({ geometry, material: node.material })
    })
  })
  return { parts, originals }
}

export function HandheldControls({ model, enabled }: { model: Object3D; enabled: boolean }) {
  const { gl, camera, invalidate } = useThree()
  const reduced = useReducedMotion()
  const { parts, originals } = useMemo(() => splitControls(model), [model])
  const active = useRef<{ part: typeof parts[number]; x: number; y: number; radius: number; pointer: number } | null>(null)

  useEffect(() => {
    originals.forEach(mesh => { mesh.visible = false })
    invalidate()
    return () => {
      originals.forEach(mesh => { mesh.visible = true })
      parts.forEach(part => part.layers.forEach(layer => layer.geometry.dispose()))
    }
  }, [parts, originals, invalidate])

  useEffect(() => {
    if (!enabled) return
    function release(event?: PointerEvent) {
      const held = active.current
      if (!held || (event && held.pointer !== event.pointerId)) return
      held.part.pressed = false
      held.part.tilt.set(0, 0, 0)
      active.current = null
      if (!event || reduced) held.part.pressUntil = 0
      if (event) clickSound(held.part.tone, true)
      invalidate()
    }
    function move(event: PointerEvent) {
      const held = active.current
      if (!held?.part.stick || held.pointer !== event.pointerId) return
      held.part.tilt.set(event.clientY - held.y, event.clientX - held.x, 0)
        .divideScalar(held.radius).clampLength(0, 1).multiplyScalar(0.42)
      invalidate()
    }
    const clear = () => release()
    window.addEventListener('pointerup', release)
    window.addEventListener('pointercancel', release)
    window.addEventListener('pointermove', move)
    window.addEventListener('blur', clear)
    return () => {
      window.removeEventListener('pointerup', release)
      window.removeEventListener('pointercancel', release)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('blur', clear)
      delete gl.domElement.dataset.handheldCursor
      clear()
    }
  }, [enabled, gl, invalidate, reduced])

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.05)
    const now = performance.now()
    const approach = (current: number, target: number) =>
      reduced || Math.abs(current - target) < 0.00004 ? target : MathUtils.damp(current, target, 30, step)
    for (const part of parts) {
      const group = part.group
      if (!group) continue
      // Front-on, depth alone barely changes the silhouette. Compress the cap
      // against the stationary socket, even for a click shorter than one frame.
      const waiting = !part.pressed && now < part.pressUntil
      if (waiting) invalidate()
      const down = part.pressed || waiting
      const travel = part.id === 'plus' || part.id === 'minus' ? 0.001 : 0.0015
      const depth = down ? travel : 0
      const width = approach(group.scale.x, down ? (part.stick ? .89 : .84) : 1)
      const y = approach(group.position.y, part.shoulder ? -depth : 0)
      const z = approach(group.position.z, part.shoulder ? 0 : -depth)
      const tiltX = approach(group.rotation.x, part.tilt.x)
      const tiltY = approach(group.rotation.y, part.tilt.y)
      if (width === group.scale.x && y === group.position.y && z === group.position.z && tiltX === group.rotation.x && tiltY === group.rotation.y) continue
      group.scale.set(width, width, 1)
      group.position.set(0, y, z)
      group.rotation.set(tiltX, tiltY, 0)
      gl.shadowMap.needsUpdate = true
      invalidate()
    }
  })

  function press(event: ThreeEvent<PointerEvent>, part: typeof parts[number]) {
    if (!enabled || active.current || !part.group) return
    event.stopPropagation()
    const rect = gl.domElement.getBoundingClientRect()
    const center = part.group.localToWorld(new Vector3(0, 0, 0.016)).project(camera)
    const edge = part.group.localToWorld(new Vector3(0.009, 0, 0.016)).project(camera)
    active.current = {
      part, pointer: event.pointerId, x: event.clientX, y: event.clientY,
      radius: Math.max(16, Math.abs(edge.x - center.x) * rect.width / 2),
    }
    part.pressed = true
    part.pressUntil = reduced ? 0 : performance.now() + 125
    clickSound(part.tone, false)
    invalidate()
  }

  // Raycast the fixed sockets from build-desk-models, not the moving caps.
  // A plane floating in front of the grips projects beyond the viewport at the sides.
  return <>{parts.map(part => <group key={part.id} position={[part.x, part.y, 0]}>
    <group ref={group => { part.group = group }}>
      {part.layers.map((layer, index) => <mesh key={index} {...layer} castShadow receiveShadow />)}
    </group>
    {enabled && <mesh visible={false} position={[0, 0, part.shoulder ? 0.002 : 0.0088]} onPointerDown={event => press(event, part)}
      onPointerOver={() => { gl.domElement.dataset.handheldCursor = part.stick ? 'grab' : 'link' }}
      onPointerOut={() => { delete gl.domElement.dataset.handheldCursor }}>
      {part.stick ? <circleGeometry args={[0.0094, 32]} />
        : <planeGeometry args={part.shoulder ? [0.022, 0.006] : [0.008, 0.008]} />}
    </mesh>}
  </group>)}</>
}
