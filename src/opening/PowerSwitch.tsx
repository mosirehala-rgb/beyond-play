import { Canvas } from '@react-three/fiber'
import { useEffect, useState } from 'react'
import { CanvasBoundary } from '../scene/CanvasBoundary'
import { WallSwitch } from './WallSwitch'
import './power-switch.css'

type Props = {
  lighting: boolean
  onPower: () => void
  onRevealed: () => void
}

function SwitchFallback({ lighting, onPressed }: { lighting: boolean; onPressed: () => void }) {
  useEffect(() => { if (lighting) onPressed() }, [lighting, onPressed])
  return <div className="power-switch-fallback" />
}

export function PowerSwitch({ lighting, onPower, onRevealed }: Props) {
  const [keyboardFocus, setKeyboardFocus] = useState(false)
  const [reveal, setReveal] = useState(false)

  return (
    <div className={reveal ? 'power-opening power-opening--lighting' : 'power-opening'}>
      <div className="power-opening__surface" aria-hidden="true" onAnimationEnd={onRevealed}>
        <CanvasBoundary fallback={<SwitchFallback lighting={lighting} onPressed={() => setReveal(true)} />}>
          <Canvas
            orthographic
            camera={{ position: [0, 0, 5], zoom: 86, near: 0.05, far: 30 }}
            dpr={[1, 1.75]}
            frameloop="demand"
            shadows="percentage"
          >
            <WallSwitch lighting={lighting} keyboardFocus={keyboardFocus} onPressed={() => setReveal(true)} />
          </Canvas>
        </CanvasBoundary>
      </div>
      <button
        className="power-switch__target"
        type="button"
        aria-label="点亮工作台"
        disabled={lighting}
        onFocus={(event) => setKeyboardFocus(event.currentTarget.matches(':focus-visible'))}
        onBlur={() => setKeyboardFocus(false)}
        onClick={onPower}
      />
    </div>
  )
}
