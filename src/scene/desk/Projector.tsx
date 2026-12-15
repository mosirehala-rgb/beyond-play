import { useEffect, useMemo } from 'react'
import { BufferGeometry, ExtrudeGeometry, Float32BufferAttribute, Path, Quaternion, Shape, Vector3, type Texture } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { LENS_LOCAL, PLACEMENT, PROJECTOR_LENS, SCREEN, U, type Point3 } from './layout'
import { Block, Cyl, FaceFrame, RepeatedParts, TurnedPart } from './Parts'
import { paintFineRelief, usePaintedTexture } from './textures'

type ShellRing = readonly [y: number, width: number, depth: number, radius: number]

// The curves of the shell continue across its sidewalls, beltline and upper shoulders.
const lowerShell: readonly ShellRing[] = [
  [0.012, 0.283, 0.199, 0.017], [0.014, 0.303, 0.213, 0.02], [0.019, 0.32, 0.227, 0.023],
  [0.026, 0.33, 0.235, 0.025], [0.037, 0.335, 0.237, 0.024],
  [0.069, 0.338, 0.238, 0.022], [0.078, 0.336, 0.237, 0.022], [0.083, 0.329, 0.23, 0.021],
]
const seam: readonly ShellRing[] = [[0.079, 0.327, 0.229, 0.022], [0.087, 0.326, 0.228, 0.022]]
const upperShell: readonly ShellRing[] = [
  [0.084, 0.33, 0.231, 0.023], [0.086, 0.341, 0.24, 0.025], [0.091, 0.345, 0.242, 0.024],
  [0.1, 0.344, 0.24, 0.023], [0.108, 0.335, 0.23, 0.022], [0.116, 0.32, 0.216, 0.02],
  [0.12, 0.301, 0.2, 0.018], [0.121, 0.263, 0.177, 0.014],
]

function shellGeometry(profile: readonly ShellRing[]) {
  const positions: number[] = []
  const uv: number[] = []
  const indices: number[] = []
  const perCorner = 12
  const perRing = perCorner * 4
  for (const [y, width, depth, radius] of profile) {
    for (let corner = 0; corner < 4; corner += 1) {
      const quadrant = corner * Math.PI / 2
      const centerX = Math.sign(Math.cos(quadrant + Math.PI / 4)) * (width / 2 - radius)
      const centerZ = Math.sign(Math.sin(quadrant + Math.PI / 4)) * (depth / 2 - radius)
      for (let sample = 0; sample < perCorner; sample += 1) {
        const angle = quadrant + sample / (perCorner - 1) * Math.PI / 2
        const x = centerX + Math.cos(angle) * radius
        const z = centerZ + Math.sin(angle) * radius
        positions.push(x, y, z)
        uv.push(0.5 + x / 0.345 + y * 0.27, 0.5 + z / 0.242 + y * 2.4)
      }
    }
  }

  for (let layer = 1; layer < profile.length; layer += 1) {
    const lower = (layer - 1) * perRing
    const upper = layer * perRing
    for (let side = 0; side < perRing; side += 1) {
      const next = (side + 1) % perRing
      indices.push(lower + side, upper + side, lower + next, lower + next, upper + side, upper + next)
    }
  }
  const last = (profile.length - 1) * perRing
  const bottom = positions.length / 3
  const top = bottom + 1
  positions.push(0, profile[0][0], 0, 0, profile[profile.length - 1][0], 0)
  uv.push(0.5, 0.5, 0.5, 0.5)
  for (let side = 0; side < perRing; side += 1) {
    const next = (side + 1) % perRing
    indices.push(bottom, side, next, top, last + next, last + side)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function Shell({ profile, color, roughness, texture }: { profile: readonly ShellRing[]; color: string; roughness: number; texture?: Texture }) {
  const geometry = useMemo(() => shellGeometry(profile), [profile])
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshPhysicalMaterial color={color} ior={1.48} roughness={roughness} bumpMap={texture} bumpScale={0.00014}
        clearcoat={0.33} clearcoatRoughness={0.27} />
    </mesh>
  )
}

const trayProfile = [
  [0, 0.119], [0.103, 0.119], [0.117, 0.121], [0.125, 0.124], [0.129, 0.129], [0.129, 0.134],
  [0.125, 0.136], [0.124, 0.147], [0.126, 0.15], [0.126, 0.153], [0.123, 0.155], [0.119, 0.155],
  [0.117, 0.151], [0.117, 0.137], [0.112, 0.135], [0, 0.135],
] as const
const hubProfile = [
  [0, 0.133], [0.046, 0.133], [0.049, 0.138], [0.049, 0.149], [0.046, 0.151],
  [0.039, 0.152], [0.033, 0.158], [0.03, 0.172], [0.027, 0.176], [0, 0.176],
] as const
const lensAngle = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0),
  new Vector3(...SCREEN.center).sub(new Vector3(...PLACEMENT.library).add(new Vector3(...PROJECTOR_LENS))).normalize())
