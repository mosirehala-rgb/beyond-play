import { useEffect, useRef, useState } from 'react'
import { Grain } from './Grain'
import { FACTS, createFactBag } from './gacha/facts'
import { GachaSlip } from './gacha/GachaSlip'
import { PowerSwitch } from './opening/PowerSwitch'
import switchClick from './opening/switch-click.wav'
import { MEDIA, goTo, pathOf, useRoute, type Hoverable, type MediaRoute } from './route'
import type { ShotKey } from './scene/CameraRig'
import type { TagElements } from './scene/DeskNavigation'
import { RoomScene } from './scene/RoomScene'
import { playMechanicalSound, toggleSoundEffects, useSoundEffects } from './soundEffects'
import { useReducedMotion } from './useReducedMotion'

// off：黑场与墙面开关；lighting：开关按下，黑幕从中心揭开；
// standby：亮起后的宽景，停在原地等待一次点击；on：镜头推近桌面。
type Power = 'off' | 'lighting' | 'standby' | 'on'

// 出蛋动作时长，纸条等扭蛋滚到桌面后再打开。
const DISPENSE_MS = 820

export default function App() {
  const route = useRoute()
  const [power, setPower] = useState<Power>(() => route === 'landing' ? 'off' : 'on')
  const [settledShot, setSettledShot] = useState<ShotKey | null>(null)
  const [dispense, setDispense] = useState(0)
  const [gacha, setGacha] = useState(false)
  const [slip, setSlip] = useState<number | null>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const back = useRef<HTMLAnchorElement>(null)
  const sound = useRef<HTMLAudioElement>(null)
  const room = useRef<HTMLDivElement>(null)
  const tags: TagElements = useRef(new Map())
  const draw = useRef(createFactBag(FACTS.length))
  const timer = useRef<number | null>(null)
  const returnFocus = useRef<Hoverable | null>(null)
  const prevRoute = useRef(route)
  const reduced = useReducedMotion()
  const effects = useSoundEffects()
  const switching = route === 'landing' && (power === 'off' || power === 'lighting')
  const wide = route === 'landing' && power !== 'on'
  const arrived = settledShot === route
  const interactive = power === 'on' && route === 'landing' && arrived

  function openMedia(next: MediaRoute) {
    if (next === 'library') playMechanicalSound(sound.current, 0.45)
    goTo(next)
  }

  // 点击扭蛋机：镜头推近到扭蛋机，播场景内出蛋动作，再打开知识纸条。
  function pullGacha() {
    setGacha(true)
    setDispense((count) => count + 1)
    const next = draw.current()
    if (timer.current !== null) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      timer.current = null
      setSlip(next)
    }, reduced ? 0 : DISPENSE_MS)
  }

  // 关闭纸条：镜头回到全景，标签重新出现后再把焦点交还扭蛋机。
  function closeSlip() {
    if (timer.current !== null) window.clearTimeout(timer.current)
    timer.current = null
    setSlip(null)
    setGacha(false)
    returnFocus.current = 'gacha'
  }

  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current)
  }, [])

  useEffect(() => {
    document.title = route === 'landing' ? '知识小屋' : `${MEDIA[route]} | 知识小屋`
    if (route !== 'landing') back.current?.focus({ preventScroll: true })
    else if (prevRoute.current !== 'landing') returnFocus.current = prevRoute.current
    prevRoute.current = route

    function handleKey(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return
      if (gacha) { event.preventDefault(); closeSlip(); return }
      if (event.target instanceof HTMLInputElement && event.target.type === 'search' && event.target.value) return
      if (route !== 'landing') {
        event.preventDefault()
        goTo('landing')
      }
    }

    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [route, gacha])

  // 直接打开子路径，或在开场途中离开全景，都不进开场。
  useEffect(() => {
    if (route !== 'landing' && power !== 'on') setPower('on')
  }, [route, power])

  // 离开全景时收起扭蛋纸条，避免镜头回到全景后浮层还开着。
  useEffect(() => {
    if (route !== 'landing') {
      if (timer.current !== null) window.clearTimeout(timer.current)
      timer.current = null
      setSlip(null)
      setGacha(false)
    }
  }, [route])

  // 镜头落定后再把焦点交给标题，键盘用户不会停在已消失的按钮上。
  useEffect(() => {
    if (route !== 'landing' || power !== 'on' || !arrived) return
    const target = returnFocus.current
    returnFocus.current = null
    const returnedTag = target ? tags.current.get(target) : null
    const next = returnedTag ?? title.current
    next?.focus({ preventScroll: true })
  }, [route, power, arrived, gacha])

  return (
    <div className="knowledge-room" ref={room}>
      {power === 'on' && (
        <header className="room-header" inert={slip !== null}>
          <h1 ref={title} tabIndex={-1} data-arrived={arrived}>{route === 'landing' ? '知识小屋' : MEDIA[route]}</h1>
          <div className="room-controls">
            <button className="room-sound" type="button" aria-label="交互音效" aria-pressed={effects} onClick={toggleSoundEffects}>
              音效{effects ? '开' : '关'}
            </button>
            {route !== 'landing' && (
              <a ref={back} href={pathOf('landing')} onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                event.preventDefault()
                goTo('landing')
              }}>返回全景</a>
            )}
          </div>
        </header>
      )}
      <RoomScene route={route} wide={wide} interactive={interactive} arrived={arrived} gacha={gacha} onShotChange={setSettledShot}
        dispense={dispense} onDispense={pullGacha} tags={tags} room={room} onOpen={openMedia} />
      <audio className="room-click-sound" ref={sound} src={switchClick} preload="auto" muted={!effects} aria-hidden="true" />
      {switching && (
        <PowerSwitch
          lighting={power === 'lighting'}
          onPower={() => {
            playMechanicalSound(sound.current)
            setPower('lighting')
          }}
          onRevealed={() => setPower('standby')}
        />
      )}
      {power === 'standby' && route === 'landing' && (
        <button className="begin" type="button" autoFocus onClick={() => setPower('on')}>
          <span>点击任意位置开始</span>
        </button>
      )}
      {slip !== null && route === 'landing' && (
        <GachaSlip fact={FACTS[slip]} onClose={closeSlip} />
      )}
      <Grain />
    </div>
  )
}
