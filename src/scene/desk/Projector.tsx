import { useEffect, useMemo } from 'react'
import { BufferGeometry, ExtrudeGeometry, Float32BufferAttribute, Path, Quaternion, Shape, Vector3, type Texture } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { LENS_LOCAL, PLACEMENT, PROJECTOR_LENS, SCREEN, U, type Point3 } from './layout'
import { Block, Cyl, FaceFrame, RepeatedParts, TurnedPart } from './Parts'
import { paintFineRelief, usePaintedTexture } from './textures'

type ShellRing = readonly [y: number, width: number, depth: number, radius: number]

// The curves of the shell continue across its sidewalls, beltline and upper shoulders.
const lowerShell: readonly ShellRing[] = [
  [0.013, 0.286, 0.199, 0.017], [0.014, 0.304, 0.214, 0.02], [0.017, 0.315, 0.224, 0.023],
  [0.021, 0.324, 0.231, 0.024], [0.027, 0.331, 0.235, 0.025], [0.036, 0.335, 0.237, 0.024],
  [0.062, 0.338, 0.238, 0.022], [0.075, 0.338, 0.238, 0.022], [0.079, 0.336, 0.237, 0.022],
  [0.081, 0.334, 0.235, 0.022], [0.082, 0.329, 0.23, 0.021],
]
const seam: readonly ShellRing[] = [[0.08, 0.329, 0.229, 0.022], [0.088, 0.329, 0.229, 0.022]]
const upperShell: readonly ShellRing[] = [
  [0.0845, 0.33, 0.231, 0.023], [0.085, 0.337, 0.236, 0.024], [0.087, 0.342, 0.24, 0.025],
  [0.09, 0.345, 0.242, 0.025], [0.095, 0.345, 0.242, 0.025], [0.1, 0.343, 0.24, 0.025],
  [0.105, 0.339, 0.235, 0.024], [0.111, 0.33, 0.224, 0.023], [0.116, 0.32, 0.215, 0.022],
  [0.119, 0.309, 0.206, 0.021], [0.1205, 0.298, 0.196, 0.019], [0.121, 0.281, 0.178, 0.018],
]

function shellGeometry(profile: readonly ShellRing[]) {
  const positions: number[] = []
  const normals: number[] = []
  const uv: number[] = []
  const indices: number[] = []
  const perCorner = 16
  const perRing = perCorner * 4
  const normal = new Vector3()
  const tangent = new Vector3()
  for (const [layer, [y, width, depth, radius]] of profile.entries()) {
    for (let corner = 0; corner < 4; corner += 1) {
      const quadrant = corner * Math.PI / 2
      const centerX = Math.sign(Math.cos(quadrant + Math.PI / 4)) * (width / 2 - radius)
      const centerZ = Math.sign(Math.sin(quadrant + Math.PI / 4)) * (depth / 2 - radius)
      for (let sample = 0; sample < perCorner; sample += 1) {
        const angle = quadrant + sample / (perCorner - 1) * Math.PI / 2
        const x = centerX + Math.cos(angle) * radius
        const z = centerZ + Math.sin(angle) * radius
        positions.push(x, y, z)
        uv.push(0.5 + x * 2.15 + z * 0.72, 0.5 + z * 2.55 + (y - 0.06) * 2.7)
        // The long straight sides and tiny corner faces must have equal
        // influence on the bevel normal or a point light produces scallops.
        normal.set(0, 0, 0)
        for (const neighbor of [layer - 1, layer + 1]) {
          if (!profile[neighbor]) continue
          const [otherY, otherWidth, otherDepth, otherRadius] = profile[neighbor]
          const dx = Math.sign(centerX) * ((otherWidth - width) / 2 - otherRadius + radius)
          const dz = Math.sign(centerZ) * ((otherDepth - depth) / 2 - otherRadius + radius)
          const nx = Math.cos(angle)
          const nz = Math.sin(angle)
          tangent.set(nx * (otherY - y), -(dx * nx + dz * nz + otherRadius - radius), nz * (otherY - y))
          normal.addScaledVector(tangent.normalize(), neighbor < layer ? -1 : 1)
        }
        normal.normalize()
        normals.push(normal.x, normal.y, normal.z)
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
  uv.push(0.5, 0.5 + (profile[0][0] - 0.06) * 2.7, 0.5, 0.5 + (profile[profile.length - 1][0] - 0.06) * 2.7)
  normals.push(0, -1, 0, 0, 1, 0)
  for (let side = 0; side < perRing; side += 1) {
    const next = (side + 1) % perRing
    indices.push(bottom, side, next, top, last + next, last + side)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geometry.setIndex(indices)
  geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3))
  return geometry
}

function Shell({ profile, color, roughness, texture }: { profile: readonly ShellRing[]; color: string; roughness: number; texture?: Texture }) {
  const geometry = useMemo(() => shellGeometry(profile), [profile])
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <mesh geometry={geometry} castShadow receiveShadow>
      <meshPhysicalMaterial color={color} ior={1.51} roughness={roughness} bumpMap={texture} bumpScale={0.000095}
        clearcoat={0.21} clearcoatRoughness={0.32} />
    </mesh>
  )
}

const trayProfile = [
  [0, 0.119], [0.103, 0.119], [0.117, 0.121], [0.125, 0.124], [0.129, 0.129], [0.129, 0.134],
  [0.125, 0.136], [0.124, 0.147], [0.126, 0.15], [0.126, 0.153], [0.123, 0.155], [0.119, 0.155],
  [0.117, 0.151], [0.117, 0.137], [0.112, 0.135], [0, 0.135],
] as const
const hubProfile = [
  [0, 0.133], [0.054, 0.133], [0.056, 0.138], [0.056, 0.15], [0.055, 0.1515],
  [0.051, 0.1525], [0.049, 0.1525], [0.048, 0.151], [0.046, 0.149], [0, 0.149],
] as const
const lensAngle = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0),
  new Vector3(...SCREEN.center).sub(new Vector3(...PLACEMENT.library).add(new Vector3(...PROJECTOR_LENS))).normalize())
