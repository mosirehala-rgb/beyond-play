import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { MathUtils, type Group, type Mesh, type MeshStandardMaterial } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { Hoverable, MediaRoute } from '../../route'
import type { GachaDraw, PlayCapsuleSound } from '../../gacha/timeline'
import { useReducedMotion } from '../../useReducedMotion'
import type { ShotMotion } from '../CameraRig'
import type { DeskMotion } from '../DeskPresentation'
import { useSceneFade } from '../useSceneFade'
import { Computer, GraphBoard } from './BackRow'
import { CapsuleMachine } from './CapsuleMachine'
import { Handheld, LabBench } from './FrontRow'
import { Journal } from './Journal'
import { HOVER_LIFT, NARROW_HANDHELD, PLACEMENT, U, isNarrowDesk, type Point3 } from './layout'
import { Block } from './Parts'
import { Projection } from './Projection'
import { Projector } from './Projector'
import { RoomLight, DeskLamp } from './RoomLight'
import { paintContact, paintTimber, paintWoodRelief, usePaintedTexture } from './textures'
import { WoodTop } from './WoodTop'

const legs: [number, number][] = [[-1.14, 0.43], [1.14, 0.43], [-1.14, -0.43], [1.14, -0.43]]

function Desk() {
  const timber = usePaintedTexture(paintTimber, 768, 384)
  const relief = usePaintedTexture(paintWoodRelief, 768, 320, false)
  const trim = { color: '#e5d5c1', map: timber, bumpMap: relief, bumpScale: 0.00042, roughness: 0.58 }
  const leg = useMemo(() => {
    const shape = new RoundedBoxGeometry(0.075, 0.713, 0.075, 3, 0.005)
    const vertices = shape.attributes.position
    const normals = shape.attributes.normal
    const taper = 0.32 / 0.713
    for (let vertex = 0; vertex < vertices.count; vertex += 1) {
      const scale = MathUtils.lerp(0.68, 1, (vertices.getY(vertex) + 0.3565) / 0.713)
      const x = vertices.getX(vertex)
      const z = vertices.getZ(vertex)
      const nx = normals.getX(vertex) / scale
      const nz = normals.getZ(vertex) / scale
      const ny = normals.getY(vertex) - taper * (x * nx + z * nz)
      const length = Math.hypot(nx, ny, nz)
      vertices.setX(vertex, x * scale)
      vertices.setZ(vertex, z * scale)
      normals.setXYZ(vertex, nx / length, ny / length, nz / length)
    }
    return shape
  }, [])
  useEffect(() => () => leg.dispose(), [leg])

  return (
    <group name="desk" scale={U}>
      <WoodTop />
      <group position={[-0.87, 0.561, 0.187]}>
        <Block size={[0.457, 0.299, 0.537]} radius={0.007} {...trim} />
        <Block size={[0.428, 0.284, 0.01]} position={[0, 0, 0.274]} color="#412719" />
        {[0.07, -0.07].map((y) => (
          <group key={y} position={[0, y, 0.282]}>
            <Block size={[0.421, 0.136, 0.014]} radius={0.004} segments={4} {...trim} />
            <Block size={[0.162, 0.018, 0.005]} position={[0, 0.031, 0.008]} radius={0.002} color="#4c2a14" />
            <Block size={[0.168, 0.006, 0.019]} position={[0, 0.038, 0.016]} color="#bd8a46" metalness={0.83} roughness={0.29} />
          </group>
        ))}
      </group>
      <Block size={[2.384, 0.012, 0.944]} position={[0, 0.717, 0]} radius={0.004} segments={3} {...trim} />
      <Block size={[2.28, 0.086, 0.025]} position={[0, 0.665, 0.45]} radius={0.0035} segments={3} {...trim} />
      <Block size={[2.217, 0.004, 0.006]} position={[0, 0.642, 0.462]} color="#92603e" map={timber} radius={0.0017} roughness={0.6} />
      <Block size={[2.28, 0.09, 0.02]} position={[0, 0.665, -0.45]} radius={0.003} segments={3} {...trim} />
      <Block size={[0.02, 0.09, 0.88]} position={[-1.14, 0.665, 0]} radius={0.003} segments={3} {...trim} />
      <Block size={[0.02, 0.09, 0.88]} position={[1.14, 0.665, 0]} radius={0.003} segments={3} {...trim} />
      {legs.map(([x, z]) => (
        <mesh key={`${x}-${z}`} geometry={leg} position={[x, 0.3565, z]} castShadow receiveShadow>
          <meshStandardMaterial {...trim} />
        </mesh>
      ))}
    </group>
  )
}

