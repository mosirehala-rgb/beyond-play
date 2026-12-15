import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { MathUtils, Vector3 } from 'three'
import type { Route } from '../route'
import { useReducedMotion } from '../useReducedMotion'
import type { ShotMotion } from './CameraRig'
import { PLACEMENT, U } from './desk/layout'
import type { PlayDeskSound } from './useDeskSound'

export const presentedMedia = ['journal', 'lab'] as const
export type PresentedMedia = typeof presentedMedia[number]
export type DeskMotion = Record<PresentedMedia, number>
type Visibility = 'hidden' | 'moving' | 'ready'
export type DeskPresentationState = Record<PresentedMedia, Visibility>
export const PAGE_TURN_START = 0.34
const LAB_GLASS_START = 0.08

export function initialDeskMotion(route: Route): DeskMotion {
  return { journal: Number(route === 'journal'), lab: Number(route === 'lab') }
}

export function presentationVisibility(motion: DeskMotion): DeskPresentationState {
  const state = (amount: number): Visibility => amount === 0 ? 'hidden' : amount === 1 ? 'ready' : 'moving'
  return { journal: state(motion.journal), lab: state(motion.lab) }
}

export function updateDeskMotion(motion: DeskMotion, route: Route, cameraProgress: number, dt: number, snap: boolean) {
  for (const name of presentedMedia) {
    const active = route === name
    if (snap) {
      motion[name] = Number(active)
    } else {
      const target = active ? MathUtils.smoothstep(cameraProgress, name === 'journal' ? 0.13 : 0.19, 0.94) : 0
      const limit = dt / (active ? (name === 'journal' ? 0.94 : 0.66) : 0.4)
      const distance = target - motion[name]
      motion[name] = Math.abs(distance) <= limit ? target : motion[name] + Math.sign(distance) * limit
    }
  }
}

export function paintPresentation(scene: HTMLElement, motion: DeskMotion, labX = 0, labY = 0) {
  const reading = MathUtils.smoothstep(motion.journal, 0.84, 1)
  const lift = MathUtils.smoothstep(motion.lab, LAB_GLASS_START, 0.91)
  scene.style.setProperty('--journal-reading', reading.toFixed(4))
  scene.style.setProperty('--lab-lift', lift.toFixed(4))
  scene.style.setProperty('--lab-glass', MathUtils.smoothstep(motion.lab, LAB_GLASS_START, 0.39).toFixed(4))
  scene.style.setProperty('--lab-interface', MathUtils.smoothstep(motion.lab, 0.55, 0.99).toFixed(4))
  scene.style.setProperty('--lab-x', `${(labX * (1 - lift)).toFixed(1)}px`)
  scene.style.setProperty('--lab-y', `${((labY + 18) * (1 - lift)).toFixed(1)}px`)
}

const matCenter = new Vector3(...PLACEMENT.lab).add(new Vector3(0, 0.011 * U, 0))

export function DeskPresentation({ route, stage, motion, scene, onChange, playSound }: {
  route: Route; stage: RefObject<ShotMotion>; motion: RefObject<DeskMotion>;
  scene: RefObject<HTMLDivElement | null>; onChange: (state: DeskPresentationState) => void; playSound: PlayDeskSound
}) {
  const invalidate = useThree((state) => state.invalidate)
  const reduced = useReducedMotion()
  const anchor = useMemo(() => new Vector3(), [])
  const last = useRef(presentationVisibility(motion.current))
  const previous = useRef({ journal: -1, lab: -1, x: 0, y: 0 })

  useEffect(() => { invalidate() }, [route, reduced, invalidate])

  useFrame(({ camera, size }, delta) => {
    const step = Math.min(delta, 0.05)
    const { progress } = stage.current
    const current = motion.current
    const journalBefore = current.journal
    const labBefore = current.lab
    updateDeskMotion(current, route, progress, step, reduced)
    if (route === 'journal' && journalBefore <= PAGE_TURN_START && current.journal > PAGE_TURN_START) playSound('page')
    if (route === 'lab' && labBefore <= LAB_GLASS_START && current.lab > LAB_GLASS_START) playSound('screen')
    const movingLab = current.lab > 0 && current.lab < 1
    if (movingLab) anchor.copy(matCenter).project(camera)
    const x = movingLab ? MathUtils.clamp(anchor.x, -1, 1) * size.width / 2 : 0
    const y = movingLab ? MathUtils.clamp(-anchor.y, -1, 1) * size.height / 2 : 0
    const before = previous.current
    if (scene.current && (before.journal !== current.journal || before.lab !== current.lab || before.x !== x || before.y !== y)) {
      paintPresentation(scene.current, current, x, y)
      Object.assign(before, current, { x, y })
    }
    const state = presentationVisibility(current)
    if (state.journal !== last.current.journal || state.lab !== last.current.lab) {
      last.current = state
      onChange(state)
    }
    if (presentedMedia.some((name) => current[name] !== Number(route === name))) invalidate()
  }, -0.9)

  return null
}
