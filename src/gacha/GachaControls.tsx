import { useEffect, type CSSProperties, type RefObject } from 'react'
import { gachaTiming, type GachaDraw } from './timeline'
import './gacha-controls.css'

export function GachaControls({ button, ready, draw, fallback, onTurn }: {
  button: RefObject<HTMLButtonElement | null>; ready: boolean; draw: GachaDraw | null; fallback: boolean; onTurn: () => void
}) {
  useEffect(() => {
    if (ready && !draw) button.current?.focus({ preventScroll: true })
  }, [button, ready, draw])

  const capsuleStyle = draw ? {
    '--capsule-tone': draw.color,
    '--draw-duration': (gachaTiming.reveal - gachaTiming.release) + 's',
    '--mix-delay': gachaTiming.release + 's',
  } as CSSProperties : undefined

  return <>
    <button ref={button} type="button" className="gacha-knob" aria-label="转动扭蛋机旋钮" hidden={!ready || !!draw}
      data-click-sound="custom" onClick={onTurn} />
    <span className="gacha-announcement" role="status">{ready && draw ? '扭蛋抽取中，纸条将自动打开。' : ''}</span>
    {fallback && ready && draw && !draw.reduced && <div className="gacha-fallback-capsule" style={capsuleStyle} aria-hidden="true">
      <span /><span />
    </div>}
  </>
}
