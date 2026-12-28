import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { BufferGeometry, ExtrudeGeometry, Float32BufferAttribute, MathUtils, Path, Shape, Vector2, Vector3, type Group, type MeshPhysicalMaterial } from 'three'
import { GLASS_THICKNESS, GLOBE_CENTER_Y, GLOBE_HEIGHT_RADIUS, GLOBE_RADIUS } from '../../gacha/capsuleMotion'
import { drawSeconds, gachaTiming, type GachaDraw, type PlayCapsuleSound } from '../../gacha/timeline'
import { LightStrip } from './LightStrip'
import { CapsulePrize } from './CapsulePrize'
import { CapsulesInGlobe } from './CapsulesInGlobe'
import { U, type Point3 } from './layout'
import { Block, Cyl, RepeatedParts, TurnedPart } from './Parts'
import { paintFineRelief, usePaintedTexture } from './textures'

const enamel = { ior: 1.49, clearcoat: 0.24, clearcoatRoughness: 0.22, specularIntensity: 0.52 }
const enamelRed = '#B63B35'
const brass = { color: '#e5bd84', metalness: 0.88, roughness: 0.215 }
const wheelFace: Point3 = [Math.PI / 2, 0, 0]
const baseProfile = [
  [0.118, 0.002], [0.127, 0.003], [0.132, 0.005], [0.135, 0.008], [0.136, 0.011],
  [0.1355, 0.013], [0.1338, 0.0145], [0.133, 0.016], [0.133, 0.021], [0.1328, 0.029],
  [0.132, 0.033], [0.1305, 0.035], [0.127, 0.037], [0.118, 0.0385], [0.099, 0.0385],
] as const
const collarProfile = [
  [0, 0.1935], [0.102, 0.1935], [0.107, 0.194], [0.11, 0.1955], [0.111, 0.1975],
  [0.111, 0.199], [0.1095, 0.2], [0.1095, 0.201], [0.1125, 0.202], [0.114, 0.204],
  [0.114, 0.206], [0.113, 0.208], [0.109, 0.2105], [0.101, 0.213], [0.096, 0.216], [0, 0.216],
] as const
const capProfile = [
  [0, 0.45], [0.089, 0.45], [0.098, 0.451], [0.104, 0.453], [0.106, 0.455],
  [0.1065, 0.457], [0.106, 0.459], [0.103, 0.461], [0.099, 0.462], [0.0975, 0.463],
  [0.097, 0.465], [0.095, 0.4705], [0.092, 0.475], [0.086, 0.481], [0.078, 0.486],
  [0.066, 0.4915], [0.052, 0.496], [0.036, 0.5], [0.021, 0.502], [0, 0.502],
] as const
const wheelProfile = [
  [0, 0], [0.024, 0], [0.027, 0.002], [0.028, 0.0045], [0.027, 0.007], [0.026, 0.008],
  [0.024, 0.009], [0.023, 0.011], [0.02, 0.012], [0.018, 0.0125], [0, 0.0125],
] as const
const escutcheon = [
  [0, -0.006], [0.029, -0.006], [0.033, -0.003], [0.034, 0],
  [0.0335, 0.003], [0.031, 0.0065], [0.029, 0.0075], [0.028, 0.007], [0.0275, 0.005], [0, 0.005],
] as const
const wheelKnurling = Array.from({ length: 40 }, (_, index) => {
  const angle = index * 2 * Math.PI / 40
  return {
    at: [0.0269 * Math.sin(angle), 0.0269 * Math.cos(angle), 0.0052] as Point3,
    rotation: [0, 0, -angle] as Point3,
  }
})

const globe = Array.from({ length: 52 }, (_, index) => {
  const theta = MathUtils.lerp(2.54, 0.63, index / 51)
  return new Vector2(GLOBE_RADIUS * Math.sin(theta), GLOBE_CENTER_Y + GLOBE_HEIGHT_RADIUS * Math.cos(theta))
})
const glassProfile = [...globe, ...[...globe].reverse().map(({ x, y }) => new Vector2(x - GLASS_THICKNESS, y)), globe[0]]

// Use Fresnel transparency for the overview and sample refraction only in the close-up.
const overviewGlass: MeshPhysicalMaterial['onBeforeCompile'] = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
    float glassEdge = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0);
    // Keep the window reflections bright even where the glass itself is clear.
    float reflected = dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722));
    diffuseColor.a *= min(0.88, 0.045 + 0.64 * glassEdge + 0.46 * smoothstep(0.11, 0.74, reflected));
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

