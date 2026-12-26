import { useEffect, useState } from 'react'
import { Icon } from '../../ui/Icon'
import { getKnowledge, knowledgeModules } from '../../content/knowledge'
import { caseHref, getCase, getCaseStudy } from '../../content/cases'
import { discoverKnowledge, knowledgeStatus, lessonStatus, useArchive } from '../../content/learningArchive'
import { goTo, pathOf } from '../../route'
import { References, RichText } from './ContentBlocks'
import { CaseBlocks } from './CaseArt'
import { FocusLink, KnowledgeLink, LessonLink, useAnchor, useContentHeading } from './FocusLinks'
import { FavoriteButton, graphHref, JournalLink, KnowledgeLearningActions, StatusBadge } from './ArchiveControls'
import { StudyScreenHeader } from './StudyScreenHeader'
import { KnowledgeSearchForm } from './KnowledgeSearchForm'
import { FilterRow } from './FilterRow'
import { comparePublications, LibraryBookshelf, LibraryPublicationDetail, type ShelfOrder } from './LibraryBookshelf'
import { getPresentation } from './presentation/config'
import { KnowledgePresentation } from './presentation/KnowledgePresentation'
import {
  getLibraryPublication, isPublication, libraryAudiences, libraryDomains, libraryModulesByDomain, libraryTypes,
  searchLibrary, type LibraryFilters,
} from './libraryCatalog'

import './library-screen.css'

const initialFilters: LibraryFilters = { query: '', type: '', domain: '', module: '', audience: '' }
const pageSize = 24

