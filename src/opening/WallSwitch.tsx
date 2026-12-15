import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import {
  BufferGeometry, DataTexture, ExtrudeGeometry, Float32BufferAttribute, LinearFilter,
  LinearMipmapLinearFilter, MathUtils, Path, Shape, SRGBColorSpace, type Mesh,
} from 'three'

const restAngle = 0.025
const pressedAngle = -0.025
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
const switchPlastic = { color: '#e2d5bd', ior: 1.48, roughness: 0.36, clearcoat: 0.28, clearcoatRoughness: 0.3 }

// Sections share the same heights in both states. Width and depth reverse
// around the fixed pivot so the proud end moves from bottom to top.
const profile = [
  { y: -0.69, width: 0.55, front: 0.044 },
  { y: -0.66, width: 0.61, front: 0.071 },
  { y: -0.42, width: 0.86, front: 0.41 },
  { y: -0.38, width: 0.84, front: 0.39 },
  { y: -0.08, width: 0.66, front: 0.174 },
  { y: 0, width: 0.61, front: 0.121 },
  { y: 0.08, width: 0.59, front: 0.103 },
  { y: 0.38, width: 0.59, front: 0.098 },
  { y: 0.42, width: 0.59, front: 0.097 },
  { y: 0.66, width: 0.59, front: 0.085 },
  { y: 0.69, width: 0.55, front: 0.056 },
]
const cornerSegments = 8
const ringSize = 4 * (cornerSegments + 1)
const back = -0.075

function rockerVertices(pressed: boolean) {
  const vertices: number[] = []
  const sections = pressed ? [...profile].reverse() : profile

  for (const [index, section] of sections.entries()) {
    const { y } = profile[index]
    const radius = 0.035
    const inset = section.width / 2 - radius
    const corners = [
      [inset, section.front - radius], [-inset, section.front - radius],
      [-inset, back + radius], [inset, back + radius],
    ]

    for (const [corner, [x, z]] of corners.entries()) {
      for (let step = 0; step <= cornerSegments; step += 1) {
        const angle = (corner + step / cornerSegments) * Math.PI / 2
        vertices.push(x + radius * Math.cos(angle), y, z + radius * Math.sin(angle))
      }
    }
  }

  for (const index of [0, profile.length - 1]) {
    vertices.push(0, profile[index].y, (sections[index].front + back) / 2)
  }

  return new Float32BufferAttribute(vertices, 3)
}

function makeRocker() {
  const geometry = new BufferGeometry()
  const indices: number[] = []
  const top = (profile.length - 1) * ringSize
  const bottomCenter = profile.length * ringSize
  const topCenter = bottomCenter + 1

  for (let section = 0; section < profile.length - 1; section += 1) {
    for (let edge = 0; edge < ringSize; edge += 1) {
      const a = section * ringSize + edge
      const b = section * ringSize + (edge + 1) % ringSize
      indices.push(a, a + ringSize, b, b, a + ringSize, b + ringSize)
    }
  }

  for (let edge = 0; edge < ringSize; edge += 1) {
    const next = (edge + 1) % ringSize
    indices.push(bottomCenter, edge, next, topCenter, top + next, top + edge)
  }

  geometry.setIndex(indices)
  const pressed = rockerVertices(true)
  geometry.setAttribute('position', pressed)
  geometry.computeVertexNormals()
  geometry.morphAttributes.position = [pressed]
  geometry.morphAttributes.normal = [geometry.getAttribute('normal').clone()]
  geometry.setAttribute('position', rockerVertices(false))
  geometry.computeVertexNormals()
  return geometry
}

function roundedOutline<T extends Path>(path: T, halfWidth: number, halfHeight: number, radius: number) {
  path.moveTo(-halfWidth + radius, halfHeight)
  path.lineTo(halfWidth - radius, halfHeight)
  path.quadraticCurveTo(halfWidth, halfHeight, halfWidth, halfHeight - radius)
  path.lineTo(halfWidth, -halfHeight + radius)
  path.quadraticCurveTo(halfWidth, -halfHeight, halfWidth - radius, -halfHeight)
  path.lineTo(-halfWidth + radius, -halfHeight)
  path.quadraticCurveTo(-halfWidth, -halfHeight, -halfWidth, -halfHeight + radius)
  path.lineTo(-halfWidth, halfHeight - radius)
  path.quadraticCurveTo(-halfWidth, halfHeight, -halfWidth + radius, halfHeight)
  path.closePath()
  return path
}

