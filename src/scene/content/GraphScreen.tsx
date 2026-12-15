import { useEffect, useState } from 'react'
import { getKnowledge, knowledgeNodes, searchKnowledge, type KnowledgeId, type KnowledgeNode } from '../../content/knowledge'
import { knowledgeNeighbors } from '../../content/knowledgeGraph'
import { discoverKnowledge, knowledgeStatus, lessonStatus, useArchive, type Archive } from '../../content/learningArchive'
import { goTo } from '../../route'
import { FavoriteButton, FavoriteIcon, JournalLink, KnowledgeLearningActions, StatusBadge } from './ArchiveControls'
import { RichText } from './ContentBlocks'
import { KnowledgeLink, LessonLink, useAnchor, useContentHeading } from './FocusLinks'
import { graphPageSize, KnowledgeGraphBoard } from './KnowledgeGraphBoard'
import { KnowledgeSearchForm } from './KnowledgeSearchForm'
import { FilterRow } from './FilterRow'

const domains = [...new Set(knowledgeNodes.map(({ domain }) => domain))]
const firstNode = getKnowledge('KN005') ?? knowledgeNodes[0]
const resultPageSize = 12

function GraphNeighborhood({ node, archive, onRecenter }: {
  node: KnowledgeNode; archive: Archive; onRecenter: (id: KnowledgeId) => void
}) {
  const [page, setPage] = useState(0)
  const neighbors = knowledgeNeighbors(node.id)
  const start = page * graphPageSize
  const end = Math.min(start + graphPageSize, neighbors.length)
  return <article id={node.id} className="graph-neighborhood">
    <KnowledgeGraphBoard node={node} ids={neighbors.slice(start, end)} archive={archive} onRecenter={onRecenter} />
    <div className="graph-board-footer">
      <div className="graph-legend" aria-label="图例">
        <span><i className="graph-thread-key" aria-hidden="true" />直接关联</span>
        <span><i className="graph-learned-key" aria-hidden="true" />已学</span>
        <span className="favorite-indicator"><FavoriteIcon filled />已收藏</span>
      </div>
      {neighbors.length > graphPageSize ? <div className="graph-pages">
        <button type="button" disabled={!page} onClick={() => setPage(page - 1)}>上一组</button>
        <span role="status" aria-label="当前显示的关联节点">{start + 1}–{end} / {neighbors.length}</span>
        <button type="button" disabled={end === neighbors.length} onClick={() => setPage(page + 1)}>下一组</button>
      </div> : <span>{neighbors.length} 个关联节点</span>}
    </div>
    <section className="graph-detail" aria-label="当前节点详情">
      <p className="focus-eyebrow">{node.domain} / {node.module}</p>
      <div className="favorite-title-row">
        <h3>{node.title}</h3>
        <FavoriteButton key={node.id} kind="knowledge" id={node.id} />
      </div>
      {node.english && <p className="knowledge-english" lang="en">{node.english}</p>}
      <p><RichText value={node.summary} /></p>
      <KnowledgeLearningActions key={node.id} id={node.id} />
      {node.courseIds.length > 0 && <details className="reading-sources"><summary>关联课程</summary>
        <ul>{node.courseIds.map((id) => <li key={id}><LessonLink id={id} /> <StatusBadge label={lessonStatus(archive, id)} /></li>)}</ul>
      </details>}
    </section>
  </article>
}

