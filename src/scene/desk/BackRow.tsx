import { useEffect, useMemo } from 'react'
import { PlaneGeometry, QuadraticBezierCurve3, SphereGeometry, Vector3, type Texture } from 'three'
import { CONTENT_SURFACES, U, type Point3 } from './layout'
import { ModelSlot, MonitorModel } from './Models'
import { Block, Cyl, FaceFrame, RepeatedParts, TurnedPart } from './Parts'
import { paintCork, paintFineRelief, paintMonitor, paintTimber, paintWoodRelief, usePaintedTexture } from './textures'

function Mouse() {
  const shell = useMemo(() => {
    const shape = new SphereGeometry(1, 48, 22, 0, 2 * Math.PI, 0, Math.PI / 2)
    const points = shape.attributes.position
    for (let i = 0; i < points.count; i++) {
      const z = points.getZ(i)
      const y = points.getY(i)
      const waist = 0.91 + z * 0.04 + 0.08 * Math.cos(z * Math.PI * 2.1 + 2.4)
      points.setXYZ(i, 0.033 * points.getX(i) * waist, 0.032 * y ** 0.78 * (1 + z * 0.34), 0.054 * z)
    }
    shape.computeVertexNormals()
    return shape
  }, [])
  useEffect(() => () => shell.dispose(), [shell])
  return <group position={[0.25, 0, 0.2]} rotation={[0, -0.12, 0]}>
    <mesh geometry={shell} position={[0, 0.006, 0]} scale={[0.98, -0.18, 0.98]} castShadow receiveShadow>
      <meshStandardMaterial color="#615e56" roughness={0.66} />
    </mesh>
    <mesh geometry={shell} position={[0, 0.006, 0]} castShadow receiveShadow>
      <meshPhysicalMaterial color="#ebe5d9" roughness={0.35} ior={1.47} clearcoat={0.27} clearcoatRoughness={0.21} />
    </mesh>
    <Cyl r={0.0066} h={0.0051} position={[0, 0.0294, -0.022]} rotation={[0, 0, Math.PI / 2]} color="#383937" segments={32} />
  </group>
}

function MonitorFallback({ screen, focused }: { screen: Texture; focused: boolean }) {
  return (
    <>
      <group visible={!focused}>
        <Block size={[0.25, 0.012, 0.19]} position={[0, 0.006, -0.04]} color="#c8c2b7" metalness={0.55} />
        <Block size={[0.065, 0.31, 0.025]} position={[0, 0.16, -0.055]} color="#bdb7ac" metalness={0.55} />
      </group>
      <group position={[0, 0.335, -0.0265]}>
        <Block size={[0.65, 0.373, 0.02]} color="#d9d3c8" radius={0.007} />
        <Block size={[0.635, 0.335, 0.003]} position={[0, 0.012, 0.011]} color="#15171a" />
        <mesh position={[0, 0.0085, 0.014]}>
          <planeGeometry args={[...CONTENT_SURFACES.learning]} />
          <meshBasicMaterial map={screen} toneMapped={false} />
        </mesh>
      </group>
    </>
  )
}

// 课程学习：27 寸一体机（0.65m 宽）与鼠标。
export function Computer({ focused }: { focused: boolean }) {
  const screen = usePaintedTexture(paintMonitor, 960, 480)

  return (
    <group>
      <group scale={U}>
        <ModelSlot fallback={<MonitorFallback screen={screen} focused={focused} />}>
          <MonitorModel screen={screen} focused={focused} />
        </ModelSlot>
        <group visible={!focused}><Mouse /></group>
      </group>
    </group>
  )
}

