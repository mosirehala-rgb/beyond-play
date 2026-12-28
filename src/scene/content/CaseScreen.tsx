import { flushSync } from 'react-dom'
import { offset, wrap } from './caseMotion'
import { useCaseRail } from './useCaseRail'
import { useViewState } from '../../viewHistory'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { DeviceIcon, Icon } from '../../ui/Icon'
import { caseHref, designCases, getCase } from '../../content/cases'
import { getKnowledge } from '../../content/knowledge'
import { CaseBlocks, CaseImage, CasePhoto } from './CaseArt'
import { experimentForLesson } from './Experiments'
import { FocusLink, useAnchor, useContentHeading } from './FocusLinks'
import { RelatedCards } from './RelatedCards'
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

// Build the index only on the first search, then reuse it across keystrokes and visits.
const searchIndex = new Map<string, string>()
function searchText(item: typeof designCases[number]) {
  let text = searchIndex.get(item.id)
  if (text === undefined) {
    const knowledge = item.nodeIds.map((id) => `${id} ${getKnowledge(id)?.title ?? ''}`).join(' ')
    text = `${item.title} ${item.sourceTitles.join(" ")} ${item.topic} ${item.id} ${knowledge} ${JSON.stringify(item.blocks)}`.normalize('NFKC').toLowerCase()
    searchIndex.set(item.id, text)
  }
  return text
}