function makeWall() {
  const wall = new Shape()
  wall.moveTo(-64, -64)
  wall.lineTo(64, -64)
  wall.lineTo(64, 64)
  wall.lineTo(-64, 64)
  wall.closePath()

  wall.holes.push(roundedOutline(new Path(), 0.409, 0.8, 0.067))

  const geometry = new ExtrudeGeometry(wall, { depth: 0.12, bevelEnabled: false, curveSegments: 20 })
  const position = geometry.getAttribute('position')
  const uv = geometry.getAttribute('uv')
  for (let index = 0; index < uv.count; index += 1) {
    uv.setXY(index, position.getX(index) / 17 + 0.5, position.getY(index) / 11 + 0.5)
  }
  return geometry
}

function makeTrim() {
  const trim = roundedOutline(new Shape(), 0.401, 0.792, 0.061)
  trim.holes.push(roundedOutline(new Path(), 0.348, 0.74, 0.043))
  return new ExtrudeGeometry(trim, { depth: 0.062, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 5, curveSegments: 24 })
}

function makeWallTexture() {
  const size = 512
  const pixels = new Uint8Array(size * size * 4)
  let seed = 8951

  for (let y = 0; y < size; y += 1) {
    const height = y / (size - 1)
    for (let x = 0; x < size; x += 1) {
      const across = x / (size - 1)
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      const grain = (seed / 4294967296 - 0.5) * 5
      const gradient = 15 + 17 * (0.65 * (1 - across) + 0.35 * height)
      const tone = Math.round(gradient + grain + Math.sin(across * 23 - height * 17) * 0.75)
      const offset = (y * size + x) * 4

      pixels[offset] = tone
      pixels[offset + 1] = tone
      pixels[offset + 2] = tone
      pixels[offset + 3] = 255
    }
  }

  const texture = new DataTexture(pixels, size, size)
  texture.colorSpace = SRGBColorSpace
  texture.magFilter = LinearFilter
  texture.minFilter = LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.needsUpdate = true
  return texture
}

type Props = { lighting: boolean; keyboardFocus: boolean; onPressed: () => void }

export function WallSwitch({ lighting, keyboardFocus, onPressed }: Props) {
  const rocker = useRef<Mesh>(null)
  const invalidate = useThree((state) => state.invalidate)
  const wall = useMemo(makeWall, [])
  const wallTexture = useMemo(makeWallTexture, [])
  const trim = useMemo(makeTrim, [])
  const geometry = useMemo(makeRocker, [])

  useEffect(() => () => {
    wall.dispose()
    wallTexture.dispose()
    trim.dispose()
    geometry.dispose()
  }, [wall, wallTexture, trim, geometry])

  useEffect(() => { invalidate() }, [lighting, invalidate])

  useFrame((_, delta) => {
    const mesh = rocker.current
    const morph = mesh?.morphTargetInfluences
    if (!mesh || !morph) return

    const target = lighting ? 1 : 0
    const previous = morph[0]
    const moving = !motionPreference.matches && Math.abs(previous - target) > 0.001
    const press = moving ? MathUtils.damp(previous, target, 26, Math.min(delta, 0.05)) : target
    morph[0] = press
    mesh.rotation.x = MathUtils.lerp(restAngle, pressedAngle, press)
    if (moving) invalidate()
    if (lighting && press === 1 && previous !== 1) onPressed()
  })

  return (
    <>
      <color attach="background" args={['#050505']} />
      <ambientLight intensity={0.52} />
      <directionalLight
        position={[-3.7, 4.8, 6]} intensity={2.25}
        castShadow shadow-mapSize={[1024, 1024]} shadow-radius={3} shadow-bias={-0.0002} shadow-normalBias={0.0015}
        shadow-camera-left={-2.1} shadow-camera-right={2.1} shadow-camera-top={2.1} shadow-camera-bottom={-2.1}
        shadow-camera-near={0.1} shadow-camera-far={16}
      />
      <directionalLight position={[2, -3, 4]} intensity={0.5} />
      <mesh name="opening-wall" geometry={wall} position={[0, 0, -0.12]} receiveShadow>
        <meshStandardMaterial map={wallTexture} roughness={0.97} />
      </mesh>
      <mesh name="switch-trim" geometry={trim} position={[0, 0, -0.054]} receiveShadow castShadow>
        <meshPhysicalMaterial {...switchPlastic} />
      </mesh>
      <mesh
        ref={rocker} name="wall-rocker" args={[geometry]} position={[0, 0, 0.025]}
        rotation={[restAngle, 0, 0]} castShadow
      >
        <meshPhysicalMaterial
          {...switchPlastic}
          emissive="#f5e3c1" emissiveIntensity={keyboardFocus ? 0.21 : 0}
        />
      </mesh>
    </>
  )
}
