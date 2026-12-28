import { paginate, ResultPager } from './ResultPager'
import { useViewState } from '../../viewHistory'
import { useCallback, useEffect, useRef, useState, type Ref } from 'react'
import { Icon } from '../../ui/Icon'
import { getKnowledge, knowledgeHref, knowledgeNodes, modulesByDomain, searchKnowledge, type KnowledgeId, type KnowledgeNode } from '../../content/knowledge'
import { knowledgeRelations } from '../../content/knowledgeGraph'
import { discoverKnowledge, knowledgeStatus, lessonStatus, useArchive, type Archive } from '../../content/learningArchive'
import { goTo } from '../../route'
import { useReducedMotion } from '../../useReducedMotion'
import { FavoriteButton, FavoriteIcon, JournalLink, KnowledgeLearningActions, StatusBadge } from './ArchiveControls'
import { ReadingText } from './ContentBlocks'
import { readingEmphasis } from './readingEmphasis'
import { FocusLink, LessonLink, useAnchor } from './FocusLinks'
import { graphPageSize, graphTiming, KnowledgeGraphBoard } from './KnowledgeGraphBoard'
import { SearchForm } from './SearchForm'
import { StudyScreenHeader } from './StudyScreenHeader'
import { FilterIcon } from './FilterRow'
import { KnowledgeFilters } from './KnowledgeFilters'

const firstNode = getKnowledge('KN005') ?? knowledgeNodes[0]
const resultPageSize = 4
type GraphTransition = { from: KnowledgeId; to: KnowledgeId; stage: 'closing' | 'opening' }

function GraphNeighborhood({ node, archive, centerPaper, closingTo, opening, onRecenter }: {
  node: KnowledgeNode; archive: Archive; centerPaper: Ref<HTMLDivElement>; onRecenter: (id: KnowledgeId) => void
  closingTo?: KnowledgeId; opening: boolean
}) {
  const [page, setPage] = useViewState('GraphScreen.setPage', 0)
  const neighbors = knowledgeRelations(node.id)
  const start = page * graphPageSize
  const end = Math.min(start + graphPageSize, neighbors.length)
  return <article id={node.id} className="graph-neighborhood">
    <KnowledgeGraphBoard node={node} relations={neighbors.slice(start, end)} archive={archive} centerPaper={centerPaper}
      closingTo={closingTo} opening={opening} onRecenter={onRecenter} />
    <div className="graph-board-footer">
      <div className="graph-legend" aria-label="图例">
        <span><i className="graph-hierarchy-key" data-relation="parent" aria-hidden="true">→</i>上级指向中心</span>
        <span><i className="graph-hierarchy-key" data-relation="child" aria-hidden="true">→</i>中心指向下级</span>
        <span><i className="graph-thread-key" aria-hidden="true" />直接关联</span>
        <span><i className="graph-cross-thread-key" aria-hidden="true" />纸条之间的关联</span>
        <span className="favorite-indicator"><FavoriteIcon filled />已收藏</span>
      </div>
      {neighbors.length > graphPageSize ? <div className="graph-pages">
        <button type="button" disabled={!page || Boolean(closingTo)} onClick={() => setPage(page - 1)}>上一组</button>
        <span role="status" aria-label="当前显示的关联节点">{start + 1}–{end} / {neighbors.length}</span>
        <button type="button" disabled={end === neighbors.length || Boolean(closingTo)} onClick={() => setPage(page + 1)}>下一组</button>
      </div> : <span>{neighbors.length} 个关联节点</span>}
    </div>
    <section className="graph-detail" aria-label="当前节点详情">
      <div className="graph-detail-main">
        <p className="focus-eyebrow">{node.domain} / {node.module}</p>
        <div className="favorite-title-row">
          <h3>{node.title}</h3>
          <FavoriteButton key={node.id} kind="knowledge" id={node.id} />
        </div>
        {node.english && <p className="knowledge-english" lang="en">{node.english}</p>}
        <p className="graph-detail-summary"><ReadingText value={node.summary} focus={readingEmphasis[node.id]?.summary} /></p>
      </div>
      <div className="graph-detail-actions">
        <KnowledgeLearningActions key={node.id} id={node.id} />
        {node.courseIds.length > 0 && <details className="reading-sources"><summary>关联课程</summary>
          <ul>{node.courseIds.map((id) => <li key={id}><LessonLink id={id} /> <StatusBadge label={lessonStatus(archive, id)} /></li>)}</ul>
        </details>}
      </div>
    </section>
  </article>
}