// 知识图谱：0.5m × 0.38m 的软木板，纸条 + 图钉 + 红线。
const boardCards: { at: Point3; angle: number; tint: string; title: string; line: string }[] = [
  { at: [-0.151, 0.272, 0.009], angle: 0.07, tint: '#f7efdf', title: '玩家', line: '谁在参与？' },
  { at: [0, 0.285, 0.009], angle: -0.05, tint: '#f0e5ce', title: '规则', line: '怎样才算有效？' },
  { at: [0.151, 0.264, 0.009], angle: 0.09, tint: '#f7efdf', title: '目标', line: '要达成什么？' },
  { at: [-0.096, 0.126, 0.009], angle: -0.08, tint: '#f1dfc2', title: '行动', line: '可以做什么？' },
  { at: [0.104, 0.121, 0.009], angle: 0.05, tint: '#f7efdf', title: '结果', line: '最终发生什么？' },
]
const boardLinks: [number, number][] = [[0, 1], [0, 3], [1, 3], [2, 3], [2, 4], [3, 4]]
const pinTints = ['#bf4d36', '#51768c', '#da9a42', '#587d69', '#bf4d36']
const boardPins = boardCards.map(({ at, angle }, index) => ({
  at: [at[0] - Math.sin(angle) * 0.035, at[1] + Math.cos(angle) * 0.035, 0.0162] as Point3,
  color: pinTints[index],
}))
const pinWashers = boardPins.map(({ at }) => ({
  at: [at[0], at[1], 0.0111] as Point3, rotation: [Math.PI / 2, 0, 0] as Point3,
}))
const cords = boardLinks.map(([a, b], index) => {
  const start = new Vector3(...boardPins[a].at)
  const end = new Vector3(...boardPins[b].at)
  start.z = end.z = 0.0079
  const middle = start.clone().lerp(end, 0.5)
  middle.y -= 0.009 + (index % 3) * 0.004
  middle.z += (index % 2 ? 1 : -1) * 0.0014
  return new QuadraticBezierCurve3(start, middle, end)
})

const railProfile = [[0, 0], [0.0052, 0], [0.0057, 0.0004], [0.006, 0.0012], [0.0053, 0.0021], [0, 0.0023]] as const

function paintCardShade(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.shadowColor = 'rgba(55, 29, 8, 0.58)'
  ctx.shadowBlur = 9
  ctx.shadowOffsetY = 5
  ctx.fillStyle = '#573420'
  ctx.fillRect(width * 0.066, height * 0.091, width * 0.86, height * 0.8)
}

const graphNotes = boardCards.map(({ title, line }) => (ctx: CanvasRenderingContext2D, w: number, h: number) => {
  const face = ctx.createLinearGradient(0, 0, 0, h)
  face.addColorStop(0, '#f7e9d4')
  face.addColorStop(0.25, '#fffef9')
  face.addColorStop(0.85, '#fffaf1')
  face.addColorStop(1, '#f7ebda')
  ctx.fillStyle = face
  ctx.fillRect(0, 0, w, h)
  const pinShade = ctx.createRadialGradient(w * 0.51, 29, 3, w * 0.51, 29, 33)
  pinShade.addColorStop(0, 'rgba(81, 41, 15, 0.34)')
  pinShade.addColorStop(1, 'rgba(81, 41, 15, 0)')
  ctx.fillStyle = pinShade
  ctx.fillRect(0, 0, w, 66)
  ctx.fillStyle = '#47382d'
  ctx.textAlign = 'center'
  ctx.font = 'bold 62px "Microsoft YaHei", sans-serif'
  ctx.fillText(title, w / 2, h * 0.52)
  ctx.font = '33px "Microsoft YaHei", sans-serif'
  ctx.fillText(line, w / 2, h * 0.79)
})

function GraphNote({ index, shade, fibers }: { index: number; shade: Texture; fibers: Texture }) {
  const texture = usePaintedTexture(graphNotes[index], 384, 256)
  const sheet = useMemo(() => {
    const geometry = new PlaneGeometry(0.119, 0.084, 20, 14)
    const positions = geometry.attributes.position
    for (let vertex = 0; vertex < positions.count; vertex += 1) {
      const u = positions.getX(vertex) / 0.0595
      const v = positions.getY(vertex) / 0.042
      const curl = Math.max(0, -v) ** 2 * (0.00065 + 0.0035 * Math.max(0, u * (index % 2 ? -1 : 1)) ** 2)
      positions.setZ(vertex, 0.001 + curl)
    }
    geometry.computeVertexNormals()
    return geometry
  }, [index])
  useEffect(() => () => sheet.dispose(), [sheet])
  return <>
    <mesh position={[0.0016, -0.0017, -0.00265]} renderOrder={1}>
      <planeGeometry args={[0.138, 0.104]} />
      <meshBasicMaterial map={shade} transparent opacity={0.68} depthWrite={false} />
    </mesh>
    <mesh geometry={sheet} castShadow receiveShadow>
      <meshStandardMaterial color={boardCards[index].tint} map={texture} bumpMap={fibers} bumpScale={0.00018} roughness={0.91} />
    </mesh>
  </>
}

