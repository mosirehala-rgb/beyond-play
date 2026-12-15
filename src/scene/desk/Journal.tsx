import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { BackSide, MathUtils, PlaneGeometry, type Group, type Mesh, type Texture } from 'three'
import { PAGE_TURN_START, type DeskMotion } from '../DeskPresentation'
import { U, type Point3 } from './layout'
import { Block, RepeatedParts, Rod } from './Parts'
import { paintFineRelief, paintPageEdges, paintPaper, usePaintedTexture } from './textures'

const spine = -0.0785
const pageWidth = 0.145
const pageLength = 0.208
const rings = Array.from({ length: 14 }, (_, index) => ({ at: [spine, 0.022, -0.0975 + index * 0.015] as Point3 }))
const handwriting = '"Ma Shan Zheng", "STXingkai", "Kaiti SC", KaiTi, cursive'

function notePage(title: string, subtitle: string, entries: readonly [string, string][]) {
  return (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const paper = ctx.createLinearGradient(0, 0, width, 0)
    paper.addColorStop(0, '#e7d5b5')
    paper.addColorStop(0.12, '#fbefd5')
    paper.addColorStop(0.87, '#fdf1d8')
    paper.addColorStop(1, '#f0dfbd')
    ctx.fillStyle = paper
    ctx.fillRect(0, 0, width, height)

    ctx.strokeStyle = 'rgba(138, 109, 73, 0.22)'
    ctx.lineWidth = 1.6
    for (let y = 225; y < height - 48; y += 47) {
      ctx.beginPath()
      ctx.moveTo(49, y)
      ctx.lineTo(width - 44, y)
      ctx.stroke()
    }

    ctx.fillStyle = '#946044'
    ctx.font = `28px ${handwriting}`
    ctx.fillText(subtitle, 52, 72)
    ctx.fillStyle = '#49352a'
    ctx.font = `51px ${handwriting}`
    ctx.fillText(title, 49, 147)
    for (const [index, [heading, text]] of entries.entries()) {
      const y = 257 + index * 141
      ctx.font = `29px ${handwriting}`
      ctx.fillText(heading, 52, y)
      ctx.font = `25px ${handwriting}`
      ctx.fillText(text, 52, y + 48)
    }
  }
}

const coverPage = notePage('学习手账', '知识小屋', [['随手记', '把观察、问题和尝试记下来。']])
const leftPage = notePage('学习记录', '知识小屋手账', [
  ['拆解一款游戏', '谁参与？想达成什么？'],
  ['游戏的构成要素', '玩家、规则、目标、行动、结果。'],
  ['观察反馈', '把实际结果和分数变化分开记。'],
])
const rightPage = notePage('实验笔记', '规则与机制', [
  ['比较规则', '胜利计分和失败计分有什么区别？'],
  ['记录出拳', '用相同顺序尝试两套计分规则。'],
  ['回顾选择', '规则变了，你会改变出拳吗？'],
])

