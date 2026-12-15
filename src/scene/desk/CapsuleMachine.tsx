import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { BufferGeometry, ExtrudeGeometry, Float32BufferAttribute, MathUtils, Path, Shape, Vector2, Vector3, type Group, type MeshPhysicalMaterial } from 'three'
import { CAPSULE_RADIUS, GLASS_THICKNESS, GLOBE_CENTER_Y, GLOBE_HEIGHT_RADIUS, GLOBE_RADIUS, capsules } from '../../gacha/capsuleMotion'
import { CapsulesInGlobe } from './CapsulesInGlobe'
import { U, type Point3 } from './layout'
import { Block, Cyl, TurnedPart } from './Parts'
import { paintFineRelief, usePaintedTexture } from './textures'

const enamel = { ior: 1.49, clearcoat: 0.46, clearcoatRoughness: 0.245 }
const enamelRed = '#ba5a41'
const wheelFace: Point3 = [Math.PI / 2, 0, 0]
const baseProfile = [
  [0.12, 0], [0.127, 0.001], [0.132, 0.0045], [0.134, 0.009], [0.134, 0.021],
  [0.133, 0.0295], [0.132, 0.034], [0.127, 0.038], [0.116, 0.042], [0.099, 0.042],
] as const
const collarProfile = [
  [0, 0.197], [0.101, 0.197], [0.106, 0.199], [0.111, 0.202], [0.112, 0.205],
  [0.109, 0.209], [0.103, 0.212], [0.097, 0.213], [0.094, 0.216], [0, 0.216],
] as const
const capProfile = [
  [0, 0.45], [0.082, 0.45], [0.096, 0.451], [0.103, 0.454], [0.106, 0.457], [0.106, 0.46],
  [0.102, 0.463], [0.098, 0.465], [0.095, 0.471], [0.09, 0.479], [0.081, 0.485],
  [0.068, 0.491], [0.052, 0.496], [0.036, 0.501], [0.021, 0.503], [0, 0.503],
] as const
const wheelProfile = [
  [0, 0], [0.024, 0], [0.027, 0.002], [0.028, 0.0045], [0.027, 0.007], [0.026, 0.008],
  [0.024, 0.009], [0.023, 0.011], [0.02, 0.012], [0.018, 0.0125], [0, 0.0125],
] as const

const globe = Array.from({ length: 52 }, (_, index) => {
  const theta = MathUtils.lerp(2.54, 0.63, index / 51)
  return new Vector2(GLOBE_RADIUS * Math.sin(theta), GLOBE_CENTER_Y + GLOBE_HEIGHT_RADIUS * Math.cos(theta))
})
const glassProfile = [...globe, ...[...globe].reverse().map(({ x, y }) => new Vector2(x - GLASS_THICKNESS, y)), globe[0]]

