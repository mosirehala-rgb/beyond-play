import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { DeviceIcon, Icon } from '../../ui/Icon'
import { caseHref, designCases, getCase } from '../../content/cases'
import { getKnowledge } from '../../content/knowledge'
import { CaseBlocks, CaseImage } from './CaseArt'
import { experimentForLesson } from './Experiments'
import { FocusLink, KnowledgeLink, LessonLink, useAnchor, useContentHeading } from './FocusLinks'
import { SearchForm } from './SearchForm'

const caseDock = [
  { route: 'learning', label: '课程' },
  { route: 'graph', label: '图谱' },
  { route: 'library', label: '资源' },
  { route: 'journal', label: '手账' },
] as const
const clock = new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })

function CaseHomeStatus() {
  const [time, setTime] = useState(() => clock.format(new Date()))
  useEffect(() => {
    const timer = window.setInterval(() => setTime(clock.format(new Date())), 15_000)
    return () => window.clearInterval(timer)
  }, [])
  return <div className="case-home-status">
    <time dateTime={time}>{time}</time>
    <span className="case-home-signal" aria-hidden="true"><i /></span>
    <span className="case-home-charge" aria-hidden="true">100%<i /></span>
  </div>
}

function centeredScroll(row: HTMLUListElement, index: number) {
  const tile = row.children.item(index) as HTMLElement | null
  return tile ? tile.offsetLeft + (tile.offsetWidth - row.clientWidth) / 2 : row.scrollLeft
}