function Page({ x, y, map }: { x: number; y: number; map: Texture }) {
  const geometry = useMemo(() => {
    const sheet = new PlaneGeometry(pageWidth, pageLength, 24, 18)
    const points = sheet.attributes.position
    for (let vertex = 0; vertex < points.count; vertex += 1) {
      const across = points.getX(vertex) / (pageWidth / 2)
      const down = points.getY(vertex) / (pageLength / 2)
      const bow = 0.0018 * (1 - across * across)
      const curl = 0.0028 * across ** 8 * (0.32 + 0.68 * Math.max(0, -down) ** 3)
      points.setZ(vertex, bow + curl)
    }
    sheet.computeVertexNormals()
    return sheet
  }, [])
  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <mesh geometry={geometry} position={[x, y, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <meshStandardMaterial map={map} color="#fff7e7" roughness={0.94} />
    </mesh>
  )
}

function makeTurningSheet() {
  const sheet = new PlaneGeometry(pageWidth, pageLength, 32, 18)
  sheet.translate(pageWidth / 2, 0, 0)
  const curl = sheet.clone()
  const points = curl.attributes.position
  for (let index = 0; index < points.count; index++) {
    const x = points.getX(index)
    const y = points.getY(index)
    const across = x / pageWidth
    const corner = 0.5 - y / pageLength
    points.setXYZ(index, x * (1 - 0.15 * across ** 2), y + 0.004 * across ** 2 * (corner - 0.5),
      across ** 1.55 * (0.035 + 0.021 * corner ** 2))
  }
  curl.computeVertexNormals()
  sheet.morphAttributes.position = [points]
  sheet.morphAttributes.normal = [curl.attributes.normal]
  sheet.computeBoundingSphere()
  curl.dispose()
  return sheet
}

export function Journal({ focused, motion }: { focused: boolean; motion: RefObject<DeskMotion> }) {
  const leather = usePaintedTexture(paintFineRelief, 432, 512, false)
  const edges = usePaintedTexture(paintPageEdges, 512, 96)
  const label = usePaintedTexture(paintPaper, 256, 184)
  const first = usePaintedTexture(coverPage, 512, 736)
  const left = usePaintedTexture(leftPage, 512, 736)
  const right = usePaintedTexture(rightPage, 512, 736)
  const coverProps = { color: '#8a523c', radius: 0.0016, segments: 3, roughness: 0.72, bumpMap: leather, bumpScale: 0.00095 }
  const book = useRef<Group>(null)
  const cover = useRef<Group>(null)
  const spread = useRef<Group>(null)
  const settledLeaf = useRef<Group>(null)
  const turning = useRef<Group>(null)
  const face = useRef<Mesh>(null)
  const underside = useRef<Mesh>(null)
  const pen = useRef<Group>(null)
  const previous = useRef(-1)
  const gl = useThree((state) => state.gl)
  const invalidate = useThree((state) => state.invalidate)

  const turnSheet = useMemo(makeTurningSheet, [])
  const reverse = useMemo(() => {
    const texture = left.clone()
    texture.repeat.x = -1
    texture.offset.x = 1
    return texture
  }, [left])
  useEffect(() => () => turnSheet.dispose(), [turnSheet])
  useEffect(() => () => reverse.dispose(), [reverse])
  useEffect(() => {
    if (!focused) return
    let active = true
    // Canvas textures keep the first paint until the font is ready and the pages are redrawn.
    void document.fonts.load('25px "Ma Shan Zheng"', '学习手账实验笔记').then((faces) => {
      if (!active || !faces.length) return
      for (const [texture, paint] of [[first, coverPage], [left, leftPage], [right, rightPage]] as const) {
        const canvas = texture.image as HTMLCanvasElement
        const context = canvas.getContext('2d')
        if (!context) continue
        paint(context, canvas.width, canvas.height)
        texture.needsUpdate = true
      }
      reverse.needsUpdate = true
      invalidate()
    }).catch(() => { /* Keep the font fallback if the web font cannot load. */ })
    return () => { active = false }
  }, [focused, first, left, right, reverse, invalidate])

  useFrame(() => {
    const p = motion.current.journal
    if (previous.current === p || !cover.current || !spread.current || !turning.current || !settledLeaf.current || !pen.current) return
    previous.current = p
    const coverTurn = MathUtils.smoothstep(p, 0.03, 0.54)
    const paperTurn = MathUtils.smoothstep(p, PAGE_TURN_START, 0.91)
    const curl = Math.sin(paperTurn * Math.PI) ** 1.15
    if (book.current) book.current.rotation.y = -0.085 * (1 - MathUtils.smoothstep(p, 0.12, 0.84))
    cover.current.rotation.z = Math.PI * coverTurn
    spread.current.visible = p > 0.14
    turning.current.rotation.z = Math.PI * paperTurn
    turning.current.position.y = 0.0345 + 0.0024 * curl
    turning.current.visible = p < 0.91
    settledLeaf.current.visible = p >= 0.91
    pen.current.visible = p < 0.33
    if (face.current?.morphTargetInfluences) face.current.morphTargetInfluences[0] = curl
    if (underside.current?.morphTargetInfluences) underside.current.morphTargetInfluences[0] = curl
    gl.shadowMap.needsUpdate = true
  })

  return (
    <group ref={book} scale={U}>
      <Block size={[0.155, 0.004, 0.22]} position={[0, 0.002, 0]} {...coverProps} />
      <Block size={[0.148, 0.016, 0.214]} position={[0.002, 0.012, 0]} color="#fff5e0" map={edges} radius={0.001} segments={3} roughness={0.9} />
      <group ref={cover} position={[spine, 0.026, 0]}>
        <Block size={[0.155, 0.004, 0.22]} position={[-spine, -0.004, 0]} {...coverProps} />
        <Block size={[0.055, 0.0011, 0.044]} position={[-spine - 0.015, -0.0015, -0.06]} rotation={[0, 0.1, 0]} color="#f7dfaa" map={label} radius={0.00049} roughness={0.91} />
        <Block size={[0.008, 0.0018, 0.222]} position={[-spine + 0.05, -0.0015, 0]} color="#6a3d2b" roughness={0.83} />
      </group>
      <group ref={spread} visible={false}>
        <group ref={settledLeaf}>
          <Page x={spine - pageWidth / 2} y={0.0335} map={left} />
        </group>
        <Page x={spine + pageWidth / 2} y={0.022} map={right} />
        <group ref={turning} position={[spine, 0.0345, 0]}>
          <mesh ref={face} args={[turnSheet]} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
            <meshStandardMaterial map={first} color="#fff7e7" roughness={0.94} />
          </mesh>
          <mesh ref={underside} args={[turnSheet]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <meshStandardMaterial map={reverse} side={BackSide} color="#fff7e7" roughness={0.94} />
          </mesh>
        </group>
      </group>
      <RepeatedParts items={rings} shape={<torusGeometry args={[0.0105, 0.0012, 10, 36]} />}
        color="#ad8a63" roughness={0.34} metalness={0.64} castShadow />
      <group ref={pen}>
        <Rod from={[0.11, 0.006, -0.075]} to={[0.116, 0.006, 0.065]} radius={0.005} color="#3d3a36" roughness={0.4} metalness={0.3} />
        <Rod from={[0.116, 0.006, 0.065]} to={[0.1167, 0.006, 0.079]} radius={0.003} color="#c9c2b4" roughness={0.35} metalness={0.6} />
      </group>
    </group>
  )
}
