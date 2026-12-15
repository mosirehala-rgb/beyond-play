import { Canvas, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { NeutralToneMapping } from 'three'
import type { Hoverable, MediaRoute, Route } from '../route'
import { CameraRig, type ShotKey, type ShotMotion } from './CameraRig'
import { CanvasBoundary } from './CanvasBoundary'
import { DeskPresentation, initialDeskMotion, paintPresentation, presentedMedia, presentationVisibility } from './DeskPresentation'
import { DeskNavigation, DeskTagTracker, type TagElements } from './DeskNavigation'
import { FocusContent, hasFocusContent } from './content/FocusContent'
import { DeskScene } from './desk/DeskScene'
import { INTRO, SHOTS } from './shots'

// 画布透明，墙面的照明随投影状态在 CSS 中渐变。
function ClearBackdrop() {
  const gl = useThree((state) => state.gl)
  const scene = useThree((state) => state.scene)

  useEffect(() => {
    scene.background = null
    gl.setClearColor(0x000000, 0)
  }, [gl, scene])

  return null
}

function SceneFallback({ onUnavailable }: { onUnavailable: () => void }) {
  useEffect(() => { onUnavailable() }, [onUnavailable])
  return <p className="scene-error" role="status">当前浏览器无法渲染 3D。仍可使用桌面入口继续学习。</p>
}

type Props = {
  route: Route
  wide: boolean
  interactive: boolean
  arrived: boolean
  gacha: boolean
  dispense: number
  onDispense: () => void
  tags: TagElements
  room: RefObject<HTMLDivElement | null>
  onOpen: (route: MediaRoute) => void
  onShotChange: (shot: ShotKey | null) => void
}

export function RoomScene({ route, wide, interactive, arrived, gacha, dispense, onDispense, tags, room, onOpen, onShotChange }: Props) {
  const [hovered, setHovered] = useState<Hoverable | null>(null)
  const [unavailable, markUnavailable] = useState(false)
  const element = useRef<HTMLDivElement>(null)
  const motion = useRef(initialDeskMotion(route))
  const [presentation, setPresentation] = useState(() => presentationVisibility(motion.current))
  const active = interactive && !gacha
  const focus = route !== 'landing' ? route : gacha ? 'gacha' : null
  const stage = useRef<ShotMotion>({ from: wide ? 'intro' : route, progress: 1, projection: route === 'library' ? 1 : 0 })
  const [camera] = useState(() => {
    const { position, fov } = wide ? INTRO : SHOTS[route]
    return { position, fov, near: 0.05, far: 60 }
  })

  useEffect(() => { if (!active) setHovered(null) }, [active])
  useEffect(() => {
    if (!unavailable) return
    const dark = route === 'library'
    room.current?.style.setProperty('--projection-level', dark ? '1' : '0')
    if (room.current) room.current.dataset.dimmed = String(dark)
    motion.current = initialDeskMotion(route)
    if (element.current) paintPresentation(element.current, motion.current)
    setPresentation(presentationVisibility(motion.current))
    onShotChange(wide ? 'intro' : gacha ? 'gacha' : route)
  }, [unavailable, onShotChange, gacha, wide, route, room])

  function hover(item: Hoverable, entered: boolean) {
    setHovered((current) => entered ? item : current === item ? null : current)
  }

  return (
    <div ref={element} className="scene" data-projecting={route === 'library'} data-fallback={unavailable} data-device-hover={active && hovered !== null}>
      <div className="projection-backdrop" aria-hidden="true" />
      <CanvasBoundary fallback={<SceneFallback onUnavailable={() => markUnavailable(true)} />}>
        <Canvas
          aria-hidden="true"
          camera={camera}
          dpr={[1, 1.75]}
          shadows="percentage"
          frameloop="demand"
          gl={{ alpha: true, toneMapping: NeutralToneMapping, transmissionResolutionScale: 0.7 }}
          fallback="当前浏览器无法显示画布。"
        >
          <ClearBackdrop />
          <DeskScene wide={wide} focus={focus} interactive={active} hovered={hovered} onHover={hover}
            dispense={dispense} onDispense={onDispense} onOpen={onOpen} stage={stage} motion={motion} />
          <CameraRig route={route} wide={wide} gacha={gacha} room={room} stage={stage} onShotChange={onShotChange} />
          <DeskPresentation route={route} stage={stage} motion={motion} scene={element} onChange={setPresentation} />
          <DeskTagTracker elements={tags} visible={active} />
        </Canvas>
      </CanvasBoundary>
      {hasFocusContent(route) && route !== 'journal' && route !== 'lab' && <FocusContent key={route} route={route} visible={arrived} />}
      {presentedMedia.map((name) => (route === name || presentation[name] !== 'hidden') &&
        <FocusContent key={name} route={name} presented current={route === name}
          visible={route === name && (unavailable || (arrived && presentation[name] === 'ready'))} />)}
      <DeskNavigation elements={tags} visible={active} hovered={hovered} onDispense={onDispense} onOpen={onOpen} />
    </div>
  )
}