// Use Fresnel transparency for the overview and sample refraction only in the close-up.
const overviewGlass: MeshPhysicalMaterial['onBeforeCompile'] = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
    float glassEdge = pow(1.0 - max(dot(normal, normalize(vViewPosition)), 0.0), 2.2);
    diffuseColor.a *= mix(0.065, 0.69, glassEdge);
    #include <opaque_fragment>
  `)
}

const archBottom = 0.041
const archShoulder = 0.081
const archRadius = 0.038

function nozzleOutline(path: Path, halfWidth: number, bottom: number, shoulder: number, height: number) {
  path.moveTo(-halfWidth, bottom)
  path.lineTo(halfWidth, bottom)
  path.lineTo(halfWidth, shoulder)
  path.bezierCurveTo(halfWidth, shoulder + height * 0.5523, halfWidth * 0.5523, shoulder + height, 0, shoulder + height)
  path.bezierCurveTo(-halfWidth * 0.5523, shoulder + height, -halfWidth, shoulder + height * 0.5523, -halfWidth, shoulder)
  path.closePath()
}

function mouthGeometry() {
  const outline = new Shape()
  const opening = new Path()
  nozzleOutline(outline, 0.05, archBottom - 0.006, archShoulder, archRadius + 0.008)
  nozzleOutline(opening, 0.041, archBottom, archShoulder, archRadius)
  outline.holes.push(opening)
  return new ExtrudeGeometry(outline, { depth: 0.012, bevelSize: 0.00165, bevelThickness: 0.00165, bevelSegments: 4, curveSegments: 20 })
}

type ShellRow = readonly [radius: number, y: number, exponent: number, opening: number]

function shellPoint(out: Vector3, [radius, y, exponent]: ShellRow, theta: number) {
  const sx = Math.sin(theta)
  const sz = Math.cos(theta)
  const contour = radius / (Math.abs(sx) ** exponent + Math.abs(sz) ** exponent) ** (1 / exponent)
  return out.set(sx * contour, y, sz * contour * 0.95)
}

// From a rounded-square foot to a circular neck, with the opening omitted from each row.
function machineShell(rows: readonly ShellRow[]) {
  const around = 100
  const stride = around + 1
  const positions: number[] = []
  const normals: number[] = []
  const uv: number[] = []
  const faces: number[] = []
  const point = new Vector3()
  const aroundTangent = new Vector3()
  const verticalTangent = new Vector3()
  const end = new Vector3()
  rows.forEach((row, index) => {
    const [, y, , opening] = row
    const below = rows[Math.max(0, index - 1)]
    const above = rows[Math.min(rows.length - 1, index + 1)]
    for (let vertex = 0; vertex <= around; vertex += 1) {
      const theta = MathUtils.lerp(opening, 2 * Math.PI - opening, vertex / around)
      shellPoint(point, row, theta)
      positions.push(point.x, point.y, point.z)
      uv.push(theta / (2 * Math.PI), y / 0.203)
      shellPoint(aroundTangent, row, theta + 0.001).sub(shellPoint(end, row, theta - 0.001))
      shellPoint(verticalTangent, above, theta).sub(shellPoint(end, below, theta))
      aroundTangent.cross(verticalTangent).normalize()
      normals.push(aroundTangent.x, aroundTangent.y, aroundTangent.z)
    }
  })
  for (let row = 0; row < rows.length - 1; row += 1) {
    for (let vertex = 0; vertex < around; vertex += 1) {
      const first = row * stride + vertex
      const above = first + stride
      faces.push(first, first + 1, above, above, first + 1, above + 1)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geometry.setIndex(faces)
  return geometry
}

function bodyShell() {
  const waist = Array.from({ length: 39 }, (_, index) => {
    const t = index / 38
    const y = MathUtils.lerp(0.038, 0.202, t)
    const radius = 0.104 + 0.025 * (1 - t) ** 1.22 - 0.0016 * Math.sin(t * Math.PI)
    const arc = MathUtils.clamp((y - archShoulder) / archRadius, 0, 1)
    const openHalfWidth = y >= archShoulder + archRadius ? 0 : 0.0415 * Math.sqrt(1 - arc * arc)
    return [radius, y, MathUtils.lerp(3.45, 2, MathUtils.smoothstep(t, 0, 0.91)), Math.atan2(openHalfWidth, radius * 0.95)] as const
  })
  return machineShell(waist)
}
const makerStar = new Shape()
for (let index = 0; index < 10; index += 1) {
  const angle = Math.PI * 0.5 + index * Math.PI / 5
  const radius = index % 2 ? 0.0051 : 0.0107
  const x = Math.cos(angle) * radius
  const y = Math.sin(angle) * radius
  if (index === 0) makerStar.moveTo(x, y)
  else makerStar.lineTo(x, y)
}
makerStar.closePath()

function Capsule({ color }: { color: string }) {
  return (
    <>
      <mesh castShadow>
        <sphereGeometry args={[CAPSULE_RADIUS, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color={color} ior={1.47} roughness={0.21} clearcoat={0.68} clearcoatRoughness={0.15} />
      </mesh>
      <mesh rotation={[Math.PI, 0, 0]} castShadow>
        <sphereGeometry args={[CAPSULE_RADIUS, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial color={color} ior={1.47} roughness={0.33} clearcoat={0.52} clearcoatRoughness={0.21} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[CAPSULE_RADIUS * 0.997, 0.00038, 6, 32]} />
        <meshStandardMaterial color={color} roughness={0.61} />
      </mesh>
    </>
  )
}

// 出蛋动作（GDD 13.1）：旋钮转一圈，扭蛋滚到机器前的桌面。动作简洁，不加黄色粒子或环绕特效。
const CAPSULE_DROP_SECONDS = 0.9
const DROP_START: Point3 = [0, 0.073, 0.113]
const DROP_REST: Point3 = [0, CAPSULE_RADIUS, 0.225]

// 趣味知识：台式扭蛋机，底座 + 机身 + 球罩 + 顶盖，总高约 0.53m。
export function CapsuleMachine({ dispense, focused, lifted, reduced }: {
  dispense: number; focused: boolean; lifted: boolean; reduced: boolean
}) {
  const knob = useRef<Group>(null)
  const drop = useRef<Group>(null)
  const progress = useRef(1)
  const seen = useRef(dispense)
  const gl = useThree((state) => state.gl)
  const invalidate = useThree((state) => state.invalidate)
  const color = capsules[dispense % capsules.length].color
  const speckle = usePaintedTexture(paintFineRelief, 384, 256, false)
  const { foot, body, rim, tunnel } = useMemo(() => {
    const mouthBack = new Shape()
    nozzleOutline(mouthBack, 0.043, archBottom - 0.002, archShoulder, archRadius + 0.001)
    return {
      foot: machineShell(baseProfile.map(([radius, y]) => [radius, y, 3.45, 0])),
      body: bodyShell(), rim: mouthGeometry(),
      tunnel: new ExtrudeGeometry(mouthBack, { depth: 0.003, bevelEnabled: false, curveSegments: 18 }),
    }
  }, [])
  useEffect(() => () => { foot.dispose(); body.dispose(); rim.dispose(); tunnel.dispose() }, [foot, body, rim, tunnel])

  useEffect(() => {
    if (dispense === seen.current) return
    seen.current = dispense
    progress.current = reduced ? 1 : 0
    if (reduced) gl.shadowMap.needsUpdate = true
    invalidate()
  }, [dispense, reduced, gl, invalidate])

  useFrame((_, dt) => {
    const running = progress.current < 1
    if (running) progress.current = Math.min(1, progress.current + Math.min(dt, 0.06) / CAPSULE_DROP_SECONDS)
    const t = progress.current

    // 前 55%：旋钮缓入缓出转一整圈
    const spin = Math.min(1, t / 0.55)
    const turned = spin < 0.5 ? 2 * spin * spin : 1 - Math.pow(-2 * spin + 2, 2) / 2
    if (knob.current) knob.current.rotation.z = -turned * Math.PI * 2

    // 后 70%：扭蛋从出蛋口滚到桌面
    const roll = MathUtils.clamp((t - 0.3) / 0.7, 0, 1)
    const out = 1 - Math.pow(1 - roll, 3)
    if (drop.current) {
      drop.current.visible = dispense > 0 && roll > 0
      drop.current.position.set(
        DROP_START[0],
        MathUtils.lerp(DROP_START[1], DROP_REST[1], out),
        MathUtils.lerp(DROP_START[2], DROP_REST[2], out),
      )
      drop.current.rotation.x = (DROP_REST[2] - DROP_START[2]) * out / CAPSULE_RADIUS
    }

    if (running) {
      // 扭蛋在动，阴影贴图需要跟着刷新
      gl.shadowMap.needsUpdate = true
      invalidate()
    }
  })

  return (
    <group scale={U}>
      <mesh geometry={foot} castShadow receiveShadow>
        <meshPhysicalMaterial color={enamelRed} roughness={0.36} {...enamel} />
      </mesh>
      <mesh geometry={body} castShadow receiveShadow>
        <meshPhysicalMaterial color="#eed6b3" roughness={0.38} bumpMap={speckle} bumpScale={0.00012} {...enamel} />
      </mesh>
      <mesh geometry={tunnel} position-z={0.08} receiveShadow>
        <meshStandardMaterial color="#38251e" roughness={0.96} />
      </mesh>
      <mesh geometry={rim} position-z={0.119} castShadow receiveShadow>
        <meshPhysicalMaterial color={enamelRed} roughness={0.36} {...enamel} />
      </mesh>
      <Block size={[0.084, 0.011, 0.068]} position={[0, 0.034, 0.125]} rotation={[0.11, 0, 0]}
        color="#b76147" radius={0.005} segments={5} roughness={0.43} physical={enamel} />
      <Block size={[0.087, 0.009, 0.012]} position={[0, 0.034, 0.157]} color="#b6553d" radius={0.0042} segments={4} roughness={0.37} physical={enamel} />
      <mesh position={[-0.054, 0.146, 0.102]} rotation={[0, -0.41, 0]} castShadow>
        <extrudeGeometry args={[makerStar, { depth: 0.0012, bevelSize: 0.00045, bevelThickness: 0.00045, bevelSegments: 2 }]} />
        <meshStandardMaterial color="#c59761" metalness={0.48} roughness={0.38} />
      </mesh>
      <group position={[0.041, 0.151, 0.103]} rotation={[0, 0.29, 0]}>
        <TurnedPart profile={wheelProfile} rotation={wheelFace} color="#9a4431" roughness={0.36} physical={enamel} />
        <group ref={knob} position={[0, 0, 0.007]}>
          <TurnedPart profile={wheelProfile} rotation={wheelFace} color="#dcb484" roughness={0.33} metalness={0.31} physical={enamel} />
          <mesh position-z={0.012}>
            <torusGeometry args={[0.0248, 0.00092, 8, 64]} />
            <meshStandardMaterial color="#e7c997" roughness={0.26} metalness={0.53} />
          </mesh>
          <Block size={[0.0095, 0.032, 0.006]} position={[0, 0, 0.015]} color="#e1b879" radius={0.0028} segments={4} roughness={0.33} metalness={0.41} />
        </group>
      </group>
      <TurnedPart profile={collarProfile} color={enamelRed} roughness={0.33} physical={enamel} />
      <Cyl r={0.092} h={0.004} position={[0, 0.214, 0]} color="#967656" roughness={0.55} metalness={0.43} />
      <CapsulesInGlobe lifted={lifted} draws={dispense} reduced={reduced} />
      <mesh renderOrder={2}>
        <latheGeometry args={[focused ? glassProfile : globe, 96]} />
        {focused ? (
          <meshPhysicalMaterial key="refraction" color="#fff5e8" roughness={0.08} ior={1.48} transmission={0.96} thickness={GLASS_THICKNESS}
            attenuationColor="#e5cdac" attenuationDistance={0.15} clearcoat={0.61} clearcoatRoughness={0.1} transparent opacity={0.46} depthWrite={false} />
        ) : (
          <meshPhysicalMaterial key="reflections" color="#b8a38d" roughness={0.085} ior={1.48} clearcoat={0.84} clearcoatRoughness={0.12}
            transparent depthWrite={false} onBeforeCompile={overviewGlass} />
        )}
      </mesh>
      <TurnedPart profile={capProfile} color={enamelRed} roughness={0.3} physical={enamel} />
      <Cyl r={0.012} h={0.009} position={[0, 0.507, 0]} color="#a74c37" roughness={0.36} />
      <mesh position={[0, 0.521, 0]} scale={[1, 0.87, 1]} castShadow>
        <sphereGeometry args={[0.019, 48, 28]} />
        <meshPhysicalMaterial color={enamelRed} roughness={0.3} {...enamel} />
      </mesh>
      <group ref={drop} position={DROP_REST} visible={false}><Capsule color={color} /></group>
    </group>
  )
}