export function GraphScreen({ visible }: { visible: boolean }) {
  const archive = useArchive()
  const anchor = useAnchor()
  const requested = getKnowledge(anchor)
  const node = requested ?? firstNode
  const requestedId = requested?.id
  const [revision, resetBoard] = useState(0)
  const [browsing, setBrowsing] = useViewState('GraphScreen.setBrowsing', false)
  const [query, setQuery] = useViewState('GraphScreen.setQuery', '')
  const [domain, setDomain] = useViewState('GraphScreen.setDomain', '')
  const [savedModule, setModule] = useViewState('GraphScreen.setModule', '')
  const [learnedOnly, setLearnedOnly] = useViewState('GraphScreen.setLearnedOnly', false)
  const [favoriteOnly, setFavoriteOnly] = useViewState('GraphScreen.setFavoriteOnly', false)
  const [page, setPage] = useViewState('GraphScreen.page', 1)
  const toolbar = useRef<HTMLDivElement>(null)
  const centerPaper = useRef<HTMLDivElement>(null)
  const nextFocus = useRef<KnowledgeId | null>(null)
  const [boardOffset, setBoardOffset] = useState(0)
  const reducedMotion = useReducedMotion()
  const [transition, setTransition] = useState<GraphTransition | null>(null)
  const showResults = browsing || Boolean(query.trim())
  const module = modulesByDomain.get(domain)?.includes(savedModule) ? savedModule : ''
  const { matches, exact } = searchKnowledge(query, module, domain)
  const results = matches.filter(({ id }) => (!learnedOnly || archive.learned.includes(id)) && (!favoriteOnly || archive.bookmarks.includes(id)))

  const { current, total, items } = paginate(results, page, resultPageSize)

  useEffect(() => {
    if (visible) toolbar.current?.focus({ preventScroll: true })
  }, [visible])

  useEffect(() => {
    if (visible && requestedId) discoverKnowledge(requestedId)
  }, [visible, requestedId])

  useEffect(() => {
    if (visible && nextFocus.current === node.id && centerPaper.current) {
      nextFocus.current = null
      // Moving focus between papers must not scroll the detail panel.
      centerPaper.current.focus({ preventScroll: true })
    }
  }, [visible, node.id, showResults])

  const focusNode = useCallback((id: KnowledgeId, fromBoard = false) => {
    const surface = toolbar.current?.closest('.focus-surface')
    // Reserve just enough scroll range when a short summary replaces a long one.
    setBoardOffset(fromBoard ? surface?.scrollTop ?? 0 : 0)
    if (!fromBoard) surface?.scrollTo(0, 0)
    nextFocus.current = id
    setQuery('')
    setBrowsing(false)
    goTo('graph', id)
  }, [])

  useEffect(() => {
    if (!transition) return
    const { from, to, stage } = transition
    const expectedNode = stage === 'closing' ? from : to
    if (!visible || showResults || node.id !== expectedNode) {
      setTransition(null)
      return
    }
    const finish = () => {
      if (stage === 'closing') {
        setTransition(reducedMotion ? null : { from, to, stage: 'opening' })
        focusNode(to, true)
      } else setTransition(null)
    }
    if (reducedMotion) {
      finish()
      return
    }
    const timer = window.setTimeout(finish, graphTiming[stage])
    return () => window.clearTimeout(timer)
  }, [transition, visible, showResults, node.id, reducedMotion, focusNode])

  function recenter(id: KnowledgeId) {
    if (transition?.stage === 'closing') return
    if (reducedMotion) focusNode(id, true)
    else setTransition({ from: node.id, to: id, stage: 'closing' })
  }

  function clearFilters() {
    setDomain('')
    setModule('')
    setLearnedOnly(false)
    setFavoriteOnly(false)
    setPage(1)
  }

  function resetGraph() {
    nextFocus.current = null
    setBoardOffset(0)
    setTransition(null)
    setBrowsing(false)
    setQuery('')
    clearFilters()
    resetBoard(value => value + 1)
    goTo('graph')
    toolbar.current?.closest('.focus-surface')?.scrollTo(0, 0)
  }

  return <div className="study-workspace"
    style={!showResults && boardOffset ? { minHeight: `calc(100% + ${boardOffset}px)` } : undefined}>
    <StudyScreenHeader route="graph" label="图谱页面">
      <button type="button" onClick={resetGraph}><Icon name="reset" />恢复默认</button>
      <JournalLink section="progress">手账进度</JournalLink>
    </StudyScreenHeader>
    <div className="reading-view graph-reading">
    <div ref={toolbar} className="graph-toolbar" role="group" aria-label="图谱工具" tabIndex={-1}>
      <SearchForm id="graph-search" label="检索知识点" placeholder="游戏要素 / Game Elements" query={query}
        onQuery={(value) => {
          setQuery(value)
          setPage(1)
        }} onSearch={() => {
          const match = exact && results.includes(exact) ? exact : results.length === 1 ? results[0] : undefined
          if (match) focusNode(match.id)
        }} />
      <button type="button" className="study-outline-button" onClick={() => {
        setBrowsing(!showResults)
        if (showResults && query) { setQuery(''); setPage(1) }
      }}>{showResults ? '返回关系图' : '浏览知识点'}</button>
    </div>
    {anchor && !requested && <p role="status">没有找到这个知识点，试试重新检索。</p>}
    {showResults && <div className="graph-directory"><div className="graph-scope study-filters" aria-label="缩小检索范围">
      <KnowledgeFilters label="知识领域" domain={domain} module={module}
        onDomain={value => {
          setBrowsing(true)
          setDomain(value)
          if (domain !== value || !value) setModule('')
          setPage(1)
        }}
        onModule={value => {
          setBrowsing(true)
          setModule(value)
          setPage(1)
        }} />
      <div className="filter-row" role="group" aria-label="学习状态">
        <span className="filter-row-label" aria-hidden="true">学习状态</span>
        <div className="filter-options">
          <button type="button" aria-pressed={!learnedOnly && !favoriteOnly} onClick={() => {
            setBrowsing(true)
            setLearnedOnly(false)
            setFavoriteOnly(false)
            setPage(1)
          }}><FilterIcon value="" active={!learnedOnly && !favoriteOnly} />全部</button>
          <button type="button" aria-pressed={learnedOnly} onClick={() => {
            setBrowsing(true)
            setLearnedOnly(!learnedOnly)
            setPage(1)
          }}><FilterIcon value="learned" active={learnedOnly} />已学</button>
          <button type="button" aria-pressed={favoriteOnly} onClick={() => {
            setBrowsing(true)
            setFavoriteOnly(!favoriteOnly)
            setPage(1)
          }}><FilterIcon value="favorite" active={favoriteOnly} />已收藏</button>
        </div>
      </div>
      {(domain || module || learnedOnly || favoriteOnly) &&
        <button className="study-outline-button" type="button" onClick={clearFilters}>清除筛选</button>}
    </div>
    <div className="graph-result-list">
      <div className="graph-result-heading">
        <p className="focus-eyebrow graph-result-status" role="status">{results.length
        ? `找到 ${results.length} 个知识点`
        : <span className="search-empty"><Icon name="search" />没有匹配的知识点。</span>}</p>
        <ResultPager label="知识点检索分页" current={current} total={total} onPage={setPage} />
      </div>
      <ul key={current} className="graph-results">{items.map(({ id, title, english }) => <li key={id}>
        <div>
          <p className="graph-result-meta">{knowledgeStatus(archive, id)}
            {archive.bookmarks.includes(id) && <> · <span className="favorite-indicator"><FavoriteIcon filled />已收藏</span></>}
          </p>
          <button type="button" className="graph-result-title" onClick={() => focusNode(id)}>{title}</button>
          {english && <p className="knowledge-english" lang="en">{english}</p>}
        </div>
        <FocusLink route="library" href={knowledgeHref(id)} anchor={id}>
          打开正文<span className="graph-visually-hidden"> · {title}</span>
        </FocusLink>
      </li>)}</ul>
    </div></div>}
    {!showResults && <GraphNeighborhood key={node.id + '-' + revision} node={node} archive={archive} centerPaper={centerPaper}
      closingTo={transition?.stage === 'closing' && transition.from === node.id ? transition.to : undefined}
      opening={transition?.stage === 'opening' && transition.to === node.id} onRecenter={recenter} />}
    </div>
  </div>
}
