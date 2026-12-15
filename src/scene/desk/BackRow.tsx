import { useEffect, useMemo } from 'react'
import { PlaneGeometry, type Texture } from 'three'
import { U, type Point3 } from './layout'
import { ModelSlot, MonitorModel } from './Models'
import { Block, Cyl, FaceFrame, Rod } from './Parts'
import { paintCork, paintFineRelief, paintMonitor, paintTimber, paintWoodRelief, usePaintedTexture } from './textures'

function MonitorFallback({ screen, focused }: { screen: Texture; focused: boolean }) {
  return (
    <>
      <group visible={!focused}>
        <Block size={[0.25, 0.012, 0.19]} position={[0, 0.006, -0.04]} color="#c8c2b7" metalness={0.55} />
        <Block size={[0.065, 0.31, 0.025]} position={[0, 0.16, -0.055]} color="#bdb7ac" metalness={0.55} />
      </group>
      <group position={[0, 0.335, -0.0265]}>
        <Block size={[0.65, 0.373, 0.02]} color="#d9d3c8" radius={0.007} />
        <Block size={[0.624, 0.344, 0.003]} position={[0, 0.007, 0.011]} color="#15171a" />
        <mesh position={[0, 0.007, 0.014]}>
          <planeGeometry args={[0.603, 0.3]} />
          <meshBasicMaterial map={screen} toneMapped={false} />
        </mesh>
      </group>
    </>
  )
}

// 课程学习：27 寸一体机（0.65m 宽）与鼠标。
export function Computer({ focused }: { focused: boolean }) {
  const screen = usePaintedTexture(paintMonitor, 640, 360)

  return (
    <group>
      <group scale={U}>
        <ModelSlot fallback={<MonitorFallback screen={screen} focused={focused} />}>
          <MonitorModel screen={screen} focused={focused} />
        </ModelSlot>
        <group position={[0.25, 0, 0.2]} visible={!focused}>
          <Block size={[0.059, 0.01, 0.099]} position={[0, 0.005, 0]} color="#c3b9aa" radius={0.004} segments={3} />
          <Block size={[0.06, 0.026, 0.1]} position={[0, 0.018, 0]} color="#ebe5d9" radius={0.012} segments={5} roughness={0.37} physical={{ ior: 1.47, clearcoat: 0.21, clearcoatRoughness: 0.29 }} />
          <Block size={[0.0011, 0.0013, 0.029]} position={[0, 0.0309, -0.027]} color="#91887a" radius={0} />
          <Cyl r={0.006} h={0.004} position={[0, 0.031, -0.022]} rotation={[0, 0, Math.PI / 2]} color="#3a3833" segments={32} />
        </group>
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
const boardPins: Point3[] = boardCards.map(({ at, angle }) => [at[0] - Math.sin(angle) * 0.035, at[1] + Math.cos(angle) * 0.035, 0.0076])
const boardLinks: [number, number][] = [[0, 1], [0, 3], [1, 3], [2, 3], [2, 4], [3, 4]]
const pinTints = ['#c2453a', '#3f6f8f', '#d9a441', '#4f7a5a', '#c2453a']

const graphNotes = boardCards.map(({ title, line }) => (ctx: CanvasRenderingContext2D, w: number, h: number) => {
  ctx.fillStyle = '#fff9ee'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#47382d'
  ctx.textAlign = 'center'
  ctx.font = 'bold 62px "Microsoft YaHei", sans-serif'
  ctx.fillText(title, w / 2, h * 0.52)
  ctx.font = '33px "Microsoft YaHei", sans-serif'
  ctx.fillText(line, w / 2, h * 0.79)
})

function GraphNote({ index }: { index: number }) {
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
  return <mesh geometry={sheet} castShadow receiveShadow><meshStandardMaterial color={boardCards[index].tint} map={texture} roughness={0.91} /></mesh>
}

export function GraphBoard({ focused }: { focused: boolean }) {
  const cork = usePaintedTexture(paintCork, 768, 560)
  const timber = usePaintedTexture(paintTimber, 768, 384)
  const woodGrain = usePaintedTexture(paintWoodRelief, 512, 288, false)
  const fibers = usePaintedTexture(paintFineRelief, 432, 320, false)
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
          <FaceFrame size={[0.454, 0.334]} opening={[0.445, 0.325]} depth={0.004} radius={0.004} position={[0, 0.19, 0.009]}
            color="#867051" roughness={0.51} metalness={0.28} />
          <Block size={[0.454, 0.334, 0.012]} position={[0, 0.19, 0]} color="#f7eddd" map={cork}
            bumpMap={fibers} bumpScale={0.00115} radius={0.001} roughness={0.94} />
          {boardCards.map(({ at, angle }, index) => (
            <group key={at.join()} position={at} rotation={[0, 0, angle]}>
              <GraphNote index={index} />
              <mesh position={[0, 0.035, 0.007]} castShadow>
                <sphereGeometry args={[0.006, 28, 18]} />
                <meshPhysicalMaterial color={pinTints[index]} roughness={0.3} ior={1.46} clearcoat={0.35} clearcoatRoughness={0.25} />
              </mesh>
            </group>
          ))}
          {boardLinks.map(([a, b]) => (
            <Rod key={`${a}-${b}`} from={boardPins[a]} to={boardPins[b]} radius={0.0009} color="#a6483b" roughness={0.82} />
          ))}
        </group>
      </group>
    </group>
  )
}
