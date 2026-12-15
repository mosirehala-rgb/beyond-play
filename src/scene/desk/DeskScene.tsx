import { Environment, Lightformer } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react'
import { MathUtils, type DirectionalLight, type Group, type HemisphereLight, type Mesh, type MeshStandardMaterial } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { Hoverable, MediaRoute } from '../../route'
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
import { paintTimber, paintWalnut, paintWoodRelief, usePaintedTexture } from './textures'

// 桌子：2.4m × 0.96m，桌面高 0.75m，四条收分桌腿，桌下留空。
const legs: [number, number][] = [[-1.14, 0.43], [1.14, 0.43], [-1.14, -0.43], [1.14, -0.43]]

function Desk() {
  const wood = usePaintedTexture(paintWalnut, 1536, 614)
  const timber = usePaintedTexture(paintTimber, 768, 384)
  const relief = usePaintedTexture(paintWoodRelief, 768, 320, false)
  const finish = { ior: 1.47, clearcoat: 0.32, clearcoatRoughness: 0.37 }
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
      <Block size={[2.4, 0.034, 0.96]} position={[0, 0.733, 0]} color="#fff8ee" map={wood} bumpMap={relief} bumpScale={0.00065} radius={0.008} segments={4} roughness={0.49} physical={finish} />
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
  { name: 'lab', size: [0.6, 0.43] },
  { name: 'journal', size: [0.26, 0.32] },
]

function paintContact(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const center = width / 2
  const ink = ctx.createRadialGradient(center, center, center * 0.16, center, center, center)
  ink.addColorStop(0, 'rgba(45, 30, 20, 0.46)')
  ink.addColorStop(0.62, 'rgba(45, 30, 20, 0.2)')
  ink.addColorStop(1, 'rgba(45, 30, 20, 0)')
  ctx.fillStyle = ink
  ctx.fillRect(0, 0, width, height)
}

