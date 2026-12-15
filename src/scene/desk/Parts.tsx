import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react'
import { BoxGeometry, Color, ExtrudeGeometry, Object3D, Path, Quaternion, Shape, Vector2, Vector3, type InstancedMesh, type MeshPhysicalMaterialParameters, type Texture } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { Point3 } from './layout'

type Surface = {
  color: string
  roughness?: number
  metalness?: number
  map?: Texture
  bumpMap?: Texture
  bumpScale?: number
  roughnessMap?: Texture
  emissive?: string
  emissiveIntensity?: number
  physical?: Pick<MeshPhysicalMaterialParameters, 'ior' | 'clearcoat' | 'clearcoatRoughness' | 'specularIntensity'>
}

function SurfaceMaterial({ physical, ...surface }: Surface) {
  return physical ? <meshPhysicalMaterial {...surface} {...physical} /> : <meshStandardMaterial {...surface} />
}

type BlockProps = Surface & {
  size: Point3
  position?: Point3
  rotation?: Point3
  radius?: number
  segments?: number
}

// 方块：默认只做 3mm 倒角，保留硬边，让模型有棱有角而不是圆滚滚。
export function Block({ size: [width, height, depth], position, rotation, radius = 0.003, segments = 2, roughness = 0.62, ...surface }: BlockProps) {
  const bevel = Math.max(0, Math.min(radius, width / 2.05, height / 2.05, depth / 2.05))
  const geometry = useMemo(() => bevel > 0.0004
    ? new RoundedBoxGeometry(width, height, depth, segments, bevel)
    : new BoxGeometry(width, height, depth), [width, height, depth, bevel, segments])
  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <mesh geometry={geometry} position={position} rotation={rotation} castShadow receiveShadow>
      <SurfaceMaterial roughness={roughness} {...surface} />
    </mesh>
  )
}

type CylinderProps = Surface & {
  r: number
  h: number
  rTop?: number
  segments?: number
  position?: Point3
  rotation?: Point3
  castShadow?: boolean
}

// 大型弧面可增加分段，小件保留较低的面数。
export function Cyl({ r, h, rTop, segments = 40, position, rotation, roughness = 0.55, castShadow = true, ...surface }: CylinderProps) {
  return (
    <mesh position={position} rotation={rotation} castShadow={castShadow} receiveShadow>
      <cylinderGeometry args={[rTop ?? r, r, h, segments]} />
      <SurfaceMaterial roughness={roughness} {...surface} />
    </mesh>
  )
}

export function Rod({ from, to, radius, roughness = 0.6, segments = 24, ...surface }: Surface & { from: Point3; to: Point3; radius: number; segments?: number }) {
  const { midpoint, length, quaternion } = useMemo(() => {
    const start = new Vector3(...from)
    const end = new Vector3(...to)
    const axis = end.clone().sub(start)
    const length = axis.length()
    const quaternion = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), axis.normalize())
    return { midpoint: start.lerp(end, 0.5), length, quaternion }
  }, [from, to])

  return (
    <mesh position={midpoint} quaternion={quaternion} castShadow>
      <cylinderGeometry args={[radius, radius, length, segments]} />
      <SurfaceMaterial roughness={roughness} {...surface} />
    </mesh>
  )
}

type Instance = { at: Point3; rotation?: Point3; scale?: Point3; color?: string }

export function RepeatedParts({ items, shape, castShadow = false, ...surface }: Surface & {
  items: readonly Instance[]; shape: ReactNode; castShadow?: boolean
}) {
  const mesh = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const target = mesh.current
    if (!target) return
    const dummy = new Object3D()
    const tint = new Color()
    items.forEach(({ at, rotation, scale, color }, index) => {
      dummy.position.set(...at)
      dummy.rotation.set(...(rotation ?? [0, 0, 0]))
      dummy.scale.set(...(scale ?? [1, 1, 1]))
      dummy.updateMatrix()
      target.setMatrixAt(index, dummy.matrix)
      if (color) target.setColorAt(index, tint.set(color))
    })
    target.instanceMatrix.needsUpdate = true
    if (target.instanceColor) target.instanceColor.needsUpdate = true
    target.computeBoundingSphere()
  }, [items])

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, items.length]} castShadow={castShadow} receiveShadow>
      {shape}
      <SurfaceMaterial {...surface} />
    </instancedMesh>
  )
}

type ProfilePoint = readonly [radius: number, height: number]

export function TurnedPart({ profile, position, rotation, segments = 64, castShadow = true, ...surface }: Surface & {
  profile: readonly ProfilePoint[]; position?: Point3; rotation?: Point3; segments?: number; castShadow?: boolean
}) {
  const points = useMemo(() => profile.map(([radius, height]) => new Vector2(radius, height)), [profile])
  return (
    <mesh position={position} rotation={rotation} castShadow={castShadow} receiveShadow>
      <latheGeometry args={[points, segments]} />
      <SurfaceMaterial {...surface} />
    </mesh>
  )
}

function roundedOutline(path: Path, width: number, height: number, radius: number) {
  const x = width / 2
  const y = height / 2
  path.moveTo(-x + radius, -y)
  path.lineTo(x - radius, -y)
  path.quadraticCurveTo(x, -y, x, -y + radius)
  path.lineTo(x, y - radius)
  path.quadraticCurveTo(x, y, x - radius, y)
  path.lineTo(-x + radius, y)
  path.quadraticCurveTo(-x, y, -x, y - radius)
  path.lineTo(-x, -y + radius)
  path.quadraticCurveTo(-x, -y, -x + radius, -y)
  path.closePath()
}

export function FaceFrame({ size: [width, height], opening: [innerWidth, innerHeight], radius, depth, position, ...surface }: Surface & {
  size: readonly [number, number]; opening: readonly [number, number]; radius: number; depth: number; position: Point3
}) {
  const geometry = useMemo(() => {
    const face = new Shape()
    const cutout = new Path()
    roundedOutline(face, width, height, radius)
    roundedOutline(cutout, innerWidth, innerHeight, Math.min(radius * 0.64, innerHeight / 4))
    face.holes.push(cutout)

    const bevel = Math.min(depth * 0.32, (width - innerWidth) * 0.16, (height - innerHeight) * 0.16)
    const frame = new ExtrudeGeometry(face, {
      depth: depth - 2 * bevel, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 8,
    }).translate(0, 0, bevel - depth / 2)
    const { position: vertices, uv } = frame.attributes
    for (let vertex = 0; vertex < vertices.count; vertex += 1) {
      uv.setXY(vertex, vertices.getX(vertex) / width + 0.5, vertices.getY(vertex) / height + 0.5)
    }
    return frame
  }, [width, height, innerWidth, innerHeight, radius, depth])
  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <mesh geometry={geometry} position={position} castShadow receiveShadow>
      <SurfaceMaterial {...surface} />
    </mesh>
  )
}
