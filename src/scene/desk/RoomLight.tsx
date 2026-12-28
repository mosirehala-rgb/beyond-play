import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { CatmullRomCurve3, EquirectangularReflectionMapping, MathUtils, Object3D, Vector3,
  type DirectionalLight, type Group, type HemisphereLight, type RectAreaLight, type SpotLight } from 'three'
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import { sitePath } from '../../site'
import type { ShotMotion } from '../CameraRig'
import { useSceneFade } from '../useSceneFade'
import { DESK_TOP, U } from './layout'
import { Cyl, TurnedPart } from './Parts'
import { usePaintedTexture } from './textures'

RectAreaLightUniformsLib.init()

type Lighting = { wide: boolean; stage: RefObject<ShotMotion> }

export function RoomLight({ wide, stage }: Lighting) {
  const { scene, invalidate } = useThree()
  const fill = useRef<HemisphereLight>(null)
  const windowLight = useRef<RectAreaLight>(null)
  const key = useRef<DirectionalLight>(null)
  const rim = useRef<DirectionalLight>(null)
  const center = useMemo(() => new Object3D(), [])
  const goal = wide ? 0.19 : 0.35
  const level = useRef(goal)

  // 环境只参与反射和间接光。HDR 还没就绪时，天光和窗光仍然可用。
  useEffect(() => {
    const previous = scene.environment
    const rotation = scene.environmentRotation.clone()
    const exposure = scene.environmentIntensity
    let active = true
    const map = new HDRLoader().load(sitePath('textures/brown_photostudio_02_1k.hdr'), (texture) => {
      if (!active) return texture.dispose()
      texture.mapping = EquirectangularReflectionMapping
      scene.environmentRotation.y = -1.37
      scene.environment = texture
      invalidate()
    }, undefined, () => { if (active) invalidate() })
    return () => {
      active = false
      scene.environment = previous
      scene.environmentIntensity = exposure
      scene.environmentRotation.copy(rotation)
      map.dispose()
    }
  }, [scene, invalidate])

  useFrame((_, dt) => {
    const shade = stage.current.projection
    const next = MathUtils.damp(level.current, goal, 4.5, Math.min(dt, 0.06))
    level.current = Math.abs(next - goal) < 0.002 ? goal : next
    const daylight = 1 - shade * 0.82
    scene.environmentIntensity = level.current * daylight
    if (windowLight.current) windowLight.current.intensity = 3.2 * daylight
    if (level.current !== goal) invalidate()
    if (fill.current) fill.current.intensity = (scene.environment ? 0.23 : 0.95) * (1 - shade * 0.77)
    if (key.current) key.current.intensity = (wide ? 1.85 : 2.38) * (1 - shade * 0.91)
    if (rim.current) rim.current.intensity = 0.62 * (1 - shade * 0.84)
  }, -0.6)

  return <>
    <primitive object={center} position={[0, DESK_TOP, 0]} />
    <rectAreaLight ref={windowLight} color="#f2f8ff" width={2.2} height={3.4}
      position={[-4.6, 4.25, 1.3]} onUpdate={light => light.lookAt(0, DESK_TOP, 0)} />
    <hemisphereLight ref={fill} args={['#f1f6ff', '#c88e62']} />
    <directionalLight ref={key} target={center} color="#fff6eb" position={[-5.5, 6.1, 0.4]}
      castShadow shadow-mapSize={[2048, 2048]} shadow-radius={3.25}
      shadow-camera-near={0.3} shadow-camera-far={14}
      shadow-camera-left={-2.95} shadow-camera-right={2.95} shadow-camera-top={2.6} shadow-camera-bottom={-3.1}
      shadow-bias={-0.00008} shadow-normalBias={0.0018} />
    <directionalLight ref={rim} color="#dfeaff" position={[3.4, 4, -4.5]} />
  </>
}

const brass = { color: '#eac083', metalness: 0.93, roughness: 0.25 }
const enamel = { color: '#f6e4ca', roughness: 0.32, physical: { clearcoat: 0.42, clearcoatRoughness: 0.21 } }
const neck = new CatmullRomCurve3([
  new Vector3(0.031, 0.025, 0), new Vector3(0.031, 0.29, 0), new Vector3(0.03, 0.336, 0),
  new Vector3(0.02, 0.359, 0), new Vector3(0, 0.369, 0),
])