const lensRetainer = [
  [0.023, -0.012], [0.023, -0.009], [0.021, -0.007], [0.021, -0.002], [0.022, 0],
  [0.022, 0.005], [0.021, 0.0065], [0.018, 0.0065], [0.017, 0.005], [0.016, 0.001], [0.016, -0.003],
] as const
const lensBarrel = [
  [0.018, -0.043], [0.025, -0.041], [0.026, -0.035], [0.026, -0.023], [0.024, -0.022],
  [0.024, -0.018], [0.025, -0.017], [0.025, -0.012], [0.023, -0.01], [0.018, -0.01],
] as const
const satinMetal = { color: '#cebb9f', metalness: 0.84, roughness: 0.295 }
const trayZ = -0.012
const slideTints = ['#e9dcc6', '#d5c5aa', '#f4e8d3', '#e0d0b7', '#e8d7ba']
const slots = 64
const slides = Array.from({ length: slots }, (_, index) => {
  const angle = index / slots * 2 * Math.PI
  return { at: [Math.cos(angle) * 0.086, 0.149 + 0.0017 * Math.sin(index * 1.7), trayZ + Math.sin(angle) * 0.086] as Point3,
    rotation: [0, -angle, 0] as Point3, color: slideTints[index % slideTints.length] }
})
const trayFins = slides.map((_, index) => {
  const angle = (index + 0.5) / slots * 2 * Math.PI
  return { at: [Math.cos(angle) * 0.086, 0.145, trayZ + Math.sin(angle) * 0.086] as Point3,
    rotation: [0, -angle, 0] as Point3 }
})
const trayRibs = Array.from({ length: 128 }, (_, index) => {
  const angle = index / 128 * 2 * Math.PI
  return { at: [Math.cos(angle) * 0.1244, 0.142, trayZ + Math.sin(angle) * 0.1244] as Point3,
    rotation: [0, -angle, 0] as Point3 }
})
const sideSlots = [-1, 1].flatMap((side) => Array.from({ length: 15 }, (_, index) => ({
  at: [side * 0.1683, 0.053, -0.072 + index * 0.009] as Point3,
  rotation: [0, side * 0.23, 0] as Point3,
})))
const footPositions = [[-0.126, -0.073], [0.126, -0.073], [-0.126, 0.077], [0.126, 0.077]]
const feet = [[0, 0], [0.012, 0], [0.014, 0.001], [0.014, 0.005], [0.013, 0.006], [0.014, 0.007], [0.015, 0.014], [0.014, 0.016], [0, 0.016]] as const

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
      <Block size={[0.138, 0.04, 0.002]} position={[0, 0, 0.0001]} radius={0.0008} color="#453831" roughness={0.87} />
      <mesh geometry={grille} position-z={0.0018} castShadow receiveShadow>
        <meshPhysicalMaterial color="#e6d6bc" ior={1.49} roughness={0.43} clearcoat={0.18} clearcoatRoughness={0.32} />
      </mesh>
    </group>
  )
}