// 各媒介在桌面上的接触阴影：尺寸和偏移都用米书写。
const contacts: { name: keyof typeof PLACEMENT; size: [number, number]; offset?: [number, number] }[] = [
  // 一体机底座在落点后方 0.08m（底座范围 z -0.17 ~ 0.01）
  { name: 'learning', size: [0.32, 0.28], offset: [0, -0.08] },
  { name: 'library', size: [0.43, 0.33], offset: [0.013, -0.008] },
  { name: 'graph', size: [0.56, 0.16] },
  { name: 'gacha', size: [0.36, 0.34], offset: [0.009, -0.009] },
  { name: 'cases', size: [0.26, 0.16] },
  { name: 'lab', size: [0.7, 0.48] },
  { name: 'journal', size: [0.26, 0.32] },
]

function paintFootprint(ctx: CanvasRenderingContext2D, width: number, height: number) {
  // 一层宽而淡的遮蔽，加一层靠近底边的窄阴影。
  for (const [blur, inset, alpha] of [[12, 16, 0.51], [2.6, 16, 0.57]]) {
    ctx.filter = 'blur(' + blur + 'px)'
    ctx.fillStyle = 'rgba(28, 15, 7, ' + alpha + ')'
    ctx.beginPath()
    ctx.roundRect(inset, inset, width - 2 * inset, height - 2 * inset, 10)
    ctx.fill()
  }
}

function ContactShadows({ positions, focus }: { positions: typeof PLACEMENT; focus: Hoverable | null }) {
  const texture = usePaintedTexture(paintContact, 128, 128)
  const footprint = usePaintedTexture(paintFootprint, 128, 128)

  return (
    <group>
      {contacts.filter(({ name }) => !focus || focus === name).map(({ name, size, offset }) => {
        const [x, y, z] = positions[name]
        return (
          <mesh key={name} position={[x + (offset?.[0] ?? 0) * U, y + 0.0011, z + (offset?.[1] ?? 0) * U]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[size[0] * U, size[1] * U]} />
            <meshBasicMaterial map={name === 'gacha' ? texture : footprint} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-1} />
          </mesh>
        )
      })}
    </group>
  )
}

// 开场宽景的浅色地面向边缘淡出，接住桌子的影子。
function paintPool(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const center = width / 2
  const pool = ctx.createRadialGradient(center, center, center * 0.1, center, center, center)
  pool.addColorStop(0, 'rgba(255, 255, 255, 1)')
  pool.addColorStop(0.42, 'rgba(255, 255, 255, 0.6)')
  pool.addColorStop(0.72, 'rgba(255, 255, 255, 0.2)')
  pool.addColorStop(1, 'rgba(255, 255, 255, 0)')
  ctx.fillStyle = pool
  ctx.fillRect(0, 0, width, height)
}

function Floor({ opacity }: { opacity: number }) {
  const pool = usePaintedTexture(paintPool, 512, 512)
  const mesh = useRef<Mesh>(null)
  const material = useRef<MeshStandardMaterial>(null)
  const invalidate = useThree((state) => state.invalidate)
  const fade = useRef(opacity)

  useEffect(() => { invalidate() }, [opacity, invalidate])

  useFrame((_, dt) => {
    const goal = opacity
    const next = MathUtils.damp(fade.current, goal, 4.5, Math.min(dt, 0.06))
    fade.current = Math.abs(next - goal) < 0.004 ? goal : next
    if (material.current) material.current.opacity = fade.current
    if (mesh.current) mesh.current.visible = fade.current > 0
    if (fade.current !== goal) invalidate()
  })

  return (
    <mesh ref={mesh} name="floor" rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]} receiveShadow>
      <circleGeometry args={[13, 72]} />
      <meshStandardMaterial ref={material} map={pool} color="#f1eadc" roughness={0.97} transparent opacity={opacity} depthWrite={false} />
    </mesh>
  )
}

type InteractionProps = {
  interactive: boolean
  hovered: Hoverable | null
  onHover: (item: Hoverable, active: boolean) => void
}

function Device({ name, position, visible, startedVisible, interactive, hovered, onHover, onActivate, reduced, children }: InteractionProps & {
  name: Hoverable; position: Point3; visible: () => boolean; startedVisible: boolean; onActivate: () => void; reduced: boolean; children: ReactNode
}) {
  const group = useRef<Group>(null)
  const { gl, invalidate } = useThree()
  const target = position[1] + (interactive && hovered === name ? HOVER_LIFT : 0)
  useSceneFade(group, startedVisible, visible, reduced)

  useEffect(() => { invalidate() }, [target, reduced, invalidate])

  useFrame((_, dt) => {
    const current = group.current
    if (!current || current.position.y === target) return
    const next = MathUtils.damp(current.position.y, target, 21, Math.min(dt, 0.05))
    current.position.y = reduced || Math.abs(next - target) < 0.0002 ? target : next
    gl.shadowMap.needsUpdate = true
    if (current.position.y !== target) invalidate()
  }, -0.5)

  return (
    <group
      ref={group} name={name} position={position}
      onPointerMove={interactive ? (event) => {
        event.stopPropagation()
        if (event.pointerType === 'mouse' || event.pointerType === 'pen') onHover(name, true)
      } : undefined}
      onPointerOut={interactive ? (event) => {
        if (!event.intersections.some((hit) => hit.eventObject === event.eventObject)) onHover(name, false)
      } : undefined}
      onClick={interactive ? (event) => {
        event.stopPropagation()
        onHover(name, false)
        onActivate()
      } : undefined}
    >
      {children}
    </group>
  )
}