export function LibraryScreen({ visible }: { visible: boolean }) {
  const anchor = useAnchor()
  const heading = useContentHeading(visible, anchor)
  const [filters, setFilters] = useState(initialFilters)
  const [limit, setLimit] = useState(pageSize)
  const [expanded, setExpanded] = useState(false)
  const [shelfOrder, setShelfOrder] = useState<ShelfOrder>('default')
  const node = anchor ? getKnowledge(anchor) : undefined
  const publication = anchor ? getLibraryPublication(anchor) : undefined
  const archive = useArchive()
  const id = node?.id
  useEffect(() => {
    if (visible && id) discoverKnowledge(id)
  }, [visible, id])

  const chrome = <StudyScreenHeader label="资源库页面">
    <FocusLink route="library" href="/library" current={!anchor}>
      {anchor && <span aria-hidden="true">←</span>}{anchor ? '返回检索' : '资源检索'}
    </FocusLink>
    <JournalLink section="favorites">手账收藏</JournalLink>
  </StudyScreenHeader>

  if (publication) return <div className="library-browser">{chrome}<LibraryPublicationDetail key={publication.id} item={publication} heading={heading} /></div>

  if (node) {
    const presentation = getPresentation(node.id)
    const introduction = <>
      {node.english && <p className="knowledge-english" lang="en">{node.english}</p>}
      <p className="reading-lead"><RichText value={node.summary} /></p>
    </>
    const sections = node.sections.map((section) => <section key={section.title}>
      <h3>{section.title}</h3>
      <CaseBlocks blocks={section.blocks} study={getCaseStudy(node.id)} />
    </section>)
    const destinations = <>
      <FocusLink route="graph" href={graphHref(node.id)} anchor={node.id}>在图谱中查看</FocusLink>
      {getCase(node.id) && <FocusLink route="cases" href={caseHref(node.id)} anchor={node.id}>在案例馆查看关联案例</FocusLink>}
      {node.experiment === 'guess-scoring' && <FocusLink route="lab" href="/lab#C02-L01" anchor="C02-L01"
        className="focus-action">做一轮猜拳实验</FocusLink>}
    </>
    return (
      <div className="library-browser">
        {chrome}
        <article className="reading-view reading-article library-article" id={node.id} key={node.id}
          data-presentation={presentation && 'illustrated'}>
          <header>
            <p className="focus-eyebrow">{node.domain} / {node.module}</p>
            <div className="favorite-title-row">
              <h2 ref={heading} tabIndex={-1}>{node.title}</h2>
              <FavoriteButton kind="knowledge" id={node.id} />
            </div>
            {!presentation && introduction}
            <KnowledgeLearningActions id={node.id} />
            {!presentation && destinations}
          </header>
          {presentation ? <KnowledgePresentation config={presentation}>
            {introduction}
            {sections}
            <References ids={node.sourceIds} inline />
          </KnowledgePresentation> : sections}
          <nav className="reading-links" aria-label="接着阅读">
            {presentation && <div className="presentation-links">{destinations}</div>}
            {node.courseIds.length > 0 && <><h3>关联课程</h3><ul className="library-related-list">{node.courseIds.map((id) => <li className="study-card" key={id}>
              <LessonLink id={id} /> <StatusBadge label={lessonStatus(archive, id)} />
            </li>)}</ul></>}
            <h3>关联知识</h3>
            <ul className="library-related-list">{node.relatedIds.map((id) => <li className="study-card" key={id}><KnowledgeLink id={id} /></li>)}</ul>
          </nav>
          {!presentation && <References ids={node.sourceIds} showIds={false} />}
        </article>
      </div>
    )
  }

  const { results, exact } = searchLibrary(filters)
  const sortedPublications = results.flatMap(({ resource }) => isPublication(resource) ? [resource] : [])
    .sort((a, b) => comparePublications(a, b, shelfOrder))
  const visiblePublications = sortedPublications.slice(0, results.slice(0, limit).filter(({ resource }) => isPublication(resource)).length)
  const visibleResults = results.slice(0, limit).filter(({ resource }) => !isPublication(resource))
  const modules = libraryModulesByDomain.get(filters.domain) ?? knowledgeModules
  const hasFilters = Object.values(filters).some(Boolean)
  const selected = [
    libraryAudiences[filters.audience as keyof typeof libraryAudiences],
    libraryTypes[filters.type as keyof typeof libraryTypes],
    filters.domain, filters.module,
  ].filter(Boolean)

  function changeFilter(key: keyof LibraryFilters, value: string) {
    setFilters((current) => {
      if (key === 'domain' && value && !libraryModulesByDomain.get(value)?.includes(current.module)) {
        return { ...current, domain: value, module: '' }
      }
      return { ...current, [key]: value }
    })
    setLimit(pageSize)
  }

  return (
    <div className="library-browser">
      {chrome}
      <div className="library-search">
        <header className="library-catalog-heading">
          <h2 className="study-page-title" ref={heading} tabIndex={-1}>知识资源库</h2>
          <p className="library-resource-count" role="status">{results.length} 项资源</p>
        </header>
        <aside className="library-sidebar" aria-label="搜索与筛选">
          <KnowledgeSearchForm id="library-query" label="搜索资源" placeholder="输入标题或关键词"
            query={filters.query} onQuery={(value) => changeFilter('query', value)} onSearch={() => {
              const target = exact ?? (results.length === 1 ? results[0].resource : undefined)
              if (target && 'route' in target) goTo(target.route, target.id)
            }}>
            <button type="button" className="library-filter-toggle" aria-controls="library-filters"
              aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
              <Icon name="filter" />筛选
              {selected.length > 0 && <span>{selected.join(' · ')}</span>}
            </button>
            <div className="library-filters" id="library-filters" data-expanded={expanded}>
              <FilterRow label="适用人群" value={filters.audience} onChange={(value) => changeFilter('audience', value)}
                options={Object.entries(libraryAudiences).map(([value, label]) => ({ value, label }))} />
              <FilterRow label="资源类型" value={filters.type} onChange={(value) => changeFilter('type', value)}
                options={Object.entries(libraryTypes).map(([value, label]) => ({ value, label }))} />
              <FilterRow label="知识类型" value={filters.domain} onChange={(value) => changeFilter('domain', value)}
                options={libraryDomains.map((domain) => ({ value: domain, label: domain }))} />
              <FilterRow label="知识模块" value={filters.module} onChange={(value) => changeFilter('module', value)} scroll={modules.length > 10}
                options={modules.map((module) => ({ value: module, label: module }))} />
            </div>
          </KnowledgeSearchForm>
          {hasFilters && <button type="button" className="library-clear" onClick={() => {
            setFilters(initialFilters)
            setLimit(pageSize)
            heading.current?.focus()
          }}>清除筛选</button>}
        </aside>
        <div className="library-catalog">
          {anchor && <p role="status">没有找到该知识点，可以重新检索。</p>}
          {visiblePublications.length > 0 && <LibraryBookshelf items={visiblePublications} order={shelfOrder} onOrder={setShelfOrder} />}
          {visibleResults.length > 0 && <ul className="library-results" aria-label="资源检索结果">
            {visibleResults.map(({ resource, nodeIds }) => <li className="library-result" key={`${resource.type}:${resource.id}`}>
              <div className="library-result-meta">
                <span className="library-resource-type">{libraryTypes[resource.type]}</span>
                {resource.audiences.map((audience) => <span key={audience}>{libraryAudiences[audience]}</span>)}
                {resource.type === 'knowledge' && <><StatusBadge label={knowledgeStatus(archive, resource.id)} />
                  {archive.bookmarks.includes(resource.id) && <span className="favorite-marker">已收藏</span>}</>}
              </div>
              <div className="library-result-title">
                {'route' in resource ? <FocusLink route={resource.route} href={`${pathOf(resource.route)}#${resource.id}`}
                  anchor={resource.id}>{resource.title}</FocusLink>
                  : resource.url ? <a href={resource.url} target="_blank" rel="noreferrer">{resource.title}</a> : resource.title}
              </div>
              {resource.subtitle && <p className="library-result-detail" lang={resource.type === 'knowledge' ? 'en' : undefined}>{resource.subtitle}</p>}
              {resource.type !== 'knowledge' && nodeIds[0] && <p className="library-result-detail">关联知识 · <KnowledgeLink id={nodeIds[0]} /></p>}
            </li>)}
          </ul>}
          {!results.length && <p>没有匹配的资源，可调整关键词或清除筛选。</p>}
          {results.length > limit && <button type="button" className="library-more" onClick={() => setLimit((current) => current + pageSize)}>
            显示更多资源
          </button>}
        </div>
      </div>
    </div>
  )
}
