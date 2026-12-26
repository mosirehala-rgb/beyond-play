import { MathUtils, Vector3 } from 'three'
import type { Route } from '../route'
import { CONTENT_SURFACES, HANDHELD_PITCH, HANDHELD_YAW, NARROW_HANDHELD, PLACEMENT, SCREEN, U, type Point3 } from './desk/layout'

export type Frame = {
  position: [number, number, number]
  target: [number, number, number]
  fov: number
  fit?: number // Minimum width of the frame at the target, in scene units.
  bounds?: Point3 // Centered framing box in scene units.
  viewAligned?: boolean
  fill?: number
  verticalClearance?: number // Pixels reserved above and below the centered content.
}

export type Shot = Frame & { phone?: Frame }

function front(origin: Point3, center: Point3, dimensions: Point3, facing: Point3, fov = 27): Frame {
  const target = new Vector3(...origin).addScaledVector(new Vector3(...center), U)
  return {
    position: target.clone().add(new Vector3(...facing)).toArray(),
    target: target.toArray(),
    fov,
    bounds: [dimensions[0] * U, dimensions[1] * U, dimensions[2] * U],
  }
}

export const FRAME_FILL = 0.78
export const LEARNING_FRAME_FILL = 0.9
export const LEARNING_FRAME_CLEARANCE = 128
export const JOURNAL_FRAME_FILL = 0.86
export const JOURNAL_FRAME_CLEARANCE = 112

export function fitFrame(frame: Frame, width: number, height: number): Vector3 {
  const eye = new Vector3(...frame.position)
  const target = new Vector3(...frame.target)
  const facing = eye.clone().sub(target).normalize()
  const verticalSlope = Math.tan(MathUtils.degToRad(frame.fov / 2))
  const horizontalSlope = verticalSlope * width / height
  const fill = frame.fill ?? FRAME_FILL
  const verticalFill = Math.min(fill, Math.max(0.5, 1 - (frame.verticalClearance ?? 0) / height))

  if (frame.bounds) {
    const [halfWidth, halfHeight, halfDepth] = frame.bounds.map((side) => side / 2)
    if (frame.viewAligned) {
      const distance = halfDepth + Math.max(halfWidth / (fill * horizontalSlope), halfHeight / (verticalFill * verticalSlope))
      return target.addScaledVector(facing, distance)
    }
    const right = new Vector3(0, 1, 0).cross(facing).normalize()
    const up = facing.clone().cross(right)
    const corner = new Vector3()
    let distance = 0
    // The nearest corners need extra room because perspective makes them look larger.
    for (const x of [-halfWidth, halfWidth]) {
      for (const y of [-halfHeight, halfHeight]) {
        for (const z of [-halfDepth, halfDepth]) {
          corner.set(x, y, z)
          const horizontal = Math.abs(corner.dot(right)) / (fill * horizontalSlope)
          const vertical = Math.abs(corner.dot(up)) / (verticalFill * verticalSlope)
          distance = Math.max(distance, corner.dot(facing) + Math.max(horizontal, vertical))
        }
      }
    }
    return target.addScaledVector(facing, distance)
  }

  const minimumDistance = (frame.fit ?? 0) / (2 * horizontalSlope)
  return minimumDistance > eye.distanceTo(target) ? target.addScaledVector(facing, minimumDistance) : eye
}

const face: Point3 = [0, 0, 1]
// A slight offset from the vertical keeps the book and mat oriented with the back of the desk at the top.
const overhead: Point3 = [0, 1, 0.055]
const handheldFace: Point3 = [
  Math.sin(HANDHELD_YAW) * Math.cos(HANDHELD_PITCH),
  Math.sin(HANDHELD_PITCH),
  Math.cos(HANDHELD_YAW) * Math.cos(HANDHELD_PITCH),
]
const glassCenter = new Vector3(0, 0.068, 0.004).addScaledVector(new Vector3(...handheldFace), 0.0071)

const handheldShot = (origin: Point3): Frame => ({
  ...front(origin, glassCenter.toArray(), [...CONTENT_SURFACES.cases, 0], handheldFace),
  viewAligned: true,
})

export const SHOTS: Record<Route, Shot> = {
  landing: {
    position: [0.03, 3.7, 6.1], target: [0, 2.585, -0.2], fov: 30.8, fit: 5.99,
    phone: { position: [0.03, 3.6, 6.4], target: [0, 2.4, -0.14], fov: 33, fit: 5.67 },
  },
  learning: {
    ...front(PLACEMENT.learning, [0, 0.342, -0.0125], [...CONTENT_SURFACES.learning, 0], face, 24),
    fill: LEARNING_FRAME_FILL,
    verticalClearance: LEARNING_FRAME_CLEARANCE,
  },
  library: {
    ...front(SCREEN.center, [0, 0, 0], [...CONTENT_SURFACES.library, 0], face, 24),
    phone: front(SCREEN.center, [0, 0, 0], [...CONTENT_SURFACES.library, 0], face, 32),
  },
  cases: { ...handheldShot(PLACEMENT.cases), phone: handheldShot(NARROW_HANDHELD) },
  lab: front(PLACEMENT.lab, [0, 0.048, 0], [0.55, 0.096, 0.38], overhead),
  journal: {
    ...front(PLACEMENT.journal, [-0.079, 0.027, -0.007], [0.32, 0.035, 0.235], overhead),
    fill: JOURNAL_FRAME_FILL,
    verticalClearance: JOURNAL_FRAME_CLEARANCE,
  },
  graph: front(PLACEMENT.graph, [0, 0.204, -0.007], [0.49, 0.38, 0.025], [0, 0.09, 1], 24),
}

// 开场宽景：机位高、偏左前，整张桌子小而居中，四周留给暗场（参考 henryheffernan.com 的开场）。
const introFrame: Frame = { position: [-3.6, 7.4, 12.4], target: [0.1, 1.9, -0.2], fov: 36, fit: 9.5 }

export const INTRO: Shot = {
  ...introFrame,
  phone: { position: [-3.2, 7.9, 13.6], target: [0.1, 1.9, -0.2], fov: 44, fit: 8.2 },
}

export const GACHA: Shot = front(PLACEMENT.gacha, [0, 0.269, 0], [0.294, 0.539, 0.27], [0, 0.045, 1])
