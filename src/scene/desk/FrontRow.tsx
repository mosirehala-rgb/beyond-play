import { useFrame } from '@react-three/fiber'
import { useRef, type RefObject } from 'react'
import { AdditiveBlending, MathUtils, Vector2, type Mesh } from 'three'
import type { DeskMotion } from '../DeskPresentation'
import { HANDHELD_PITCH, HANDHELD_YAW, U, type Point3 } from './layout'
import { ModelSlot, SwitchModel } from './Models'
import { Block, Cyl, RepeatedParts, TurnedPart } from './Parts'
import { paintFineRelief, paintMat, paintPaper, paintRuler, usePaintedTexture } from './textures'

function HandheldFallback() {
  return (
    <>
      <Block size={[0.173, 0.102, 0.014]} color="#292c2e" radius={0.003} />
      <mesh position={[0, 0, 0.008]}>
        <planeGeometry args={[0.152, 0.0855]} />
        <meshPhysicalMaterial color="#222a2e" ior={1.52} roughness={0.22} clearcoat={0.7} clearcoatRoughness={0.19} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.1033, 0, 0]}>
          <Block size={[0.0335, 0.102, 0.014]} color={side < 0 ? '#399faf' : '#d35648'} radius={0.006} />
          <Cyl r={0.0085} h={0.005} position={[0, side < 0 ? 0.022 : -0.022, 0.009]} rotation={[Math.PI / 2, 0, 0]} color="#1c1e1f" segments={20} />
        </group>
      ))}
    </>
  )
}

// 案例馆：Switch（外部模型，0.239m 宽），斜靠在支架上。
export function Handheld({ focused }: { focused: boolean }) {
  return (
    <group rotation={[0, HANDHELD_YAW, 0]}>
      <group scale={U}>
        <group visible={!focused}>
          <Block size={[0.171, 0.004, 0.085]} position={[0, 0.002, 0]} color="#292b29" radius={0.0015} segments={3} roughness={0.85} />
          <Block size={[0.17, 0.008, 0.082]} position={[0, 0.007, 0]} color="#474b49" radius={0.003} segments={4} roughness={0.39} metalness={0.23} />
          <Block size={[0.17, 0.014, 0.012]} position={[0, 0.014, 0.035]} color="#414641" radius={0.002} segments={4} roughness={0.41} metalness={0.21} />
          <Block size={[0.154, 0.0013, 0.0013]} position={[0, 0.017, 0.0412]} color="#747a73" radius={0.0005} roughness={0.43} metalness={0.45} />
          <Block size={[0.145, 0.002, 0.011]} position={[0, 0.012, 0.023]} color="#262524" radius={0.0009} roughness={0.8} />
          <Block size={[0.12, 0.075, 0.008]} position={[0, 0.042, -0.024]} rotation={[-HANDHELD_PITCH, 0, 0]} color="#3a3d3e" radius={0.002} segments={3} roughness={0.5} />
        </group>
        <group position={[0, 0.068, 0.004]} rotation={[-HANDHELD_PITCH, 0, 0]}>
          <ModelSlot fallback={<HandheldFallback />}>
            <SwitchModel />
          </ModelSlot>
        </group>
      </group>
    </group>
  )
}

// 实验台：0.55m × 0.38m 切割垫 + 积木 + 玻璃罐 + 铅笔 + 钢尺。
const bricks: { size: [number, number, number]; position: [number, number, number]; color: string }[] = [
  { size: [0.05, 0.05, 0.05], position: [-0.17, 0.029, -0.07], color: '#d9be98' },
  { size: [0.05, 0.05, 0.05], position: [-0.115, 0.029, -0.085], color: '#e6cfae' },
  { size: [0.05, 0.05, 0.05], position: [-0.15, 0.079, -0.075], color: '#ead8ba' },
  { size: [0.1, 0.025, 0.05], position: [-0.15, 0.0165, 0.02], color: '#cfae84' },
]
const jars = [{ x: 0.13, z: -0.1, tint: '#c9a57c' }, { x: 0.2, z: -0.085, tint: '#8f9a8c' }]
const jarProfile = [
  [0, 0], [0.022, 0], [0.026, 0.002], [0.028, 0.006], [0.028, 0.059],
  [0.027, 0.064], [0.024, 0.067], [0.024, 0.071], [0.021, 0.071],
  [0.021, 0.066], [0.024, 0.062], [0.024, 0.009], [0.022, 0.006], [0, 0.006],
].map(([r, height]) => new Vector2(r, height))

const lidProfile = [[0, 0.07], [0.028, 0.07], [0.03, 0.071], [0.03, 0.0825], [0.029, 0.085], [0.024, 0.086], [0, 0.086]] as const
const lidRibs = Array.from({ length: 50 }, (_, index) => {
  const angle = index * Math.PI * 2 / 50
  return { at: [Math.sin(angle) * 0.02975, 0.0766, Math.cos(angle) * 0.02975] as Point3, rotation: [0, angle, 0] as Point3 }
})
const pencilAngle = -Math.atan2(-0.04, 0.17)