const lensRetainer = [[0.019, -0.007], [0.02, -0.003], [0.02, 0.003], [0.0187, 0.005], [0.0157, 0.005], [0.0154, 0.0025]] as const
const trayZ = -0.012
const slideTints = ['#e9dcc6', '#d5c5aa', '#f4e8d3', '#e0d0b7', '#e8d7ba']
const slides = Array.from({ length: 48 }, (_, index) => {
  const angle = index / 48 * 2 * Math.PI
  return { at: [Math.cos(angle) * 0.083, 0.148 + 0.0017 * Math.sin(index * 1.7), trayZ + Math.sin(angle) * 0.083] as Point3,
    rotation: [0, -angle, 0] as Point3, color: slideTints[index % slideTints.length] }
})
const sideSlots = Array.from({ length: 9 }, (_, index) => ({ at: [0.1668, 0.049, -0.064 + index * 0.012] as Point3 }))

function slit(path: Path, x: number, y: number, width: number, r: number) {
  const half = width / 2 - r
  path.moveTo(x - half, y - r)
  path.lineTo(x + half, y - r)
  path.absarc(x + half, y, r, -Math.PI / 2, Math.PI / 2, false)
  path.lineTo(x - half, y + r)
  path.absarc(x - half, y, r, Math.PI / 2, 3 * Math.PI / 2, false)
  path.closePath()
}

function Vent() {
  const grille = useMemo(() => {
    const panel = new Shape()
    // A face plate with seven apertures. The cavities behind them sit below the enamel surface.
    const left = -0.0735
    const right = 0.0735
    const top = 0.025
    const corner = 0.009
    panel.moveTo(left + corner, -top)
    panel.lineTo(right - corner, -top)
    panel.quadraticCurveTo(right, -top, right, -top + corner)
    panel.lineTo(right, top - corner)
    panel.quadraticCurveTo(right, top, right - corner, top)
    panel.lineTo(left + corner, top)
    panel.quadraticCurveTo(left, top, left, top - corner)
    panel.lineTo(left, -top + corner)
    panel.quadraticCurveTo(left, -top, left + corner, -top)
    panel.closePath()
    for (let index = -3; index <= 3; index += 1) {
      const slot = new Path()
      slit(slot, 0, index * 0.0055, 0.132 - Math.abs(index) * 0.004, 0.00113)
      panel.holes.push(slot)
    }
    return new ExtrudeGeometry(panel, { depth: 0.001, bevelSize: 0.00035, bevelThickness: 0.00035, bevelSegments: 2, curveSegments: 8 })
  }, [])
  useEffect(() => () => grille.dispose(), [grille])

  return (
    <group position={[-0.07, 0.0525, 0.119]}>
      <Block size={[0.138, 0.04, 0.002]} position={[0, 0, 0.0001]} radius={0.0008} color="#8d7760" roughness={0.87} />
      <mesh geometry={grille} position-z={0.0018} castShadow receiveShadow>
        <meshPhysicalMaterial color="#dfcdb1" ior={1.49} roughness={0.39} clearcoat={0.3} clearcoatRoughness={0.26} />
      </mesh>
    </group>
  )
}

