import { flushSync } from 'react-dom'
import { useDisclosure } from '../../ui/disclosure'
import { ResultPager } from './ResultPager'
import { useViewState } from '../../viewHistory'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { Icon } from '../../ui/Icon'
import { getKnowledge, modulesByDomain } from '../../content/knowledge'
import { caseHref, getCase, getCaseStudy } from '../../content/cases'
import { discoverKnowledge, knowledgeStatus, lessonStatus, useArchive } from '../../content/learningArchive'
import { goTo, pathOf } from '../../route'
import { readingEmphasis } from './readingEmphasis'
import { References, ReadingText } from './ContentBlocks'
import { CaseBlocks } from './CaseArt'
import { FocusLink, KnowledgeLink, LessonLink, useAnchor, useContentHeading } from './FocusLinks'
import { FavoriteButton, graphHref, JournalLink, KnowledgeLearningActions, StatusBadge } from './ArchiveControls'
import { StudyScreenHeader } from './StudyScreenHeader'
import { KnowledgeSearchForm } from './KnowledgeSearchForm'
import { KnowledgeFilters } from './KnowledgeFilters'
import { FilterRow, FilterStack } from './FilterRow'
import { comparePublications, LibraryBookshelf, LibraryPublicationDetail, type ShelfOrder } from './LibraryBookshelf'
import { getPresentation } from './presentation/config'
import { KnowledgePresentation } from './presentation/KnowledgePresentation'
import {
  catalogPages, getLibraryPublication, isPublication, libraryAudiences, libraryTypes,
  searchLibrary, type LibraryFilters,
} from './libraryCatalog'

import './library-screen.css'

const initialFilters: LibraryFilters = { query: '', type: '', domain: '', module: '', audience: '' }

