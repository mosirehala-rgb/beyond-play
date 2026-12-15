import { useState } from 'react'
import { foundations } from './foundations'
import { mechanics } from './mechanics'
import { experience } from './experience'
import { design } from './design'
import type { LessonVisual, VisualState } from './types'
import './lesson-guide.css'

export const visualEntries = [...foundations, ...mechanics, ...experience, ...design]
export const lessonVisuals = new Map(visualEntries.map(visual => [visual.id, visual]))

export function LessonGuide({ visual }: { visual: LessonVisual }) {
  const { Scene, intro, options, rows, headers, question, takeaway } = visual
  const initial = { index: intro ? -1 : 0 }
  const [state, setState] = useState<VisualState>(initial)
  const select = (choice: number) => setState(visual.play?.(state, choice) ?? { index: choice })
  const { index } = state
  const result = options[index] ?? intro
  const feedback = state.feedback ?? result.feedback
  return <section className="lesson-guide" aria-labelledby="lesson-question">
    <h3 id="lesson-question">{question}</h3>
    <div className="lesson-demonstration">
      <svg className="lesson-illustration" viewBox="0 0 360 180" fill="none" stroke="#493d30" strokeWidth={2.2}
        strokeLinejoin="round" strokeLinecap="round" role="img"
        aria-label={`${options[index]?.label ?? question} ${feedback}`}>
        <Scene {...state} />
        {/* The same actions are always available via the labeled buttons below. */}
        {options.map(({ target, label }, i) => target &&
          <rect key={label} className="lesson-target" x={target[0]} y={target[1]} width={target[2]} height={target[3]}
            rx={6} onClick={() => select(i)}><title>{label}</title></rect>)}
      </svg>
      <div className="lesson-switches" role="group" aria-label={question}>
        {options.map(({ label }, i) => <button type="button" key={label} aria-pressed={i === index}
          onClick={() => select(i)}>{label}</button>)}
        {intro && <button type="button" className="lesson-replay" onClick={() => setState(initial)}
          aria-label="重置演示" title="重置演示" disabled={index < 0 && !state.feedback}>
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <path d="M3 3v5h5M3 8a7.2 7.2 0 1 1 .4 5" />
          </svg>
        </button>}
      </div>
      <p className="lesson-response" role="status" aria-atomic="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <path d="M8.5 17c0-3-3-4-3-8a6.5 6.5 0 1 1 13 0c0 4-3 5-3 8ZM10 21h4m-2-4v-6m-2-2 2 2 2-2" />
        </svg>
        <span key={feedback}>{feedback}</span>
      </p>
      <table aria-label={`${headers[0]}与${headers[1]}`}>
        <thead><tr>{headers.map(title => <th scope="col" key={title}>{title}</th>)}</tr></thead>
        <tbody>{rows.map(([term, example], i) => <tr key={term} aria-current={result.row === i || undefined}>
          <th scope="row">{term}</th><td>{example}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <p className="lesson-conclusion">{takeaway}</p>
  </section>
}
