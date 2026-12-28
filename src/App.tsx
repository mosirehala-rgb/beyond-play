import { lazy, Suspense, useCallback, useEffect, useRef, useState, type MouseEvent } from 'react'
import { FACTS, createFactBag } from './gacha/facts'
import { GachaSlip } from './gacha/GachaSlip'
import { capsules } from './gacha/capsuleMotion'
import { drawSeconds, gachaTiming, type GachaDraw } from './gacha/timeline'
import { useCapsuleSound } from './gacha/useCapsuleSound'
import { PowerSwitch } from './opening/PowerSwitch'
import switchClick from './opening/switch-click.wav'
import { MEDIA, goTo, pathOf, returnToPreviousPage, usePreviousPage, useRoute, type Hoverable, type MediaRoute } from './route'
import roomAmbient from './scene/audio/knowledge-room-ambient.wav'
import { useBackgroundMusic } from './scene/audio/useBackgroundMusic'
import type { ShotKey } from './scene/CameraRig'
import type { TagElements } from './scene/DeskNavigation'
import { DeskGuide } from './scene/DeskGuide'
import { RoomScene } from './scene/RoomScene'
import { useDeskSound } from './scene/useDeskSound'
import { SITE_NAME } from './site'
import { playMechanicalSound, toggleSoundEffects, useSoundEffects } from './soundEffects'
import { Icon } from './ui/Icon'
import { Feedback } from './ui/Feedback'
import { useDisclosure } from './ui/disclosure'
import { useReducedMotion } from './useReducedMotion'

// off：黑场与墙面开关；lighting：开关按下，黑幕从中心揭开；
// typing：打出宽景提示；standby：等待一次点击；on：镜头推近桌面。
type Power = 'off' | 'lighting' | 'typing' | 'standby' | 'on'

const startPrompt = '点击任意位置开始'
const typingDuration = 720
const buttonVolume = 0.25
const guidePreference = 'knowledge-room:desk-guide-seen'
const GrowthFeedback = lazy(() => import('./scene/content/LearningGrowth').then(m => ({ default: m.GrowthFeedback }))
  .catch(() => ({ default: () => <></> })))

