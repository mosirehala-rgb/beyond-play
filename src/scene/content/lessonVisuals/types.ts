import type { ComponentType } from 'react'
import type { LessonId } from '../../../content/knowledge'

export type VisualResult = {
  feedback: string
  row: number
}

export type VisualState = {
  index: number
  round?: number
  value?: number
  feedback?: string
}

export type LessonVisual = {
  id: LessonId
  question: string
  takeaway: string
  headers: [string, string]
  rows: [string, string][]
  options: (VisualResult & {
    label: string
    // Optional clickable area in the illustration's 360 × 180 coordinate system.
    target?: [number, number, number, number]
  })[]
  // An unsolved challenge starts at index -1. Comparisons start on their first option.
  intro?: VisualResult
  play?: (state: VisualState, choice: number) => VisualState
  Scene: ComponentType<VisualState>
}