export function CaseScreen({ visible }: { visible: boolean }) {
  const anchor = useAnchor()
  const heading = useContentHeading(visible, anchor)
  const [query, setQuery] = useViewState('CaseScreen.setQuery', '')
  const [previewId, setPreviewId] = useViewState('CaseScreen.setPreviewId', () => getCase(anchor)?.id ?? 'falling-blocks')
  const detail = anchor ? getCase(anchor) : undefined
  const matches = useMemo(() => {
    const words = query.normalize('NFKC').trim().toLowerCase().split(/\s+/).filter(Boolean)
    if (!words.length) return designCases
    return designCases.filter((item) => {
      const searchable = searchText(item)
      return words.every((word) => searchable.includes(word))
    })
  }, [query])
  const index = Math.max(0, matches.findIndex(entry => entry.id === (detail?.id ?? previewId)))
  const item = matches[index]
  const { rail, controls } = useCaseRail(matches, index, visible, Boolean(anchor), !query, setPreviewId)
  const back = useRef<HTMLDivElement>(null)
  const wasOpen = useRef(false)
  useEffect(() => {
    if (wasOpen.current && !anchor && visible) {
      rail.current?.querySelector<HTMLAnchorElement>('a[tabindex="0"]')?.focus({ preventScroll: true })
    }
    wasOpen.current = Boolean(anchor)
  }, [anchor, visible, rail])

  useLayoutEffect(() => {
    if (detail) setPreviewId(detail.id)
  }, [detail, setPreviewId])

  function changeDetail(by: number) {
    const next = matches[wrap(index + by, matches.length)]
    if (!next || next === detail) return
    // Sliding through details stays within one visit to the gallery.
    const update = () => {
      history.replaceState({ previous: history.state?.previous }, '', '#' + encodeURIComponent(next.id))
      window.dispatchEvent(new PopStateEvent('popstate'))
    }
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const transition = document.startViewTransition(() => flushSync(update))
      transition.types?.add('case-switch')
    } else update()
  }
  function closeDetail() {
    back.current?.querySelector<HTMLAnchorElement>('.case-back')?.click()
  }
  const experiment = detail?.lessons.find(id => experimentForLesson(id))
  return <>
    <div className="case-browser" inert={Boolean(anchor)}>
      <header className="case-home-header">
        <div className="case-home-marks" aria-hidden="true">
          <DeviceIcon route="cases" />
        </div>
        <SearchForm id="case-search" label="检索案例" placeholder="作品名称、设计主题或关联知识" query={query} onQuery={setQuery}
          onSearch={() => rail.current?.querySelector<HTMLAnchorElement>('a[tabindex="0"]')?.focus({ preventScroll: true })} />
        <CaseHomeStatus />
      </header>
      {item ? <>
        <div className="case-caption" aria-live="polite">
          <div className="case-caption-text" key={item.id}>
            <h2 ref={anchor ? null : heading} tabIndex={-1} title={item.title}>{item.title}</h2>
            <p title={item.topic}>{item.topic}</p>
          </div>
        </div>
        <ul ref={rail} data-grabbable={matches.length > 1 || undefined} className="case-cards" aria-label="案例列表" aria-roledescription="轮播">
          {matches.map((entry, position) => <li key={entry.id} className="case-card" data-featured={position === index}>
            <FocusLink route="cases" href={caseHref(entry.id)} anchor={entry.id}
              transition ariaLabel={`${entry.title} · ${entry.topic}`} tabIndex={position === index ? 0 : -1}
              onNavigate={() => controls.current?.freeze(position)}>
              <span className="case-card-art">
                {entry.image
                  ? Math.abs(offset(position - index, matches.length)) <= 5 && <CaseImage image={entry.image} decorative />
                  : <span className="case-cover-placeholder" aria-hidden="true">◇</span>}
              </span>
            </FocusLink>
          </li>)}
        </ul>
      </> : <p role="status" className="search-empty"><Icon name="search" />没有找到匹配的案例。</p>}
      <div className="case-browser-footer">
        {item && <div className="case-controls" data-click-sound="custom">
          <button type="button" disabled={matches.length < 2} aria-label="上一个案例" onClick={() => controls.current?.move(-1)}><Icon name="back" /></button>
          <span>{index + 1} / {matches.length}</span>
          <button type="button" disabled={matches.length < 2} aria-label="下一个案例" onClick={() => controls.current?.move(1)}><Icon name="arrow" /></button>
        </div>}
        <nav className="case-home-dock" aria-label="案例馆快捷入口">
          {caseDock.map(({ route, label }) => <FocusLink key={route} route={route} href={`/${route}`}>
            <span className="case-dock-icon" aria-hidden="true"><DeviceIcon route={route} /></span><span>{label}</span>
          </FocusLink>)}
        </nav>
        {item && <FocusLink route="cases" href={caseHref(item.id)} anchor={item.id} transition className="case-open" onNavigate={() => controls.current?.freeze(index)}>
          查看案例 <Icon name="arrow" />
        </FocusLink>}
      </div>
    </div>
    {anchor && <div ref={back} className="case-overlay" role="dialog" aria-labelledby="case-title"
      onClick={event => { if (event.target === event.currentTarget) closeDetail() }}
      onKeyDown={event => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
        if (event.key === 'Escape') closeDetail()
        else if (event.key === 'ArrowLeft') changeDetail(-1)
        else if (event.key === 'ArrowRight') changeDetail(1)
        else return
        event.preventDefault()
      }}>
      {detail && matches.length > 1 && <button className="case-step case-prev" aria-label="上一个案例" onClick={() => changeDetail(-1)}><Icon name="back" /></button>}
      <article className="case-detail" key={anchor}>
        <header className="case-detail-heading">
          <FocusLink route="cases" href="/cases" transition className="case-back">
            <Icon name="back" /> 返回案例馆
          </FocusLink>
          <h2 id="case-title" ref={heading} tabIndex={-1}>{detail?.title ?? '没有找到这个案例'}</h2>
          {detail && <p>{detail.topic}</p>}
          {detail?.image && <CasePhoto image={detail.image} cover />}
        </header>
        {detail && <div className="case-analysis" tabIndex={0} aria-label="案例分析">
          <CaseBlocks blocks={detail.blocks} study={detail} analysis separateCover />
          <nav className="case-related" aria-label="关联学习内容">
            <RelatedCards lessons={detail.lessons} />
            <RelatedCards nodes={detail.nodeIds} />
            {experiment && <FocusLink route="lab" href={`/lab#${experiment}`} anchor={experiment}>打开关联实验</FocusLink>}
          </nav>
        </div>}
      </article>
      {detail && matches.length > 1 && <button className="case-step case-next" aria-label="下一个案例" onClick={() => changeDetail(1)}><Icon name="arrow" /></button>}
    </div>}
  </>
}