// 靠墙物体遮挡的环境光，按桌面坐标绘制在投影幕后方。一次绘制，不随相机漂移。
function paintWall(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const scale = width / 4
  ctx.translate(width / 2, height / 2)
  ctx.scale(scale, -scale)
  ctx.filter = 'blur(42px)'
  ctx.fillStyle = 'rgba(86, 61, 39, 0.25)'
  ctx.fillRect(-1.26, -0.34, 2.6, 0.35)
  ctx.filter = 'blur(24px)'
  ctx.fillStyle = 'rgba(89, 64, 49, 0.21)'
  ctx.fillRect(-0.28, -0.02, 0.76, 0.49)
  ctx.fillRect(0.59, -0.02, 0.58, 0.39)
  ctx.beginPath()
  ctx.ellipse(-0.98, 0.13, 0.187, 0.3, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillRect(-0.76, -0.03, 0.43, 0.18)
  ctx.filter = 'none'
  const light = ctx.createRadialGradient(1.18, 0.2, 0, 1.18, 0.2, 0.45)
  light.addColorStop(0, 'rgba(255, 217, 155, 0.47)')
  light.addColorStop(1, 'rgba(255, 222, 152, 0)')
  ctx.fillStyle = light
  ctx.fillRect(0.72, -0.26, 0.92, 0.92)
}

export function DeskLamp({ stage, focused, reduced }: Omit<Lighting, 'wide'> & { focused: boolean; reduced: boolean }) {
  const body = useRef<Group>(null)
  const wall = usePaintedTexture(paintWall, 1024, 512)
  const light = useRef<SpotLight>(null)
  const brightness = 2.62
  const initial = useRef(focused ? 0 : brightness)
  const target = useMemo(() => new Object3D(), [])
  const visible = () => !focused || (stage.current.from === 'landing' && stage.current.progress < 0.32)
  useSceneFade(body, !focused, visible, reduced)
  useFrame((_, delta) => {
    if (!light.current) return
    const goal = visible() ? brightness : 0
    const next = MathUtils.damp(light.current.intensity, goal, 12, Math.min(delta, 0.05))
    light.current.intensity = reduced || !body.current?.visible || Math.abs(next - goal) < 0.06 ? goal : next
  }, -0.6)

  return <group name="reading-lamp" position={[1.084 * U, DESK_TOP, -0.04 * U]} scale={U}>
    <group ref={body}>
      <mesh position={[-1.084, 0, -0.64]} renderOrder={-2}>
        <planeGeometry args={[4, 2]} />
        <meshBasicMaterial map={wall} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <Cyl r={0.081} h={0.003} position={[0, 0.0015, 0]} color="#352a20" />
      <TurnedPart profile={[[0, 0.003], [0.085, 0.003], [0.089, 0.005], [0.089, 0.013],
        [0.088, 0.018], [0.084, 0.022], [0.077, 0.024], [0.062, 0.025], [0, 0.025]]} {...enamel} />
      <Cyl r={0.0893} h={0.002} position={[0, 0.008, 0]} {...brass} segments={72} />
      <Cyl r={0.015} h={0.006} position={[0.031, 0.028, 0]} {...brass} />
      <Cyl r={0.013} h={0.002} position={[-0.022, 0.026, 0.036]} color="#533720" />
      <Cyl r={0.01} h={0.007} position={[-0.022, 0.029, 0.036]} {...brass} />
      <mesh castShadow>
        <tubeGeometry args={[neck, 64, 0.006, 20, false]} />
        <meshStandardMaterial {...brass} />
      </mesh>
      <mesh position={[0, 0.369, 0]} castShadow>
        <sphereGeometry args={[0.016, 36, 24]} />
        <meshStandardMaterial {...brass} />
      </mesh>
      <group position={[0, 0.369, 0]} rotation={[-0.66, 0, -0.51]}>
        <Cyl r={0.02} h={0.019} position={[0, -0.02, 0]} {...brass} />
        <TurnedPart profile={[[0.086, -0.153], [0.0865, -0.15], [0.085, -0.146], [0.046, -0.04],
          [0.042, -0.032], [0.035, -0.026], [0.029, -0.024], [0, -0.024]]} {...enamel} segments={96} />
        <TurnedPart profile={[[0, -0.03], [0.032, -0.03], [0.042, -0.042], [0.083, -0.153]]}
          color="#fff1ce" emissive="#ffbc56" emissiveIntensity={3.2} castShadow={false} segments={96} />
        <mesh position={[0, -0.152, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.085, 0.0025, 12, 96]} />
          <meshStandardMaterial {...brass} />
        </mesh>
        <mesh position={[0, -0.117, 0]}>
          <sphereGeometry args={[0.036, 40, 24]} />
          <meshBasicMaterial color="#fffce7" toneMapped={false} />
        </mesh>
      </group>
    </group>
    <primitive object={target} position={[-0.345, 0, 0.294]} />
    <spotLight ref={light} target={target} position={[-0.064, 0.278, 0.07]} angle={0.85} penumbra={0.83}
      color="#ffcf90" distance={1.8} intensity={initial.current} decay={2}
      castShadow shadow-mapSize={[512, 512]} shadow-camera-near={0.055} shadow-radius={3}
      shadow-bias={-0.00025} shadow-normalBias={0.001} />
  </group>
}
