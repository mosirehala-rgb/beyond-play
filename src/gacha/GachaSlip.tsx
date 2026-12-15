import { useEffect, useRef } from 'react'
import { Emoji } from '../Emoji'
import { factImages } from './factImages'
import type { GachaFact } from './facts'

// 扭蛋动画结束后展示纸条，关闭时交还焦点。
export function GachaSlip({ fact, onClose, onReplay }: { fact: GachaFact; onClose: () => void; onReplay: () => void }) {
  const close = useRef<HTMLButtonElement>(null)
  const paper = useRef<HTMLDivElement>(null)
  const image = factImages[fact.id]

  // 浮层打开时把焦点移进来，关闭时由调用方恢复到触发点（GDD 4.4）。
  useEffect(() => { close.current?.focus({ preventScroll: true }) }, [])

  return (
    <div className="gacha-slip-layer" onClick={(event) => {
      if (event.target !== event.currentTarget) return
      if (paper.current?.getAnimations().some(({ pending, playState }) => pending || playState === 'running')) return
      onClose()
    }}>
      <div
        ref={paper}
        className="gacha-slip"
        role="dialog"
        aria-modal="true"
        aria-labelledby="gacha-slip-title"
        onKeyDown={(event) => {
          if (event.key !== 'Tab') return
          const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not(:disabled)'))
          const first = items[0]
          const last = items.at(-1)
          const boundary = event.shiftKey ? first : last
          if (event.target === boundary) {
            event.preventDefault()
            const next = event.shiftKey ? last : first
            next?.focus()
          }
        }}
      >
        <p className="gacha-slip-kicker"><Emoji>💡</Emoji>趣味知识</p>
        <h2 id="gacha-slip-title">{fact.title}</h2>
        <p className="gacha-slip-body">{fact.body}</p>
        {image && (
          <figure className="gacha-slip-figure">
            <img
              src={`${import.meta.env.BASE_URL}gacha-images/${image.file}`}
              alt={image.alt}
              width={image.width}
              height={image.height}
              decoding="async"
            />
            <figcaption>
              {image.credit
                ? <>{image.caption} · <a href={image.credit.url} target="_blank" rel="noreferrer">{image.credit.label}</a></>
                : image.caption}
            </figcaption>
          </figure>
        )}
        <div className="gacha-slip-footer">
          <p className="gacha-slip-source">出处：{fact.source}</p>
          <div className="gacha-slip-actions">
            <button ref={close} type="button" onClick={onClose}>收下</button>
            <button type="button" onClick={onReplay}>再玩一次</button>
          </div>
        </div>
      </div>
    </div>
  )
}
