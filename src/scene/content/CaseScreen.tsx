import { useState } from 'react'
import { caseHref, designCases } from '../../content/cases'
import { getKnowledge } from '../../content/knowledge'
import { goTo } from '../../route'
import { ContentBlocks } from './ContentBlocks'
import { experimentForLesson } from './Experiments'
import { FocusLink, KnowledgeLink, LessonLink, useAnchor, useContentHeading } from './FocusLinks'

export function CaseScreen({ visible }: { visible: boolean }) {
  const anchor = useAnchor()
  const heading = useContentHeading(visible, '')
  const [query, setQuery] = useState('')
  const words = query.normalize('NFKC').trim().toLowerCase().split(/\s+/)
  const matches = designCases.filter((item) => {
    if (!query.trim()) return true
    const knowledge = item.nodeIds.map((id) => `${id} ${getKnowledge(id)?.title ?? ''}`).join(' ')
    const searchable = `${item.title} ${item.topic} ${item.id} ${knowledge} ${JSON.stringify(item.blocks)}`.normalize('NFKC').toLowerCase()
    return words.every((word) => searchable.includes(word))
  })
  const selected = matches.findIndex((item) => item.id === (anchor || 'falling-blocks'))
  const index = Math.max(0, selected)
  const item = matches[index]
  const neighbors = matches.length <= 5 ? matches : [-2, -1, 0, 1, 2]
    .map((offset) => matches[(index + offset + matches.length) % matches.length])
  function select(offset: number) {
    goTo('cases', matches[(index + offset + matches.length) % matches.length].id)
  }

  return <div className="case-browser">
    <label className="content-select case-search">检索案例
      <input type="search" placeholder="作品名称、设计主题或关联知识" value={query}
        onChange={(event) => setQuery(event.currentTarget.value)} />
    </label>
    <div className="case-cards" aria-label="选择案例">
      {neighbors.map((entry) => <button key={entry.id} type="button" data-case={designCases.indexOf(entry) % 5}
        aria-pressed={item.id === entry.id} onClick={() => goTo('cases', entry.id)}>{entry.title}</button>)}
    </div>
    {item ? <>
      <div className="case-caption" aria-live="polite">
        <h2 ref={heading} tabIndex={-1}>{item.title}</h2><p>{item.topic}</p>
      </div>
      <div className="case-controls">
        <button type="button" disabled={matches.length < 2} aria-label="上一个案例" onClick={() => select(-1)}>‹</button>
        <span>{index + 1} / {matches.length}</span>
        <button type="button" disabled={matches.length < 2} aria-label="下一个案例" onClick={() => select(1)}>›</button>
      </div>
      <details className="case-analysis" key={item.id} open={Boolean(anchor)}>
        <summary>阅读案例分析</summary>
        <ContentBlocks blocks={item.blocks} />
        <ul className="case-related">
          {item.lesson && <li><LessonLink id={item.lesson} /></li>}
          {item.nodeIds.map((id) => <li key={id}><KnowledgeLink id={id} /></li>)}
          {item.lesson && experimentForLesson(item.lesson) && <li><FocusLink route="lab"
            href={`/lab#${item.lesson}`} anchor={item.lesson}>打开关联实验</FocusLink></li>}
        </ul>
      </details>
    </> : <p role="status">没有找到匹配的案例。</p>}
  </div>
}