export function LibraryScreen({ visible }: { visible: boolean }) {
  const anchor = useAnchor()
  const heading = useContentHeading(visible, anchor)
  const [savedFilters, setFilters] = useViewState('LibraryScreen.setFilters', initialFilters)
  // A history entry from the old flat picker can contain a module without a parent.
  const moduleNumber = (modulesByDomain.get(savedFilters.domain)?.indexOf(savedFilters.module) ?? -1) + 1
  const filters = moduleNumber ? savedFilters : { ...savedFilters, module: '' }
  const [page, setPage] = useViewState('LibraryScreen.page', 1)
  const disclose = useDisclosure()
  const sidebar = useRef<HTMLElement>(null)
  const filtersPane = useRef<HTMLDivElement>(null)
  const catalog = useRef<HTMLDivElement>(null)
  const offsets = useRef({ filters: 0, catalog: 0 })
  useLayoutEffect(() => {
    if (anchor) return
    filtersPane.current?.scrollTo(0, offsets.current.filters)
    catalog.current?.scrollTo(0, offsets.current.catalog)
  }, [anchor])
  const [expanded, setExpanded] = useViewState('LibraryScreen.setExpanded', false)
  const [shelfOrder, setShelfOrder] = useViewState<ShelfOrder>('LibraryScreen.setShelfOrder', 'default')
  const node = anchor ? getKnowledge(anchor) : undefined
  const publication = anchor ? getLibraryPublication(anchor) : undefined
  const archive = useArchive()
  const id = node?.id
  useEffect(() => {
    if (visible && id) discoverKnowledge(id)
  }, [visible, id])

  const chrome = <StudyScreenHeader route="library" label="资源库页面">
    <FocusLink route="library" href="/library" current={!anchor}>
      <Icon name={anchor ? "back" : "search"} />{anchor ? '返回检索' : '资源检索'}
    </FocusLink>
    <JournalLink section="favorites">手账收藏</JournalLink>
  </StudyScreenHeader>

  if (publication) return <div className="library-browser">{chrome}<LibraryPublicationDetail key={publication.id} item={publication} heading={heading} /></div>

  if (node) {
    const presentation = getPresentation(node.id)
    const introduction = <>
      {node.english && <p className="knowledge-english" lang="en">{node.english}</p>}
      <p className="reading-lead"><ReadingText value={node.summary} focus={readingEmphasis[node.id]?.summary} /></p>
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
  const pages = catalogPages(results, (a, b) => comparePublications(a, b, shelfOrder))
  const total = Math.max(1, pages.length)
  const current = Math.min(page, total)
  const { items, firstPage } = pages[current - 1] ?? { items: [], firstPage: 1 }
  const visiblePublications = items.flatMap(({ resource }) => isPublication(resource) ? [resource] : [])
  const visibleResults = items.filter(({ resource }) => !isPublication(resource))
  const hasFilters = Object.values(filters).some(Boolean)
  const selectedIcons = [filters.audience, filters.type, filters.domain, moduleNumber || '']
  const selected = [
    libraryAudiences[filters.audience as keyof typeof libraryAudiences],
    libraryTypes[filters.type as keyof typeof libraryTypes],
    filters.domain, filters.module,
  ].filter(Boolean)

  function turn(next: number) {
    offsets.current.catalog = 0
    catalog.current?.scrollTo(0, 0)
    setPage(next)
  }

  function changeFilter(key: keyof LibraryFilters, value: string) {
    setFilters((current) => {
      if (key === 'domain' && (value !== current.domain || !value)) {
        return { ...current, domain: value, module: '' }
      }
      return { ...current, [key]: value }
    })
    turn(1)
  }

  return (
    <div className="library-browser">
      {chrome}
      <div className="library-search">
        <header className="library-catalog-heading">
          <h2 className="study-page-title" ref={heading} tabIndex={-1}>知识资源库</h2>
          <FilterStack values={selectedIcons} />
          <p className="library-resource-count" role="status">{results.length} 项资源</p>
          {hasFilters && <button type="button" className="library-clear" onClick={() => {
            setFilters(initialFilters)
            turn(1)
            filtersPane.current?.scrollTo(0, 0)
            heading.current?.focus()
          }}>清除筛选</button>}
          <ResultPager label="资源检索分页" current={current} total={total} onPage={turn} />
        </header>
        <aside ref={sidebar} className="library-sidebar" aria-label="搜索与筛选">
          <KnowledgeSearchForm id="library-query" label="搜索资源" placeholder="输入标题或关键词"
            query={filters.query} onQuery={(value) => changeFilter('query', value)} onSearch={() => {
              const target = exact ?? (results.length === 1 ? results[0].resource : undefined)
              if (target && 'route' in target) goTo(target.route, target.id)
            }}>
            <button type="button" className="library-filter-toggle" aria-controls="library-filters"
              aria-expanded={expanded} data-click-sound="custom" onClick={() => {
                if (sidebar.current) disclose(sidebar.current, !expanded, () => flushSync(() => setExpanded(!expanded)))
              }}>
              <Icon name="filter" />筛选
              {selected.length > 0 && <span>{selected.join(' · ')}</span>}
            </button>
            <div ref={filtersPane} onScroll={event => { offsets.current.filters = event.currentTarget.scrollTop }}
              className="library-filters" id="library-filters" data-expanded={expanded}>
              <FilterRow label="适用人群" value={filters.audience} onChange={(value) => changeFilter('audience', value)}
                options={Object.entries(libraryAudiences).map(([value, label]) => ({ value, label }))} />
              <FilterRow label="资源类型" value={filters.type} onChange={(value) => changeFilter('type', value)}
                options={Object.entries(libraryTypes).map(([value, label]) => ({ value, label }))} />
              <KnowledgeFilters label="知识类型" domain={filters.domain} module={filters.module}
                onDomain={value => changeFilter('domain', value)} onModule={value => changeFilter('module', value)} />
            </div>
          </KnowledgeSearchForm>
        </aside>
        <div className="library-catalog" data-resource-type={items[0]?.resource.type} key={current} ref={catalog} onScroll={event => { offsets.current.catalog = event.currentTarget.scrollTop }}>
          {anchor && <p role="status">没有找到该知识点，可以重新检索。</p>}
          {visiblePublications.length > 0 && <LibraryBookshelf items={visiblePublications} order={shelfOrder} onOrder={order => {
            setShelfOrder(order)
            turn(firstPage)
          }} />}
          {visibleResults.length > 0 && <ul className="library-results" aria-label="资源检索结果">
            {visibleResults.map(({ resource, nodeIds }) => <li className="library-result" data-resource-id={resource.id} key={`${resource.type}:${resource.id}`}>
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
          {!results.length && <p className="search-empty"><Icon name="search" />没有匹配的资源，可调整关键词或清除筛选。</p>}
        </div>
      </div>
    </div>
  )
}