export function CaseScreen({ visible }: { visible: boolean }) {
  const anchor = useAnchor()
  const heading = useContentHeading(visible, anchor)
  const [query, setQuery] = useState('')
  const [previewId, setPreviewId] = useState(() => getCase(anchor)?.id ?? 'falling-blocks')
  const rail = useRef<HTMLUListElement>(null)
  const animateTo = useRef<string | null>(null)
  const centering = useRef(false)
  const detail = anchor ? getCase(anchor) : undefined
  const matches = useMemo(() => {
    const words = query.normalize('NFKC').trim().toLowerCase().split(/\s+/).filter(Boolean)
    if (!words.length) return designCases
    return designCases.filter((item) => {
      const knowledge = item.nodeIds.map((id) => `${id} ${getKnowledge(id)?.title ?? ''}`).join(' ')
      const searchable = `${item.title} ${item.sourceTitles.join(" ")} ${item.topic} ${item.id} ${knowledge} ${JSON.stringify(item.blocks)}`.normalize('NFKC').toLowerCase()
      return words.every((word) => searchable.includes(word))
    })
  }, [query])
  const index = Math.max(0, matches.findIndex((entry) => entry.id === previewId))
  const item = matches[index]

  useLayoutEffect(() => {
    const row = rail.current
    if (!row || !visible || anchor) return
    function center(behavior: ScrollBehavior) {
      if (!row) return
      const left = centeredScroll(row, index)
      if (Math.abs(row.scrollLeft - left) < 1) return
      centering.current = true
      row.scrollTo({ left, behavior })
    }
    center(animateTo.current === item.id ? 'auto' : 'instant')
    animateTo.current = null
    let width = row.clientWidth
    const observer = new ResizeObserver(() => {
      if (row.clientWidth === width) return
      width = row.clientWidth
      center('instant')
    })
    observer.observe(row)
    return () => { observer.disconnect() }
  }, [anchor, index, item, matches, visible])

  useEffect(() => {
    const row = rail.current
    if (!row) return
    let timer = 0
    function scroll(event: WheelEvent) {
      const amount = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX
      if (!amount) return
      event.preventDefault()
      centering.current = false
      const unit = event.deltaMode === 1 ? 40 : event.deltaMode === 2 ? row!.clientWidth : 1
      row!.style.scrollSnapType = 'none'
      row!.scrollLeft += amount * unit
      window.clearTimeout(timer)
      timer = window.setTimeout(() => { row!.style.scrollSnapType = '' }, 140)
    }
    row.addEventListener('wheel', scroll, { passive: false })
    return () => {
      window.clearTimeout(timer)
      row.removeEventListener('wheel', scroll)
    }
  }, [anchor, Boolean(item)])

  function select(next: number, focus = false) {
    const entry = matches[next]
    if (!entry || next === index) return
    animateTo.current = entry.id
    setPreviewId(entry.id)
    if (focus) rail.current?.children[next]?.querySelector('a')?.focus({ preventScroll: true })
  }

  const experiment = detail?.lessons.find(id => experimentForLesson(id))
  if (anchor) return <article className="case-detail">
    <header className="case-detail-heading">
      <FocusLink route="cases" href="/cases" className="case-back">
        <Icon name="back" /> 返回案例馆
      </FocusLink>
      <h2 ref={heading} tabIndex={-1}>{detail?.title ?? '没有找到这个案例'}</h2>
      {detail && <p>{detail.topic}</p>}
    </header>
    {detail && <div className="case-analysis">
      <CaseBlocks blocks={detail.blocks} study={detail} analysis />
      <ul className="case-related">
        {detail.lessons.map(id => <li key={id}><LessonLink id={id} /></li>)}
        {detail.nodeIds.map((id) => <li key={id}><KnowledgeLink id={id} /></li>)}
        {experiment && <li><FocusLink route="lab"
          href={`/lab#${experiment}`} anchor={experiment}>打开关联实验</FocusLink></li>}
      </ul>
    </div>}
  </article>

  return <div className="case-browser">
    <header className="case-home-header">
      <div className="case-home-marks" aria-hidden="true">
        <DeviceIcon route="cases" />
      </div>
      <SearchForm id="case-search" label="检索案例" placeholder="作品名称、设计主题或关联知识" query={query} onQuery={(value) => {
        animateTo.current = null
        setQuery(value)
      }} />
      <CaseHomeStatus />
    </header>
    {item ? <>
      <div className="case-caption" aria-live="polite">
        <div className="case-caption-text" key={item.id}>
          <h2 ref={heading} tabIndex={-1} title={item.title}>{item.title}</h2>
          <p title={item.topic}>{item.topic}</p>
        </div>
      </div>
      <ul ref={rail} className="case-cards" aria-label="案例列表"
        onPointerDown={() => { centering.current = false }} onWheel={() => { centering.current = false }}
        onScrollEnd={({ currentTarget: row }) => {
          if (centering.current) {
            centering.current = false
            return
          }
          if (matches.length < 2) return
          const first = centeredScroll(row, 0)
          const step = centeredScroll(row, 1) - first
          const nearest = Math.max(0, Math.min(matches.length - 1, Math.round((row.scrollLeft - first) / step)))
          setPreviewId(matches[nearest].id)
        }} onKeyDown={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
        const last = matches.length - 1
        const next = event.key === 'ArrowRight' ? Math.min(index + 1, last)
          : event.key === 'ArrowLeft' ? Math.max(index - 1, 0)
          : event.key === 'Home' ? 0 : event.key === 'End' ? last : undefined
        if (next === undefined) return
        event.preventDefault()
        select(next, true)
      }}>
        {matches.map((entry, position) => <li key={entry.id} className="case-card" data-featured={position === index}
          onFocus={() => setPreviewId(entry.id)}>
          <FocusLink route="cases" href={caseHref(entry.id)} anchor={entry.id}
            ariaLabel={`${entry.title} · ${entry.topic}`} tabIndex={position === index ? 0 : -1} onNavigate={() => setPreviewId(entry.id)}>
            <span className="case-card-art">
              {entry.image ? <CaseImage image={entry.image} decorative /> : <span className="case-cover-placeholder" aria-hidden="true">◇</span>}
            </span>
          </FocusLink>
        </li>)}
      </ul>
    </> : <p role="status">没有找到匹配的案例。</p>}
    <nav className="case-home-dock" aria-label="案例馆快捷入口">
      {caseDock.map(({ route, label }) => <FocusLink key={route} route={route} href={`/${route}`}>
        <span className="case-dock-icon" aria-hidden="true"><DeviceIcon route={route} /></span><span>{label}</span>
      </FocusLink>)}
    </nav>
    {item && (
      <div className="case-browser-footer">
        <div className="case-controls">
          <button type="button" disabled={index === 0} aria-label="上一个案例" onClick={() => select(index - 1)}><Icon name="back" /></button>
          <span>{index + 1} / {matches.length}</span>
          <button type="button" disabled={index === matches.length - 1} aria-label="下一个案例" onClick={() => select(index + 1)}><Icon name="arrow" /></button>
        </div>
        <FocusLink route="cases" href={caseHref(item.id)} anchor={item.id} className="case-open">
          查看案例 <Icon name="arrow" />
        </FocusLink>
      </div>
    )}
  </div>
}
