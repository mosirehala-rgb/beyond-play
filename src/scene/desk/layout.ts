export type Point3 = [number, number, number]

// 全场景按真实尺寸建模：1 米 = U 个场景单位（桌面 2.4m 宽 = 5.12 单位）。
// 桌面以上的小件在模型内部直接用「米」书写，外层统一乘以 U 放大到场景单位，
// 这样各组件之间的大小比例就是真实的（27 寸显示器 0.61m、掌机 0.24m、A5 手账 0.21m……）。
export const U = 5.12 / 2.4

// 桌子：2.4m × 0.96m，桌面高 0.75m。
export const DESK_WIDTH = 2.4 * U
export const DESK_DEPTH = 0.96 * U
export const DESK_TOP = 0.75 * U
export const HOVER_LIFT = 0.02 * U

// 各媒介在桌面上的落点（场景单位，y 为桌面高度）。
export const PLACEMENT: Record<'learning' | 'library' | 'cases' | 'lab' | 'journal' | 'graph' | 'gacha', Point3> = {
  learning: [0, DESK_TOP, -0.26 * U],
  library: [-0.58 * U, DESK_TOP, -0.26 * U],
  cases: [-0.62 * U, DESK_TOP, 0.24 * U],
  lab: [0, DESK_TOP, 0.24 * U],
  journal: [0.72 * U, DESK_TOP, 0.26 * U],
  graph: [0.75 * U, DESK_TOP, -0.28 * U],
  gacha: [-1.0 * U, DESK_TOP, -0.26 * U],
}

export const NARROW_HANDHELD: Point3 = [-0.83 * U, DESK_TOP, 0.35 * U]
export const HANDHELD_YAW = 0.09
export const HANDHELD_PITCH = 0.3

export function isNarrowDesk(width: number, height: number) {
  return width < height || width <= 600
}

// 投影幕保留 1.42m 的宽度，高度由 0.60m 增至 0.78m。
export const SCREEN = {
  center: [0, 1.645 * U, -0.66 * U] as Point3,
  width: 1.42 * U,
  height: 0.6 * 1.3 * U,
}

export const CONTENT_SURFACES = {
  learning: [0.621, 0.317],
  cases: [0.151, 0.0849],
  library: [SCREEN.width / U, SCREEN.height / U],
} as const

// 投影仪镜头：米（投影仪局部坐标），以及换算成场景单位的同一位置。
export const LENS_LOCAL: Point3 = [0.006, 0.171, -0.043]
export const PROJECTOR_LENS: Point3 = [LENS_LOCAL[0] * U, LENS_LOCAL[1] * U, LENS_LOCAL[2] * U]