export function Projector() {
  const grain = usePaintedTexture(paintFineRelief, 384, 256, false)
  const slide = useMemo(() => new RoundedBoxGeometry(0.068, 0.024, 0.0025, 1, 0.0011), [])
  useEffect(() => () => slide.dispose(), [slide])
  return (
    <group scale={U}>
      {[[-0.126, -0.073], [0.126, -0.073], [-0.126, 0.077], [0.126, 0.077]].map(([x, z]) => (
        <Cyl key={`${x}-${z}`} r={0.012} rTop={0.015} h={0.018} position={[x, 0.009, z]} color="#353029" roughness={0.87} segments={24} />
      ))}
      <Shell profile={lowerShell} color="#decbb1" roughness={0.39} texture={grain} />
      <Shell profile={seam} color="#302822" roughness={0.71} />
      <Shell profile={upperShell} color="#f2e5ce" roughness={0.32} texture={grain} />
      <Vent />
      <group position={[0.088, 0.051, 0.12]}>
        <FaceFrame size={[0.108, 0.047]} opening={[0.099, 0.039]} radius={0.007} depth={0.003}
          position={[0, 0, 0.0011]} color="#bcaa91" roughness={0.42} metalness={0.19} />
        <Block size={[0.101, 0.041, 0.002]} color="#2d2420" roughness={0.54} radius={0.0009} />
        {[-0.029, -0.005].map((x) => (
          <Block key={x} size={[0.018, 0.016, 0.006]} position={[x, 0.003, 0.004]} radius={0.0021} segments={3}
            color="#e0d2ac" roughness={0.51} physical={{ ior: 1.47, clearcoat: 0.22 }} />
        ))}
        <Block size={[0.013, 0.009, 0.004]} position={[0.027, 0.008, 0.003]} radius={0.0021} color="#dc5931" roughness={0.25}
          emissive="#de3817" emissiveIntensity={0.26} physical={{ ior: 1.5, clearcoat: 0.6 }} />
        <Block size={[0.011, 0.0022, 0.003]} position={[0.026, -0.01, 0.0021]} radius={0.0006} color="#8a7a64" roughness={0.65} />
      </group>
      <RepeatedParts items={sideSlots} shape={<boxGeometry args={[0.004, 0.024, 0.003]} />} color="#3f3a31" roughness={0.8} />
      <TurnedPart profile={trayProfile} position={[0, 0, trayZ]} color="#362d28" roughness={0.38}
        physical={{ ior: 1.5, clearcoat: 0.32, clearcoatRoughness: 0.31 }} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1328, trayZ]}>
        <torusGeometry args={[0.126, 0.00115, 8, 96]} />
        <meshStandardMaterial color="#8b7866" metalness={0.62} roughness={0.37} />
      </mesh>
      <RepeatedParts items={slides} shape={<primitive object={slide} attach="geometry" />} color="#ffffff" roughness={0.57} castShadow />
      <TurnedPart profile={hubProfile} position={[0, 0, -0.04]} color="#332821" roughness={0.37}
        physical={{ ior: 1.5, clearcoat: 0.28, clearcoatRoughness: 0.28 }} />
      <group position={LENS_LOCAL} quaternion={lensAngle}>
        <TurnedPart profile={lensRetainer} color="#8f795f" roughness={0.29} metalness={0.63} />
        <Cyl r={0.016} h={0.005} position={[0, 0, 0]} color="#423127" roughness={0.64} />
        <mesh position={[0, 0.003, 0]} scale={[1, 0.23, 1]}>
          <sphereGeometry args={[0.0154, 48, 18, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial color="#ffe3a7" emissive="#ffd193" emissiveIntensity={1.2} ior={1.51}
            roughness={0.15} clearcoat={0.83} clearcoatRoughness={0.15} />
        </mesh>
      </group>
    </group>
  )
}