const narrowPlacement = { ...PLACEMENT, cases: NARROW_HANDHELD }

// 直接打开内页时跳过镜头外的模型和贴图。首次显示后保留实例，方便复用和淡出。
function WhenVisited({ show, children }: { show: boolean; children: ReactNode }) {
  const [visited, setVisited] = useState(show)
  useEffect(() => { if (show) setVisited(true) }, [show])
  return show || visited ? children : null
}

export function DeskScene({ wide, focus, interactive, hovered, onHover, capsuleDraw, playCapsule, onOpenGacha, onOpen, stage, motion }: {
  wide: boolean; focus: Hoverable | null; capsuleDraw: GachaDraw | null; playCapsule: PlayCapsuleSound
  onOpenGacha: () => void; onOpen: (route: MediaRoute) => void
  stage: RefObject<ShotMotion>; motion: RefObject<DeskMotion>
} & InteractionProps) {
  const { gl: renderer, size, invalidate } = useThree()
  const reduced = useReducedMotion()
  const positions = isNarrowDesk(size.width, size.height) ? narrowPlacement : PLACEMENT
  const tabletop = useRef<Group>(null)
  const desk = useRef<Group>(null)
  const holdRoom = (until: number) => stage.current.from === 'landing' && stage.current.progress < until
  const showTable = !focus || focus === 'lab' || focus === 'gacha'
  useSceneFade(tabletop, showTable, () => showTable || holdRoom(0.35), reduced)

  useEffect(() => {
    // Refresh on layout and lift changes. Camera movement can reuse the last shadow map.
    renderer.shadowMap.autoUpdate = false
    renderer.shadowMap.needsUpdate = true
    invalidate()
  }, [renderer, wide, positions, focus, invalidate])

  // Reframe only the bare desk during the existing camera transition.
  // Device anchors, contact shadows and the overview keep their world positions.
  useFrame(({ gl }) => {
    if (!desk.current) return
    const { from, progress } = stage.current
    const amount = focus === 'gacha' ? progress : from === 'gacha' ? 1 - progress : 0
    const x = PLACEMENT.gacha[0] * MathUtils.smoothstep(amount, 0.54, 0.98)
    if (desk.current.position.x === x) return
    desk.current.position.x = x
    gl.shadowMap.needsUpdate = true
  }, -0.5)

  const devices = {
    gacha: <CapsuleMachine draw={capsuleDraw} playCapsule={playCapsule} focused={focus === 'gacha'}
      lifted={interactive && hovered === 'gacha'} reduced={reduced} />,
    library: <Projector />,
    learning: <Computer focused={focus === 'learning'} />,
    graph: <GraphBoard focused={focus === 'graph'} />,
    cases: <Handheld focused={focus === 'cases'} />,
    lab: <LabBench focused={focus === 'lab'} motion={motion} />,
    journal: <Journal focused={focus === 'journal'} motion={motion} />,
  } satisfies Record<Hoverable, ReactNode>

  return (
    <>
      <RoomLight wide={wide} stage={stage} />
      <DeskLamp stage={stage} focused={!!focus} reduced={reduced} />
      <Floor opacity={wide ? 0.49 : !focus ? 0.22 : 0} />
      <WhenVisited show={showTable}>
        <group ref={tabletop}>
          <group ref={desk}><Desk /></group>
          <ContactShadows positions={positions} focus={showTable ? focus : null} />
        </group>
      </WhenVisited>
      <Projection wide={wide} focus={focus} stage={stage} />
      <group name="desk-devices">
        {(Object.keys(devices) as Hoverable[]).map((name) => (
          <Device key={name} name={name} position={positions[name]}
            startedVisible={!focus || (focus === name && name !== 'library')}
            visible={() => !focus || (focus === name && name !== 'library') || holdRoom(name === 'library' && focus === 'library' ? 0.72 : 0.32)}
            interactive={interactive} hovered={hovered}
            onHover={onHover} reduced={reduced} onActivate={name === 'gacha' ? onOpenGacha : () => onOpen(name)}>
            <WhenVisited show={!focus || (focus === name && name !== 'library')}>{devices[name]}</WhenVisited>
          </Device>
        ))}
      </group>
    </>
  )
}
