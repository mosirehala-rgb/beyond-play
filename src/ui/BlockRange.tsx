import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ComponentProps } from 'react'
import { useReducedMotion } from '../useReducedMotion'
import './block-range.css'

type Props = Omit<ComponentProps<'input'>, 'type' | 'min' | 'max' | 'value'> & {
  min: number
  max: number
  value: number
  motionMode?: 'adjust' | 'preview' | 'return'
}

const clamp = (n: number) => Math.min(1, Math.max(0, n))
const cells = Array.from({ length: 8 }, (_, i) => i)

// The native input owns the value, step, keyboard behavior and accessible name.
// The eight blocks follow it independently, as in the design system's 积木撞击 example.
export function BlockRange({ min, max, value, motionMode = 'adjust', ...props }: Props) {
  const target = max > min ? clamp((value - min) / (max - min)) : 0
  const reduced = useReducedMotion()
  const root = useRef<HTMLSpanElement>(null)
  const motion = useRef({ position: target, target, velocity: 0, hit: -Infinity, force: 0 })

  useLayoutEffect(() => {
    const element = root.current!
    const state = motion.current
    const before = state.target
    state.target = target
    function draw(impact: number) {
      const width = 1 - Math.min(.11, Math.abs(impact) * .085)
      element.style.setProperty('--position', String(clamp(state.position)))
      element.style.setProperty('--impact', impact * 5 + 'px')
      element.style.setProperty('--sx', String(width))
      element.style.setProperty('--sy', String(1 / width))
    }
    if (reduced || motionMode === 'preview' || (target === before && state.position === target)) {
      state.position = target
      state.velocity = 0
      state.hit = -Infinity
      draw(0)
      return
    }
    if (Math.floor(before * 8) !== Math.floor(target * 8) || !target || target === 1) {
      state.hit = performance.now()
      state.force = Math.sign(target - before) * (target === 1 ? 1.35 : target === 0 ? .72 : .53)
    }
    const returning = motionMode === 'return'
    const stiffness = returning ? 400 : 1050
    const damping = returning ? 19 : 37
    let previous = performance.now()
    let frame = requestAnimationFrame(animate)
    function animate(now: number) {
      const elapsed = Math.min(.043, Math.max(.001, (now - previous) / 1000))
      previous = now
      const steps = Math.ceil(elapsed * 240)
      const dt = elapsed / steps
      for (let i = 0; i < steps; i++) {
        state.velocity += (stiffness * (target - state.position) - damping * state.velocity) * dt
        state.position += state.velocity * dt
        // A return to either end still gets a small bounce inside the rail.
        if (returning && (state.position < 0 || state.position > 1)) {
          state.position = clamp(state.position)
          state.velocity *= -.42
        }
      }
      const age = Math.max(0, (now - state.hit) / 1000)
      const settled = Math.abs(target - state.position) < .0003 && Math.abs(state.velocity) < .005
      if (settled) {
        state.position = target
        state.velocity = 0
      }
      draw(age < .64 ? state.force * Math.exp(-8.3 * age) * Math.sin(36 * age) : 0)
      if (!settled || age < .64) frame = requestAnimationFrame(animate)
    }
    return () => cancelAnimationFrame(frame)
  }, [target, reduced, motionMode])

  return <span ref={root} className="block-slider" data-max={target === 1}>
    <input {...props} data-grabbable type="range" min={min} max={max} value={value} className="block-range" />
    <span className="block-visual" aria-hidden="true">
      <span className="block-rail">
        {cells.map(i => <i key={i} style={{ '--index': i } as CSSProperties} />)}
      </span>
      <span className="block-lane"><span className="block-thumb"><i /><i /><i /></span></span>
      {motionMode === 'adjust' && target === 1 && <><span className="block-full">满格</span>
        <span className="block-impact">{[-105, -65, -25, 15, 55, 100].map(deg =>
          <i key={deg} style={{ '--angle': deg + 'deg' } as CSSProperties} />)}</span></>}
    </span>
  </span>
}

const rangeKeys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown']

// Only the temporary position is editable. Release always targets the latest saved value.
export function BlockProgress({ label, value, max }: { label: string; value: number; max: number }) {
  const [preview, setPreview] = useState<number | null>(null)
  const release = () => setPreview(null)
  useEffect(() => {
    window.addEventListener('blur', release)
    return () => window.removeEventListener('blur', release)
  }, [])

  return <BlockRange min={0} max={max} value={preview ?? value}
    motionMode={preview === null ? 'return' : 'preview'}
    aria-label={label} aria-valuetext={`已记录 ${value} / ${max}，松开后回到记录位置`}
    onPointerDown={event => {
      if (!event.isPrimary || event.button !== 0) return
      event.currentTarget.setPointerCapture(event.pointerId)
      setPreview(value)
    }}
    onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release} onBlur={release}
    onKeyDown={event => {
      if (rangeKeys.includes(event.key) && !event.repeat) setPreview(value)
      if (event.key === 'Escape') release()
    }}
    onKeyUp={event => { if (rangeKeys.includes(event.key)) release() }}
    onChange={event => {
      const next = event.currentTarget.valueAsNumber
      setPreview(current => current === null ? null : next)
    }} />
}