export function GraphBoard({ focused }: { focused: boolean }) {
  const cork = usePaintedTexture(paintCork, 768, 560)
  const timber = usePaintedTexture(paintTimber, 768, 384)
  const woodGrain = usePaintedTexture(paintWoodRelief, 512, 288, false)
  const fibers = usePaintedTexture(paintFineRelief, 432, 320, false)
  const shade = usePaintedTexture(paintCardShade, 256, 192)
  const frame = { color: '#fff5e9', map: timber, bumpMap: woodGrain, bumpScale: 0.00043, roughness: 0.59, radius: 0.0025, segments: 3 }

  return (
    <group>
      <group scale={U}>
        <group visible={!focused}>
          <Block size={[0.5, 0.014, 0.1]} position={[0, 0.007, 0.012]} {...frame} />
          <Block size={[0.49, 0.004, 0.088]} position={[0, 0.016, 0.012]} {...frame} />
        </group>
        <group position={[0, 0.014, 0]} rotation={[-0.09, 0, 0]}>
          <Block size={[0.499, 0.379, 0.014]} position={[0, 0.19, -0.007]} {...frame} />
          <FaceFrame size={[0.5, 0.38]} opening={[0.448, 0.328]} depth={0.017} radius={0.009} position={[0, 0.19, 0.003]}
            color={frame.color} map={timber} bumpMap={woodGrain} bumpScale={0.00043} roughness={0.5} />
          <FaceFrame size={[0.484, 0.364]} opening={[0.48, 0.36]} depth={0.0017} radius={0.005} position={[0, 0.19, 0.0111]}
            color="#6a442c" roughness={0.53} />
          <FaceFrame size={[0.456, 0.336]} opening={[0.445, 0.325]} depth={0.005} radius={0.004} position={[0, 0.19, 0.01]}
            color="#ac7947" roughness={0.34} metalness={0.61} />
          {[-1, 1].map((side) => (
            <TurnedPart key={side} profile={railProfile} position={[side * 0.235, 0.0175, 0.0116]}
              rotation={[Math.PI / 2, 0, 0]} segments={24} color="#b78952" roughness={0.31} metalness={0.78} />
          ))}
          <Block size={[0.454, 0.334, 0.012]} position={[0, 0.19, 0]} color="#f7eddd" map={cork}
            bumpMap={cork} bumpScale={0.0018} radius={0.001} roughness={0.94} />
          {boardCards.map(({ at, angle }, index) => (
            <group key={at.join()} position={at} rotation={[0, 0, angle]}>
              <GraphNote index={index} shade={shade} fibers={fibers} />
            </group>
          ))}
          <RepeatedParts items={pinWashers} shape={<cylinderGeometry args={[0.0064, 0.0064, 0.0018, 24]} />}
            color="#c59057" metalness={0.78} roughness={0.29} />
          <RepeatedParts items={boardPins} shape={<sphereGeometry args={[0.0062, 24, 16]} />}
            color="#ffffff" roughness={0.24} physical={{ ior: 1.48, clearcoat: 0.51, clearcoatRoughness: 0.17 }} castShadow />
          {cords.map((curve, index) => (
            <mesh key={index} castShadow receiveShadow>
              <tubeGeometry args={[curve, 14, 0.00105, 6, false]} />
              <meshStandardMaterial color="#a44a37" roughness={0.87} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  )
}