function ContactShadows({ positions, focus }: { positions: typeof PLACEMENT; focus: Hoverable | null }) {
  const texture = usePaintedTexture(paintContact, 128, 128)

  return (
    <group>
      {contacts.filter(({ name }) => !focus || focus === name).map(({ name, size, offset }) => {
        const [x, y, z] = positions[name]
        return (
          <mesh key={name} position={[x + (offset?.[0] ?? 0) * U, y + 0.0011, z + (offset?.[1] ?? 0) * U]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[size[0] * U, size[1] * U]} />
            <meshBasicMaterial map={texture} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-1} />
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

// 影棚环境：几块柔光板给金属和塑料提供反射，暗场时压到几乎为零。
function Studio({ wide, stage }: { wide: boolean; stage: RefObject<ShotMotion> }) {
  const scene = useThree((state) => state.scene)
  const invalidate = useThree((state) => state.invalidate)
  const level = useRef(wide ? 0.17 : 0.65)

  useEffect(() => { invalidate() }, [wide, invalidate])

  useFrame((_, dt) => {
    const goal = wide ? 0.17 : 0.65
    const next = MathUtils.damp(level.current, goal, 4.5, Math.min(dt, 0.06))
    level.current = Math.abs(next - goal) < 0.002 ? goal : next
    scene.environmentIntensity = level.current * (1 - stage.current.projection * 0.66)
    if (level.current !== goal) invalidate()
  })

  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={['#3b3632']} />
      <Lightformer form="rect" intensity={2.7} color="#fff2e2" position={[0, 5, 1.5]} rotation={[Math.PI / 2, 0, 0]} scale={[6.5, 3.6, 1]} />
      <Lightformer form="rect" intensity={3.2} color="#fff6e8" position={[-4.8, 3.6, 3.8]} target={[-0.7, 1.8, -0.35]} scale={[2.2, 3.1, 1]} />
      <Lightformer form="rect" intensity={2.45} color="#fff5ea" position={[4.8, 3.15, -2.3]} target={[-0.6, 1.75, -0.4]} scale={[1.05, 4.1, 1]} />
      <Lightformer form="rect" intensity={0.56} color="#eef5ff" position={[0, 1, 7]} rotation={[0, Math.PI, 0]} scale={[6, 2, 1]} />
    </Environment>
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

export function DeskScene({ wide, focus, interactive, hovered, onHover, dispense, onDispense, onOpen, stage, motion }: {
  wide: boolean; focus: Hoverable | null; dispense: number; onDispense: () => void; onOpen: (route: MediaRoute) => void
  stage: RefObject<ShotMotion>; motion: RefObject<DeskMotion>
} & InteractionProps) {
  const { gl: renderer, size, invalidate } = useThree()
  const reduced = useReducedMotion()
  const positions = isNarrowDesk(size.width, size.height) ? narrowPlacement : PLACEMENT
  const tabletop = useRef<Group>(null)
  const fill = useRef<HemisphereLight>(null)
  const key = useRef<DirectionalLight>(null)
  const rim = useRef<DirectionalLight>(null)
  const holdRoom = (until: number) => stage.current.from === 'landing' && stage.current.progress < until
  const showTable = !focus || focus === 'lab' || focus === 'gacha'
  useSceneFade(tabletop, showTable, () => showTable || holdRoom(0.35), reduced)

  useFrame(() => {
    const shade = stage.current.projection
    if (fill.current) fill.current.intensity = (wide ? 0.32 : 0.53) * (1 - shade * 0.77)
    if (key.current) key.current.intensity = (wide ? 1.56 : 1.78) * (1 - shade * 0.91)
    if (rim.current) rim.current.intensity = (wide ? 0.26 : 0.58) * (1 - shade * 0.84)
  }, -0.6)

  useEffect(() => {
    // Refresh on layout and lift changes. Camera movement can reuse the last shadow map.
    renderer.shadowMap.autoUpdate = false
    renderer.shadowMap.needsUpdate = true
    invalidate()
  }, [renderer, wide, positions, focus, invalidate])

  const devices = {
    gacha: <CapsuleMachine dispense={dispense} focused={focus === 'gacha'} lifted={interactive && hovered === 'gacha'} reduced={reduced} />,
    library: <Projector />,
    learning: <Computer focused={focus === 'learning'} />,
    graph: <GraphBoard focused={focus === 'graph'} />,
    cases: <Handheld focused={focus === 'cases'} />,
    lab: <LabBench focused={focus === 'lab'} motion={motion} />,
    journal: <Journal focused={focus === 'journal'} motion={motion} />,
  } satisfies Record<Hoverable, ReactNode>

  return (
    <>
      <Studio wide={wide} stage={stage} />
      <hemisphereLight ref={fill} args={['#fff7ee', '#caa280']} intensity={wide ? 0.32 : 0.53} />
      <directionalLight ref={key}
        color="#fff0dd" position={[-4.5, 5.6, 3.7]} intensity={wide ? 1.56 : 1.78}
        castShadow shadow-mapSize={[2048, 2048]} shadow-radius={4.8}
        shadow-camera-near={0.25} shadow-camera-far={14}
        shadow-camera-left={-3.4} shadow-camera-right={3.4} shadow-camera-top={3.5} shadow-camera-bottom={-3.5}
        shadow-bias={-0.0001} shadow-normalBias={0.0035}
      />
      <directionalLight ref={rim} color="#eef3ff" position={[4, 3.2, -3]} intensity={wide ? 0.26 : 0.58} />
      <Floor opacity={wide ? 0.49 : !focus ? 0.22 : 0} />
      <group ref={tabletop}>
        <Desk />
        <ContactShadows positions={positions} focus={showTable ? focus : null} />
      </group>
      <Projection wide={wide} focus={focus} stage={stage} />
      <group name="desk-devices">
        {(Object.keys(devices) as Hoverable[]).map((name) => (
          <Device key={name} name={name} position={positions[name]}
            startedVisible={!focus || (focus === name && name !== 'library')}
            visible={() => !focus || (focus === name && name !== 'library') || holdRoom(name === 'library' && focus === 'library' ? 0.72 : 0.32)}
            interactive={interactive} hovered={hovered}
            onHover={onHover} reduced={reduced} onActivate={name === 'gacha' ? onDispense : () => onOpen(name)}>
            {devices[name]}
          </Device>
        ))}
      </group>
    </>
  )
}
