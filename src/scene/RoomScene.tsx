import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { NeutralToneMapping, Vector3 } from 'three'
import { GachaControls } from '../gacha/GachaControls'
import type { GachaDraw, PlayCapsuleSound } from '../gacha/timeline'
import { MEDIA, type Hoverable, type MediaRoute, type Route } from '../route'
import { CameraRig, type ShotKey, type ShotMotion } from './CameraRig'
import { CanvasBoundary } from './CanvasBoundary'
import { DeskPresentation, initialDeskMotion, paintPresentation, presentedMedia, presentationVisibility } from './DeskPresentation'
import { DeskNavigation, DeskTagTracker, type TagElements } from './DeskNavigation'
import { DeskScene } from './desk/DeskScene'
import { U } from './desk/layout'
import { INTRO, SHOTS } from './shots'
import type { PlayDeskSound } from './useDeskSound'

const FocusContent = lazy(() => import('./content/FocusContent').catch(() => ({
  default: function LoadingError() {
    return <p className="scene-error" role="alert">内容加载失败，请检查网络。<button type="button"
      onClick={() => location.reload()}>重新加载</button></p>
  },
})))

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

function GachaKnobTracker({ button, active }: { button: RefObject<HTMLButtonElement | null>; active: boolean }) {
  const invalidate = useThree((state) => state.invalidate)
  const projected = useMemo(() => ({ center: new Vector3(), edge: new Vector3(), right: new Vector3() }), [])
  useEffect(() => { if (active) invalidate() }, [active, invalidate])
  useFrame(({ scene, size, camera }) => {
    const knob = button.current
    if (!active || !knob) return
    const anchor = scene.getObjectByName('gacha-knob-anchor')
    if (!anchor) return
    const { center, edge, right } = projected
    anchor.getWorldPosition(center)
    right.set(1, 0, 0).applyQuaternion(camera.quaternion)
    edge.copy(center).addScaledVector(right, 0.036 * U).project(camera)
    center.project(camera)
    knob.style.setProperty('--gacha-knob-x', `${((center.x + 1) * size.width / 2).toFixed(1)}px`)
    knob.style.setProperty('--gacha-knob-y', `${((1 - center.y) * size.height / 2).toFixed(1)}px`)
    knob.style.setProperty('--gacha-knob-size', `${(Math.abs(edge.x - center.x) * size.width).toFixed(1)}px`)
  })
  return null
}

type Props = {
  route: Route
  wide: boolean
  interactive: boolean
  arrived: boolean
  gacha: boolean
  gachaReady: boolean
  capsuleDraw: GachaDraw | null
  playCapsule: PlayCapsuleSound
  playSound: PlayDeskSound
  onOpenGacha: () => void
  onTurnGacha: () => void
  tags: TagElements
  room: RefObject<HTMLDivElement | null>
  onOpen: (route: MediaRoute) => void
  onShotChange: (shot: ShotKey | null) => void
}

export function RoomScene({ route, wide, interactive, arrived, gacha, gachaReady, capsuleDraw, playCapsule, playSound,
  onOpenGacha, onTurnGacha, tags, room, onOpen, onShotChange }: Props) {
  const [hovered, setHovered] = useState<Hoverable | null>(null)
  const [unavailable, markUnavailable] = useState(false)
  const element = useRef<HTMLDivElement>(null)
  const gachaKnob = useRef<HTMLButtonElement>(null)
  const motion = useRef(initialDeskMotion(route))
  const [presentation, setPresentation] = useState(() => presentationVisibility(motion.current))
  const active = interactive && !gacha
  const focus = route !== 'landing' ? route : gacha ? 'gacha' : null
  const stage = useRef<ShotMotion>({ from: wide ? 'intro' : route, progress: 1, projection: route === 'library' ? 1 : 0 })
  const [camera] = useState(() => {
    const { position, fov } = wide ? INTRO : SHOTS[route]
    // 手机全景的相机离桌面很远，给显示面和衬板之间的亚毫米间隔保留深度精度。
    return { position, fov, near: 0.16, far: 60 }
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
            capsuleDraw={capsuleDraw} playCapsule={playCapsule} onOpenGacha={onOpenGacha} onOpen={onOpen} stage={stage} motion={motion} />
          <CameraRig route={route} wide={wide} gacha={gacha} room={room} stage={stage} onShotChange={onShotChange} />
          <DeskPresentation route={route} stage={stage} motion={motion} scene={element} onChange={setPresentation} playSound={playSound} />
          <DeskTagTracker elements={tags} visible={active} />
          <GachaKnobTracker button={gachaKnob} active={gachaReady && !capsuleDraw} />
        </Canvas>
      </CanvasBoundary>
      <Suspense fallback={arrived && route !== 'landing' ? <p role="status" className="scene-error">正在加载{MEDIA[route]}…</p> : null}>
        {route !== 'landing' && route !== 'journal' && route !== 'lab' && <FocusContent key={route} route={route} visible={arrived} />}
        {presentedMedia.map((name) => (route === name || presentation[name] !== 'hidden') &&
          <FocusContent key={name} route={name} presented current={route === name}
            visible={route === name && (unavailable || (arrived && presentation[name] === 'ready'))} />)}
      </Suspense>
      {gacha && route === 'landing' && <GachaControls button={gachaKnob} ready={gachaReady}
        draw={capsuleDraw} fallback={unavailable} onTurn={onTurnGacha} />}
      <DeskNavigation elements={tags} visible={active} hovered={hovered} onOpenGacha={onOpenGacha} onOpen={onOpen} />
    </div>
  )
}
