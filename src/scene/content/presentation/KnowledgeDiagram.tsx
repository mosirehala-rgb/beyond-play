import type { CSSProperties } from 'react'
import type { Diagram } from './config'

type Highlight = {
  current: string
  from?: string
  badge?: string
  // Also changes on repeated actions so the same transition can play again.
  event: string
}

export function KnowledgeDiagram({ diagram, highlight }: { diagram: Diagram; highlight?: Highlight }) {
  const { layout, label, steps } = diagram
  return <figure className="knowledge-diagram" aria-label={label} data-layout={layout}
    data-count={steps.length} style={{ '--steps': steps.length } as CSSProperties}>
    <ol>
      {steps.map(({ key, image, title, caption, alt }, index) => {
        const current = key === highlight?.current
        const from = key === highlight?.from
        return <li key={key} data-step={key} aria-current={current ? 'step' : undefined} data-from={from || undefined}>
          <div className="diagram-art">
            <img src={`${import.meta.env.BASE_URL}knowledge/${image}`} alt={alt} width="220" height="160" />
            {current && highlight.badge && <span key={highlight.event} aria-hidden="true">{highlight.badge}</span>}
          </div>
          <div className="diagram-caption">
            <strong>{title}</strong>{caption && <span>{caption}</span>}
          </div>
          {layout !== 'comparison' && index < steps.length - 1 &&
            <svg className="diagram-arrow" viewBox="0 0 58 20" aria-hidden="true">
              <path d="M3 12Q25 5 54 11m-9-8 9 8-11 6" />
              {from && <circle key={highlight.event} cx="51" cy="10" r="3.6" fill="currentColor" />}
            </svg>}
        </li>
      })}
    </ol>
    {layout === 'loop' && <div className="diagram-return" aria-hidden="true">
      <svg viewBox="0 0 600 32" preserveAspectRatio="none"><path d="M599 2Q599 25 576 25H24Q1 25 1 2" /></svg>
      <svg viewBox="0 0 18 14"><path d="m2 11 7-9 7 9" /></svg>
    </div>}
  </figure>
}