function mouthGeometry(lining = false) {
  const outline = new Shape()
  const opening = new Path()
  nozzleOutline(outline, lining ? 0.046 : 0.05, archBottom - 0.006, archShoulder, archRadius + (lining ? 0.004 : 0.008))
  nozzleOutline(opening, lining ? 0.039 : 0.041, archBottom, archShoulder, archRadius - (lining ? 0.002 : 0))
  outline.holes.push(opening)
  return new ExtrudeGeometry(outline, { depth: lining ? 0.046 : 0.035, bevelSize: 0.0014, bevelThickness: 0.0014, bevelSegments: 4, curveSegments: 20 })
}

// The sloping chute is a continuous U-section with rolled edges, open at the front.
const chute = new Shape()
chute.moveTo(-0.044, 0.01)
chute.quadraticCurveTo(-0.046, 0.014, -0.041, 0.014)
chute.lineTo(-0.036, 0.002)
chute.quadraticCurveTo(-0.033, -0.002, -0.026, -0.002)
chute.lineTo(0.026, -0.002)
chute.quadraticCurveTo(0.033, -0.002, 0.036, 0.002)
chute.lineTo(0.041, 0.014)
chute.quadraticCurveTo(0.046, 0.014, 0.044, 0.01)
chute.lineTo(0.04, -0.004)
chute.quadraticCurveTo(0.039, -0.009, 0.031, -0.009)
chute.lineTo(-0.031, -0.009)
chute.quadraticCurveTo(-0.039, -0.009, -0.04, -0.004)
chute.closePath()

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