function paintEmitter(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.save()
  ctx.translate(width / 2, height / 2)
  ctx.scale(width / 2, height / 2)
  const glow = ctx.createRadialGradient(0, 0, 0.08, 0, 0, 1)
  glow.addColorStop(0, 'rgba(150, 251, 224, 0.67)')
  glow.addColorStop(0.42, 'rgba(111, 225, 207, 0.33)')
  glow.addColorStop(1, 'rgba(111, 225, 207, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(-1, -1, 2, 2)
  ctx.strokeStyle = '#c4ffe8'
  ctx.lineWidth = 0.012
  for (const x of [-1, 1]) {
    for (const y of [-1, 1]) {
      ctx.beginPath()
      ctx.moveTo(x * 0.66, y * 0.83)
      ctx.lineTo(x * 0.89, y * 0.83)
      ctx.lineTo(x * 0.89, y * 0.64)
      ctx.stroke()
    }
  }
  ctx.restore()
}

function LabEmitter({ motion }: { motion: RefObject<DeskMotion> }) {
  const spill = usePaintedTexture(paintEmitter, 256, 176)
  const emitter = useRef<Mesh>(null)
  useFrame(() => {
    if (!emitter.current) return
    const amount = motion.current.lab
    const power = MathUtils.smoothstep(amount, 0.01, 0.37) * (1 - 0.77 * MathUtils.smoothstep(amount, 0.59, 1))
    emitter.current.visible = power > 0
    const material = emitter.current.material
    if (!Array.isArray(material)) material.opacity = power * 0.83
    emitter.current.scale.setScalar(MathUtils.lerp(0.72, 1, MathUtils.smoothstep(amount, 0.03, 0.46)))
  })
  return <mesh ref={emitter} position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
    <planeGeometry args={[0.544, 0.374]} />
    <meshBasicMaterial map={spill} transparent opacity={0} depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
  </mesh>
}

export function LabBench({ focused, motion }: { focused: boolean; motion: RefObject<DeskMotion> }) {
  const mat = usePaintedTexture(paintMat, 1280, 887)
  const paper = usePaintedTexture(paintPaper, 384, 272)
  const fine = usePaintedTexture(paintFineRelief, 512, 360, false)
  const steel = usePaintedTexture(paintRuler, 768, 108)

  return (
    <group>
      <group scale={U}>
        <Block size={[0.55, 0.002, 0.38]} position={[0, 0.001, 0]} color="#24382e" radius={0.0008} segments={3} roughness={0.92} />
        <Block size={[0.549, 0.002, 0.379]} position={[0, 0.003, 0]} color="#4e6756" radius={0.0008} segments={3} roughness={0.77} />
        <mesh position={[0, 0.0042, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[0.546, 0.376]} />
          <meshStandardMaterial map={mat} bumpMap={fine} bumpScale={0.00052} roughness={0.84} />
        </mesh>
        <LabEmitter motion={motion} />
        {bricks.map((brick) => (
          <Block key={brick.position.join()} {...brick} radius={0.0026} segments={3} bumpMap={fine} bumpScale={0.00044} roughness={0.72} />
        ))}
        {jars.map(({ x, z, tint }, index) => (
          <group key={tint} position={[x, 0.004, z]}>
            <Cyl r={0.0234} h={index ? 0.024 : 0.034} position={[0, index ? 0.018 : 0.023, 0]} color={tint} roughness={0.69} />
            <mesh renderOrder={1}>
              <latheGeometry args={[jarProfile, 64]} />
              <meshPhysicalMaterial color="#f4eadc" ior={1.51} roughness={0.15} transmission={focused ? 0.66 : 0} thickness={0.0035}
                clearcoat={0.74} clearcoatRoughness={0.19} transparent opacity={focused ? 0.62 : 0.33} depthWrite={false} />
            </mesh>
            <TurnedPart profile={lidProfile} color={index ? '#69706e' : '#bcab8e'} roughness={0.36} metalness={0.54} />
            <RepeatedParts items={lidRibs} shape={<boxGeometry args={[0.0008, 0.01, 0.0013]} />}
              color={index ? '#858986' : '#d6c3a0'} metalness={0.43} roughness={0.42} />
          </group>
        ))}
        <group position={[0.016, 0.0082, 0.11]} rotation={[0, pencilAngle, 0]}>
          <Cyl r={0.0044} h={0.145} position={[0.09, 0, 0]} rotation={[0, 0, -Math.PI / 2]} segments={6} color="#d49c42"
            roughness={0.36} physical={{ ior: 1.48, clearcoat: 0.39, clearcoatRoughness: 0.26 }} />
          <Cyl r={0.0046} h={0.012} position={[0.0115, 0, 0]} rotation={[0, 0, -Math.PI / 2]} segments={28} color="#b5a891" roughness={0.34} metalness={0.65} />
          <Cyl r={0.0045} h={0.007} position={[0.0027, 0, 0]} rotation={[0, 0, -Math.PI / 2]} segments={24} color="#bd8275" roughness={0.8} />
          <Cyl r={0.0044} rTop={0.0014} h={0.016} position={[0.1695, 0, 0]} rotation={[0, 0, -Math.PI / 2]} segments={6} color="#d8ba89" roughness={0.66} />
          <Cyl r={0.0014} rTop={0.0003} h={0.0053} position={[0.1795, 0, 0]} rotation={[0, 0, -Math.PI / 2]} segments={14} color="#313234" roughness={0.72} />
        </group>
        <group position={[0.11, 0.005, -0.02]} rotation={[0, 0.16, 0]}>
          <Block size={[0.2, 0.002, 0.028]} color="#e6e0d0" radius={0.00055} segments={3} metalness={0.55} roughness={0.32} />
          <mesh position={[0, 0.0011, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[0.199, 0.027]} />
            <meshStandardMaterial map={steel} metalness={0.53} roughness={0.35} />
          </mesh>
        </group>
        <Block size={[0.09, 0.001, 0.06]} position={[0.18, 0.0055, 0.09]} rotation={[0, -0.14, 0]} color="#f7efdf" map={paper} radius={0} roughness={0.9} />
      </group>
    </group>
  )
}