export function GraphScreen({ visible }: { visible: boolean }) {
  const archive = useArchive()
  const anchor = useAnchor()
  const requested = getKnowledge(anchor)
  const node = requested ?? firstNode
  const requestedId = requested?.id
  const [browsing, setBrowsing] = useState(false)
  const [query, setQuery] = useState('')
  const [domain, setDomain] = useState('')
  const [module, setModule] = useState('')
  const [learnedOnly, setLearnedOnly] = useState(false)
  const [favoriteOnly, setFavoriteOnly] = useState(false)
  const [limit, setLimit] = useState(resultPageSize)
  const heading = useContentHeading(visible, anchor)
  const showResults = browsing || Boolean(query.trim())
  const modules = [...new Set(knowledgeNodes.filter((item) => !domain || item.domain === domain).map((item) => item.module))]
  const { matches, exact } = searchKnowledge(query, module, domain)
  const results = matches.filter(({ id }) => (!learnedOnly || archive.learned.includes(id)) && (!favoriteOnly || archive.bookmarks.includes(id)))

  useEffect(() => {
    if (visible && requestedId) discoverKnowledge(requestedId)
  }, [visible, requestedId])

  function focusNode(id: KnowledgeId) {
    setQuery('')
    setBrowsing(false)
    goTo('graph', id)
  }

  function clearFilters() {
    setDomain('')
    setModule('')
    setLearnedOnly(false)
    setFavoriteOnly(false)
    setLimit(resultPageSize)
  }

  return <div className="reading-view graph-reading">
    <header className="graph-header">
      <h2 ref={heading} tabIndex={-1}>知识图谱</h2>
      <JournalLink section="progress">手账里的学习进度</JournalLink>
    </header>
    <KnowledgeSearchForm id="graph-search" query={query} action="定位" onQuery={(value) => {
      setQuery(value)
      setLimit(resultPageSize)
    }} onSearch={() => {
      const match = exact && results.includes(exact) ? exact : results.length === 1 ? results[0] : undefined
      if (match) focusNode(match.id)
    }} />
    <div className="graph-toolbar">
      {!showResults && <p>点卡片读正文，点圆形图标切换中心节点。</p>}
      <button type="button" onClick={() => {
        setBrowsing(!showResults)
        if (showResults) setQuery('')
      }}>{showResults ? '返回关系图' : '浏览知识点'}</button>
    </div>
    {anchor && !requested && <p role="status">没有找到这个知识点，试试重新检索。</p>}
    <div className="graph-scope" aria-label="缩小检索范围">
      <FilterRow label="知识领域" value={domain} options={domains.map((value) => ({ value, label: value }))}
        onChange={(value) => {
          setBrowsing(true)
          setDomain(value)
          setModule('')
          setLimit(resultPageSize)
        }} />
      <FilterRow label="知识模块" value={module} scroll={modules.length > 10}
        options={modules.map((value) => ({ value, label: value }))} onChange={(value) => {
          setBrowsing(true)
          setModule(value)
          setLimit(resultPageSize)
        }} />
      <div className="filter-row" role="group" aria-label="学习状态">
        <span className="filter-row-label" aria-hidden="true">学习状态</span>
        <div className="filter-options">
          <button type="button" aria-pressed={!learnedOnly && !favoriteOnly} onClick={() => {
            setBrowsing(true)
            setLearnedOnly(false)
            setFavoriteOnly(false)
            setLimit(resultPageSize)
          }}>全部</button>
          <button type="button" aria-pressed={learnedOnly} onClick={() => {
            setBrowsing(true)
            setLearnedOnly(!learnedOnly)
            setLimit(resultPageSize)
          }}>已学</button>
          <button type="button" aria-pressed={favoriteOnly} onClick={() => {
            setBrowsing(true)
            setFavoriteOnly(!favoriteOnly)
            setLimit(resultPageSize)
          }}>已收藏</button>
          {(domain || module || learnedOnly || favoriteOnly) && <button type="button" onClick={clearFilters}>清除筛选</button>}
        </div>
      </div>
    </div>
    {!showResults ? <GraphNeighborhood key={node.id} node={node} archive={archive} onRecenter={focusNode} /> : <>
      <p className="focus-eyebrow graph-result-status" role="status">{results.length ? `找到 ${results.length} 个知识点` : '没有匹配的知识点。'}</p>
      <ul className="graph-results">{results.slice(0, limit).map(({ id, title, english }) => <li key={id}>
        <div>
          <p className="graph-result-meta">{knowledgeStatus(archive, id)}
            {archive.bookmarks.includes(id) && <> · <span className="favorite-indicator"><FavoriteIcon filled />已收藏</span></>}
          </p>
          <KnowledgeLink id={id} />
          {english && <p className="knowledge-english" lang="en">{english}</p>}
        </div>
        <button type="button" aria-label={`在图谱定位 ${title}`} onClick={() => focusNode(id)}>在图谱定位</button>
      </li>)}</ul>
      {limit < results.length && <button type="button" className="graph-more" onClick={() => setLimit(limit + resultPageSize)}>显示更多知识点</button>}
    </>}
  </div>
}