export default function App() {
  const route = useRoute()
  const previous = usePreviousPage()
  const [power, setPower] = useState<Power>(() => route === 'landing' ? 'off' : 'on')
  const [roomReady, setRoomReady] = useState(route !== 'landing')
  const [visitedContent, setVisitedContent] = useState(route !== 'landing')
  useEffect(() => {
    if (route !== 'landing') setVisitedContent(true)
  }, [route])
  // 首帧先显示开关，下一帧再初始化被开场遮住的桌面。
  useEffect(() => {
    if (roomReady) return
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setRoomReady(true))
    })
    return () => cancelAnimationFrame(frame)
  }, [roomReady])
  const [settledShot, setSettledShot] = useState<ShotKey | null>(null)
  const [gacha, setGacha] = useState(false)
  const [capsuleDraw, setCapsuleDraw] = useState<GachaDraw | null>(null)
  const [slip, setSlip] = useState<number | null>(null)
  const [guideSeen, setGuideSeen] = useState(() => {
    try { return localStorage.getItem(guidePreference) === 'true' } catch { return false }
  })
  const [guideRequested, setGuideRequested] = useState(false)
  const title = useRef<HTMLHeadingElement>(null)
  const guideHeading = useRef<HTMLHeadingElement>(null)
  const guideButton = useRef<HTMLButtonElement>(null)
  const back = useRef<HTMLAnchorElement>(null)
  const sound = useRef<HTMLAudioElement>(null)
  const lastTick = useRef(-Infinity)
  const room = useRef<HTMLDivElement>(null)
  const tags: TagElements = useRef(new Map())
  const draw = useRef(createFactBag(FACTS.length))
  const drawing = useRef(false)
  const returnFocus = useRef<Hoverable | null>(null)
  const prevRoute = useRef(route)
  const reduced = useReducedMotion()
  const effects = useSoundEffects()
  const disclose = useDisclosure()
  const music = useBackgroundMusic()
  const playDesk = useDeskSound(route)
  const { play: playCapsule, playDraw, stop: stopCapsule } = useCapsuleSound()
  const switching = route === 'landing' && (power === 'off' || power === 'lighting')
  const wide = route === 'landing' && power !== 'on'
  const arrived = settledShot === route
  const interactive = power === 'on' && route === 'landing' && arrived
  const guideVisible = interactive && !gacha && (guideRequested || !guideSeen)

  const dismissGuide = useCallback(() => {
    setGuideSeen(true)
    setGuideRequested(false)
    try { localStorage.setItem(guidePreference, 'true') } catch { /* Keep this visit's setting. */ }
  }, [])

  const closeGuide = useCallback(() => {
    dismissGuide()
    guideButton.current?.focus({ preventScroll: true })
  }, [dismissGuide])

  // One click covers mouse, touch and keyboard activation, including clicks on nested icons.
  function handleControlClick(event: MouseEvent<HTMLDivElement>) {
    if (!(event.target instanceof Element)) return
    const control = event.target.closest(
      'button, a[href], summary, input[type="checkbox"], input[type="radio"], .lesson-target'
    )
    if (!control || control.closest(':disabled, [aria-disabled="true"], [inert], [data-click-sound="custom"]')) return
    // Journal accordions manage their sibling layout and sound via their custom summaries.
    if (control.tagName === 'SUMMARY' && control.parentElement instanceof HTMLDetailsElement) {
      event.preventDefault()
      const card = control.parentElement
      const opening = !card.open
      disclose(card, opening, () => { card.open = opening })
      return
    }
    if (effects) playMechanicalSound(sound.current, buttonVolume)
  }

  function playRangeSound(target: EventTarget) {
    if (!effects || !(target instanceof HTMLInputElement) || target.type !== 'range') return
    const edge = target.value === target.max || target.value === target.min
    const now = performance.now()
    if (!edge && now - lastTick.current < 65) return
    lastTick.current = now
    playMechanicalSound(sound.current, edge ? buttonVolume : .14)
  }

  function toggleEffects() {
    toggleSoundEffects()
    if (effects) sound.current?.pause()
    else playMechanicalSound(sound.current, buttonVolume)
  }

  // The 3D objects and their accessible navigation controls share these handlers.
  function openMedia(next: MediaRoute) {
    if (guideVisible) dismissGuide()
    playMechanicalSound(sound.current, next === 'library' ? 0.45 : buttonVolume)
    goTo(next)
  }

  function openGacha() {
    if (guideVisible) dismissGuide()
    playMechanicalSound(sound.current, buttonVolume)
    setGacha(true)
  }

  function turnGacha() {
    if (!gacha || settledShot !== 'gacha' || drawing.current) return
    drawing.current = true
    const fact = draw.current()
    stopCapsule()
    playDraw(reduced)
    setCapsuleDraw({ started: performance.now(), fact, color: capsules[fact % capsules.length].color, reduced })
  }

  const resetDraw = useCallback(() => {
    drawing.current = false
    stopCapsule()
    setCapsuleDraw(null)
    setSlip(null)
  }, [stopCapsule])

  function closeSlip() {
    resetDraw()
    setGacha(false)
    returnFocus.current = 'gacha'
  }

  useEffect(() => {
    if (power !== 'typing' || route !== 'landing') return
    playDesk('typing')
    const timer = window.setTimeout(() => setPower('standby'), typingDuration)
    return () => window.clearTimeout(timer)
  }, [power, route, playDesk])

  useEffect(() => {
    if (!capsuleDraw || !gacha || route !== 'landing') return
    if (reduced && !capsuleDraw.reduced) {
      stopCapsule()
      setCapsuleDraw({ ...capsuleDraw, reduced: true })
      return
    }
    const currentDraw = capsuleDraw
    const reveal = currentDraw.reduced ? gachaTiming.reducedReveal : gachaTiming.reveal
    let frame = requestAnimationFrame(tick)
    function tick() {
      const elapsed = drawSeconds(currentDraw)
      if (elapsed < reveal) frame = requestAnimationFrame(tick)
      else setSlip(currentDraw.fact)
    }
    return () => cancelAnimationFrame(frame)
  }, [capsuleDraw, gacha, route, reduced, stopCapsule])

  useEffect(() => {
    document.title = route === 'landing' ? SITE_NAME : `${MEDIA[route]} | ${SITE_NAME}`
    if (route !== 'landing') back.current?.focus({ preventScroll: true })
    else if (prevRoute.current !== 'landing') returnFocus.current = prevRoute.current
    prevRoute.current = route

    function handleKey(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return
      if (guideVisible) { event.preventDefault(); closeGuide(); return }
      if (gacha) { event.preventDefault(); closeSlip(); return }
      if (event.target instanceof HTMLInputElement && event.target.type === 'search' && event.target.value) return
      if (route !== 'landing') {
        event.preventDefault()
        goTo('landing')
      }
    }

    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [route, gacha, guideVisible, closeGuide])

  // 直接打开子路径，或在开场途中离开全景，都不进开场。
  useEffect(() => {
    if (route !== 'landing' && power !== 'on') setPower('on')
  }, [route, power])

  // 离开全景时收起扭蛋纸条，避免镜头回到全景后浮层还开着。
  useEffect(() => {
    if (route !== 'landing') {
      resetDraw()
      setGacha(false)
    }
  }, [route, resetDraw])

  // 镜头落定后再把焦点交给标题，键盘用户不会停在已消失的按钮上。
  useEffect(() => {
    if (route !== 'landing' || power !== 'on' || !arrived) return
    const target = returnFocus.current
    returnFocus.current = null
    const returnedTag = target ? tags.current.get(target) : null
    const next = returnedTag ?? title.current
    next?.focus({ preventScroll: true })
  }, [route, power, arrived, gacha])

  useEffect(() => {
    if (guideVisible) guideHeading.current?.focus({ preventScroll: true })
  }, [guideVisible])

  return (
    <div className="knowledge-room" ref={room} onClickCapture={handleControlClick} onInputCapture={event => playRangeSound(event.target)}>
      {power === 'on' && (
        <header className="room-header" data-route={route} inert={slip !== null}>
          <h1 ref={title} tabIndex={-1} data-arrived={arrived}>
            <svg className="room-mark" viewBox="0 0 172 180" aria-hidden="true" focusable="false" fill="currentColor">
              <path d="M1.5 73.5H95V139.5H142V179H1.5Z" />
              <path d="M95 73.5H45.5A49.5 55.5 0 0 0 95 129Z" fill="var(--brand)" />
              <path fillRule="evenodd" d="M92.5 1.5H170V78H92.5ZM98.5 7H164.5V72.5H98.5Z" />
            </svg>{route === 'landing' ? SITE_NAME : MEDIA[route]}
          </h1>
          <div className="room-controls">
            {interactive && !gacha && (
              <button className="room-sound" type="button" ref={guideButton} aria-label="桌面导览" aria-expanded={guideVisible}
                aria-controls={guideVisible ? 'desk-guide' : undefined} onClick={() => {
                  if (guideVisible) closeGuide()
                  else setGuideRequested(true)
                }}><Icon name="settings" />导览</button>
            )}
            <button className="room-sound" type="button" aria-label="背景音乐" aria-pressed={music.enabled} onClick={music.toggle}>
              <span className="block-switch" aria-hidden="true" />音乐{music.enabled ? '开' : '关'}
            </button>
            <button className="room-sound" type="button" aria-label="交互音效" aria-pressed={effects}
              data-click-sound="custom" onClick={toggleEffects}>
              <span className="block-switch" aria-hidden="true" />音效{effects ? '开' : '关'}
            </button>
            {previous && route !== 'landing' && <button type="button" className="page-return"
              title={'返回' + MEDIA[previous]} onClick={returnToPreviousPage}>
              <Icon name="back" />{previous === route ? '返回上一页' : '返回' + MEDIA[previous]}
            </button>}
            {(route !== 'landing' || gacha) && (
              <a ref={back} href={pathOf('landing')} onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                event.preventDefault()
                if (gacha) closeSlip()
                else goTo('landing')
              }}><Icon name="back" />返回全景</a>
            )}
          </div>
        </header>
      )}
      {(roomReady || power !== 'off' || route !== 'landing') && <RoomScene route={route} wide={wide} interactive={interactive} arrived={arrived} gacha={gacha} onShotChange={setSettledShot}
        gachaReady={gacha && settledShot === 'gacha' && slip === null} capsuleDraw={capsuleDraw}
        onOpenGacha={openGacha} onTurnGacha={turnGacha} playCapsule={playCapsule} playSound={playDesk}
        tags={tags} room={room} onOpen={openMedia} />}
      {guideVisible && <DeskGuide heading={guideHeading} onDismiss={closeGuide} />}
      <audio className="room-click-sound" ref={sound} src={switchClick} preload="auto" muted={!effects} aria-hidden="true" />
      <audio ref={music.audio} src={roomAmbient} preload="none" loop aria-hidden="true" />
      {switching && (
        <PowerSwitch
          lighting={power === 'lighting'}
          onPower={() => {
            playMechanicalSound(sound.current)
            music.resume()
            setPower('lighting')
          }}
          onRevealed={() => setPower('typing')}
        />
      )}
      {power === 'typing' && route === 'landing' && (
        <div className="begin begin--typing" aria-hidden="true">
          <span style={{ animationDuration: `${typingDuration}ms` }}>{startPrompt}</span>
        </div>
      )}
      {power === 'standby' && route === 'landing' && (
        <button className="begin" type="button" autoFocus onClick={() => {
          music.resume()
          setPower('on')
        }}>
          <span>{startPrompt}</span>
        </button>
      )}
      {slip !== null && route === 'landing' && (
        <GachaSlip fact={FACTS[slip]} onClose={closeSlip} onReplay={resetDraw} />
      )}
      <div className="feedback-stack">
        <Feedback />
        {(visitedContent || route !== 'landing') && <Suspense fallback={null}><GrowthFeedback /></Suspense>}
      </div>
    </div>
  )
}