export function Projector() {
  const grain = usePaintedTexture(paintFineRelief, 384, 256, false)
  const slide = useMemo(() => new RoundedBoxGeometry(0.055, 0.027, 0.0032, 1, 0.0011), [])
  useEffect(() => () => slide.dispose(), [slide])
  return (
    <group scale={U}>
      {footPositions.map(([x, z]) => (
        <TurnedPart key={`${x}-${z}`} profile={feet} position={[x, 0, z]} color="#353029" roughness={0.87} segments={32} />
      ))}
      <Shell profile={lowerShell} color="#e0cfb5" roughness={0.49} texture={grain} />
      <Shell profile={seam} color="#302822" roughness={0.71} />
      <Shell profile={upperShell} color="#f5ead5" roughness={0.385} texture={grain} />
      <Vent />
      <group position={[0.088, 0.051, 0.12]}>
        <FaceFrame size={[0.108, 0.047]} opening={[0.099, 0.039]} radius={0.007} depth={0.003}
          position={[0, 0, 0.0011]} color="#bcaa91" roughness={0.42} metalness={0.19} />
        <Block size={[0.101, 0.041, 0.002]} color="#302a26" roughness={0.54} radius={0.0009} />
        {[-0.029, -0.005].map((x, index) => (
          <group key={x} position={[x, 0, 0.001]}>
            <Block size={[0.021, 0.027, 0.003]} radius={0.0013} color="#151313" roughness={0.74} />
            <Block size={[0.0175, 0.023, 0.007]} position={[0, 0, 0.0038]} rotation={[index ? -0.21 : 0.21, 0, 0]}
              radius={0.0025} segments={4} color="#e7d9bd" roughness={0.41} physical={{ ior: 1.49, clearcoat: 0.26 }} />
          </group>
        ))}
        <mesh position={[0.026, 0.003, 0.002]}>
          <torusGeometry args={[0.007, 0.0012, 8, 32]} />
          <meshStandardMaterial {...satinMetal} />
        </mesh>
        <mesh position={[0.026, 0.003, 0.001]} scale={[1, 1, 0.6]}>
          <sphereGeometry args={[0.006, 32, 16]} />
          <meshPhysicalMaterial color="#ed5a18" emissive="#ff5316" emissiveIntensity={1.55} roughness={0.19}
            clearcoat={0.72} clearcoatRoughness={0.08} ior={1.5} />
        </mesh>
        <Block size={[0.011, 0.0022, 0.003]} position={[0.026, -0.01, 0.0021]} radius={0.0006} color="#a78e6f" roughness={0.5} />
      </group>
      <RepeatedParts items={sideSlots} shape={<boxGeometry args={[0.0036, 0.029, 0.0045]} />} color="#423c35" roughness={0.8} />
      <TurnedPart profile={trayProfile} segments={112} position={[0, 0, trayZ]} color="#302c28" roughness={0.36}
        physical={{ ior: 1.5, clearcoat: 0.32, clearcoatRoughness: 0.31 }} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1328, trayZ]}>
        <torusGeometry args={[0.129, 0.00115, 8, 112]} />
        <meshStandardMaterial {...satinMetal} />
      </mesh>
      <RepeatedParts items={trayRibs} shape={<boxGeometry args={[0.0023, 0.014, 0.0022]} />} color="#453f37" roughness={0.44} />
      <RepeatedParts items={trayFins} shape={<boxGeometry args={[0.064, 0.019, 0.0011]} />} color="#393631" roughness={0.52} />
      <RepeatedParts items={slides} shape={<primitive object={slide} attach="geometry" />} color="#ffffff" roughness={0.57} castShadow />
      <TurnedPart profile={hubProfile} position={[0, 0, trayZ]} color="#332f2a" roughness={0.37}
        physical={{ ior: 1.5, clearcoat: 0.28, clearcoatRoughness: 0.28 }} />
      <group position={LENS_LOCAL} quaternion={lensAngle}>
        <TurnedPart profile={lensBarrel} color="#242526" roughness={0.32} metalness={0.54} />
        <TurnedPart profile={lensRetainer} {...satinMetal} />
        <Cyl r={0.016} h={0.004} position={[0, -0.0028, 0]} color="#19232b" roughness={0.31} />
        <mesh position-y={-0.001} scale={[1, 0.31, 1]}>
          <sphereGeometry args={[0.016, 48, 18, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial color="#446d74" emissive="#ffcd81" emissiveIntensity={1.25} ior={1.53}
            roughness={0.075} clearcoat={0.83} clearcoatRoughness={0.085} iridescence={0.38} iridescenceIOR={1.36} />
        </mesh>
      </group>
    </group>
  )
}