// 趣味知识：台式扭蛋机，底座 + 机身 + 球罩 + 顶盖，总高约 0.53m。
export function CapsuleMachine({ draw, playCapsule, focused, lifted, reduced }: {
  draw: GachaDraw | null; playCapsule: PlayCapsuleSound; focused: boolean; lifted: boolean; reduced: boolean
}) {
  const knob = useRef<Group>(null)
  const animation = reduced || draw?.reduced ? null : draw
  const gl = useThree((state) => state.gl)
  const invalidate = useThree((state) => state.invalidate)
  const speckle = usePaintedTexture(paintFineRelief, 384, 256, false)
  const { foot, pad, body, rim, lining, tunnel } = useMemo(() => {
    const mouthBack = new Shape()
    nozzleOutline(mouthBack, 0.043, archBottom - 0.002, archShoulder, archRadius + 0.001)
    return {
      foot: machineShell(baseProfile.map(([radius, y]) => [radius, y, 3.45, 0])),
      pad: machineShell([[0.121, 0, 3.45, 0], [0.125, 0.0008, 3.45, 0], [0.125, 0.003, 3.45, 0]]),
      body: bodyShell(), rim: mouthGeometry(), lining: mouthGeometry(true),
      tunnel: new ExtrudeGeometry(mouthBack, { depth: 0.003, bevelEnabled: false, curveSegments: 18 }),
    }
  }, [])
  useEffect(() => () => {
    for (const shape of [foot, pad, body, rim, lining, tunnel]) shape.dispose()
  }, [foot, pad, body, rim, lining, tunnel])

  useEffect(() => { invalidate() }, [draw, invalidate])

  useFrame(() => {
    if (!knob.current) return
    const elapsed = animation ? drawSeconds(animation) : 0
    const turn = MathUtils.clamp((elapsed - gachaTiming.windup) / (gachaTiming.turnEnd - gachaTiming.windup), 0, 1)
    const windup = elapsed < gachaTiming.turnEnd ? Math.sin(Math.PI * Math.min(1, elapsed / (2 * gachaTiming.windup))) : 0
    const steps = turn * 6
    const step = Math.floor(steps)
    const angle = 0.18 * windup - (step + MathUtils.smoothstep(steps - step, 0, 0.82)) * Math.PI / 3
    if (knob.current.rotation.z !== angle) {
      knob.current.rotation.z = angle
      gl.shadowMap.needsUpdate = true
    }
    if (elapsed > 0 && elapsed < gachaTiming.turnEnd) invalidate()
  })

  return (
    <group scale={U}>
      <mesh geometry={pad} receiveShadow>
        <meshStandardMaterial color="#352821" roughness={0.82} />
      </mesh>
      <mesh geometry={foot} castShadow receiveShadow>
        <meshPhysicalMaterial color={enamelRed} roughness={0.3} {...enamel} />
      </mesh>
      <mesh geometry={body} castShadow receiveShadow>
        <meshPhysicalMaterial color="#f0d9b6" roughness={0.32} bumpMap={speckle} bumpScale={0.00009} {...enamel} />
      </mesh>
      <mesh geometry={tunnel} position-z={0.08} receiveShadow>
        <meshStandardMaterial color="#211812" roughness={0.96} />
      </mesh>
      <mesh geometry={lining} position-z={0.081} receiveShadow>
        <meshStandardMaterial color="#523424" roughness={0.69} />
      </mesh>
      <mesh geometry={rim} position-z={0.096} castShadow receiveShadow>
        <meshPhysicalMaterial color={enamelRed} roughness={0.32} {...enamel} />
      </mesh>
      <mesh position={[0, 0.046, 0.1]} rotation-x={0.235} castShadow receiveShadow>
        <extrudeGeometry args={[chute, { depth: 0.066, bevelSize: 0.001, bevelThickness: 0.001, bevelSegments: 4, curveSegments: 8 }]} />
        <meshPhysicalMaterial color="#c05138" roughness={0.31} {...enamel} />
      </mesh>
      <mesh position={[-0.054, 0.146, 0.09375]} rotation={[-0.269, -0.4, 0]} castShadow>
        <extrudeGeometry args={[makerStar, { depth: 0.0012, bevelSize: 0.00045, bevelThickness: 0.00045, bevelSegments: 2 }]} />
        <meshStandardMaterial {...brass} />
      </mesh>
      <group position={[0.041, 0.151, 0.096]} rotation={[-0.212, 0.295, 0]}>
        <group name="gacha-knob-anchor" position-z={0.032} />
        <TurnedPart profile={escutcheon} rotation={wheelFace} color="#913420" roughness={0.32} physical={enamel} />
        <mesh position-z={0.0072}>
          <torusGeometry args={[0.0302, 0.00086, 8, 64]} />
          <meshStandardMaterial {...brass} />
        </mesh>
        <group position-z={0.0076}>
          <LightStrip draw={animation} radius={0.0306} width={0.00195} count={18} delay={0} />
        </group>
        <group ref={knob} position={[0, 0, 0.007]}>
          <TurnedPart profile={wheelProfile} rotation={wheelFace} {...brass} />
          <RepeatedParts items={wheelKnurling} shape={<boxGeometry args={[0.0011, 0.003, 0.0042]} />} {...brass} />
          <Cyl r={0.021} h={0.0022} rotation={wheelFace} position={[0, 0, 0.012]} color="#7f3222" roughness={0.35} physical={enamel} />
          <mesh position-z={0.013}>
            <torusGeometry args={[0.0205, 0.0011, 10, 64]} />
            <meshStandardMaterial {...brass} />
          </mesh>
          <Block size={[0.011, 0.038, 0.011]} position={[0, 0, 0.018]} radius={0.0045} segments={5} {...brass} />
          <Block size={[0.0016, 0.023, 0.001]} position={[0, 0, 0.0235]} radius={0.00049} color="#452c20" roughness={0.61} />
        </group>
      </group>
      <TurnedPart profile={collarProfile} color={enamelRed} roughness={0.33} physical={enamel} />
      <Cyl r={0.096} h={0.004} position={[0, 0.2142, 0]} color="#674638" roughness={0.68} />
      {[[0.11, 0.2001], [0.098, 0.4625]].map(([radius, y]) => (
        <mesh key={y} rotation-x={Math.PI / 2} position-y={y}>
          <torusGeometry args={[radius, 0.00135, 10, 96]} />
          <meshStandardMaterial {...brass} />
        </mesh>
      ))}
      <group rotation-x={Math.PI / 2} position-y={0.201}>
        <LightStrip draw={animation} radius={0.113} width={0.003} count={36} delay={gachaTiming.roll} />
      </group>
      <group rotation-x={Math.PI / 2} position-y={0.4625}>
        <LightStrip draw={animation} radius={0.103} width={0.003} count={32} delay={gachaTiming.roll + 0.12} />
      </group>
      <CapsulesInGlobe lifted={lifted} draw={draw} reduced={reduced} play={playCapsule} />
      <mesh renderOrder={2}>
        <latheGeometry args={[focused ? glassProfile : globe, 96]} />
        {focused ? (
          <meshPhysicalMaterial key="refraction" color="#ffffff" roughness={0.055} ior={1.51} transmission={0.99} thickness={GLASS_THICKNESS}
            attenuationColor="#b9d8d3" attenuationDistance={0.09} specularIntensity={1} transparent opacity={0.84} depthWrite={false} />
        ) : (
          <meshPhysicalMaterial key="reflections" color="#739190" roughness={0.055} ior={1.51} clearcoat={0.58} clearcoatRoughness={0.08}
            transparent depthWrite={false} onBeforeCompile={overviewGlass} />
        )}
      </mesh>
      <TurnedPart profile={capProfile} segments={96} color={enamelRed} roughness={0.285} physical={enamel} />
      <Cyl r={0.017} rTop={0.011} h={0.007} position={[0, 0.504, 0]} {...brass} />
      <mesh position={[0, 0.521, 0]} scale={[1, 0.87, 1]} castShadow>
        <sphereGeometry args={[0.019, 48, 28]} />
        <meshPhysicalMaterial color={enamelRed} roughness={0.3} {...enamel} />
      </mesh>
      {focused && <CapsulePrize draw={draw} reduced={reduced} play={playCapsule} />}
    </group>
  )
}
