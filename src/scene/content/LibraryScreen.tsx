import { useEffect, useRef, useState } from 'react'
import { Emoji } from '../../Emoji'
import { getKnowledge, knowledgeModules } from '../../content/knowledge'
import { caseHref, getCase } from '../../content/cases'
import { discoverKnowledge, knowledgeStatus, lessonStatus, useArchive } from '../../content/learningArchive'
import { goTo, pathOf } from '../../route'
import { References, RichText } from './ContentBlocks'
import { CaseBlocks } from './CaseArt'
import { FocusLink, KnowledgeLink, LessonLink, useAnchor, useContentHeading } from './FocusLinks'
import { FavoriteButton, graphHref, JournalLink, KnowledgeLearningActions, StatusBadge } from './ArchiveControls'
import { SearchForm } from './SearchForm'
import { FilterRow } from './FilterRow'
import { comparePublications, LibraryBookshelf, LibraryPublicationDetail, type ShelfOrder } from './LibraryBookshelf'
import { getPresentation } from './presentation/config'
import { KnowledgePresentation } from './presentation/KnowledgePresentation'
import {
  getLibraryPublication, isPublication, libraryAudiences, libraryDomains, libraryModulesByDomain, libraryTypes, libraryTypeOptions,
  searchLibrary, type LibraryFilters,
} from './libraryCatalog'

const initialFilters: LibraryFilters = { query: '', type: '', domain: '', module: '', audience: '' }
const pageSize = 24

export function LibraryScreen({ visible }: { visible: boolean }) {
  const anchor = useAnchor()
  const heading = useContentHeading(visible, anchor)
  const search = useRef<HTMLInputElement>(null)
  const [filters, setFilters] = useState(initialFilters)
  const [limit, setLimit] = useState(pageSize)
  const [shelfOrder, setShelfOrder] = useState<ShelfOrder>('default')
  const node = anchor ? getKnowledge(anchor) : undefined
  const publication = anchor ? getLibraryPublication(anchor) : undefined
  const archive = useArchive()
  const id = node?.id
  useEffect(() => {
    if (visible && id) discoverKnowledge(id)
  }, [visible, id])

  if (publication) return <LibraryPublicationDetail key={publication.id} item={publication} heading={heading} />

  if (node) {
    const study = getCase(node.id)
    const presentation = getPresentation(node.id)
    const introduction = <>
      {node.english && <p className="knowledge-english" lang="en">{node.english}</p>}
      <p className="reading-lead"><RichText value={node.summary} /></p>
    </>
    const sections = node.sections.map(section => <section key={section.title}>
      <h3>{section.title}</h3>
      <CaseBlocks blocks={section.blocks} study={study} />
    </section>)
    const destinations = <>
      <FocusLink route="graph" href={graphHref(node.id)} anchor={node.id}>在图谱中查看</FocusLink>
      {study && <FocusLink route="cases" href={caseHref(node.id)} anchor={node.id}>在案例馆查看关联案例</FocusLink>}
      {node.experiment === 'guess-scoring' && <FocusLink route="lab" href="/lab#C02-L01" anchor="C02-L01"
        className="focus-action">做一轮猜拳实验</FocusLink>}
    </>
    return (
      <article className="reading-view reading-article library-article" id={node.id} key={node.id}
        data-presentation={presentation && 'illustrated'}>
        <header>
          <FocusLink route="library" href="/library">返回检索</FocusLink>
          <p className="focus-eyebrow">{node.domain} / {node.module}</p>
          <div className="favorite-title-row">
            <h2 ref={heading} tabIndex={-1}>{node.title}</h2>
            <FavoriteButton kind="knowledge" id={node.id} />
          </div>
          {presentation ? <KnowledgeLearningActions id={node.id} /> : <>
            {introduction}
            <div className="library-article-actions"><KnowledgeLearningActions id={node.id} />{destinations}</div>
          </>}
        </header>
        {presentation ? <KnowledgePresentation config={presentation}>
          {introduction}{sections}<References ids={node.sourceIds} inline />
        </KnowledgePresentation> : sections}
        <nav className="reading-links" aria-label="接着阅读">
          {presentation && <div className="presentation-links">{destinations}</div>}
          {node.courseIds.length > 0 && <><h3>关联课程</h3><ul>{node.courseIds.map((id) => <li key={id}>
            <LessonLink id={id} /> <StatusBadge label={lessonStatus(archive, id)} />
          </li>)}</ul></>}
          <h3>关联知识</h3>
          <ul>{node.relatedIds.map((id) => <li key={id}><KnowledgeLink id={id} /></li>)}</ul>
        </nav>
        {!presentation && <References ids={node.sourceIds} showIds={false} />}
      </article>
    )
  }

  const { results, exact } = searchLibrary(filters)
  const sortedPublications = results.flatMap(({ resource }) => isPublication(resource) ? [resource] : [])
    .sort((a, b) => comparePublications(a, b, shelfOrder))
  const visiblePublications = sortedPublications.slice(0, results.slice(0, limit).filter(({ resource }) => isPublication(resource)).length)
  const visibleResults = results.slice(0, limit).filter(({ resource }) => !isPublication(resource))
  const modules = libraryModulesByDomain.get(filters.domain) ?? knowledgeModules
  const shelfTitle = filters.type === 'book' ? libraryTypes.book : filters.type === 'paper' ? libraryTypes.paper : ''
  const shelfView = Boolean(shelfTitle)
  const showClear = Object.entries(filters).some(([key, value]) => value && (!shelfView || key !== 'type'))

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
    <div className="reading-view library-search" data-shelf-view={shelfView}>
      <h2 className="shelf-title-accessible" ref={heading} tabIndex={-1}>{shelfTitle || '知识资源库'}</h2>
      {anchor && <p role="status">没有找到该资源，可以重新检索。</p>}
      <SearchForm id="library-query" label="搜索资源" actionLabel="打开匹配资源" inputRef={search}
        trailing={<JournalLink section="favorites">查看手账收藏</JournalLink>}
        query={filters.query} onQuery={(value) => changeFilter('query', value)} onSearch={() => {
          const target = exact ?? (results.length === 1 ? results[0].resource : undefined)
          if (target && 'route' in target) goTo(target.route, target.id)
        }}>
        <div className="library-filters">
          <FilterRow label="适用人群" value={filters.audience} onChange={(value) => changeFilter('audience', value)}
            options={Object.entries(libraryAudiences).map(([value, label]) => ({ value, label }))} />
          <FilterRow label="资源类型" value={filters.type} onChange={(value) => changeFilter('type', value)}
            options={libraryTypeOptions} />
          <FilterRow label="知识类型" value={filters.domain} onChange={(value) => changeFilter('domain', value)}
            options={libraryDomains.map((domain) => ({ value: domain, label: domain }))} />
          <FilterRow label="知识模块" value={filters.module} onChange={(value) => changeFilter('module', value)} scroll={modules.length > 10}
            options={modules.map((module) => ({ value: module, label: module }))} />
        </div>
        {showClear && <button type="button" className="library-clear" onClick={() => {
          setFilters(initialFilters)
          setLimit(pageSize)
          search.current?.focus()
        }}>清除筛选</button>}
      </SearchForm>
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
              anchor={resource.id}>
              {resource.title}
            </FocusLink>
              : resource.url ? <a href={resource.url} target="_blank" rel="noreferrer">{resource.title}</a> : resource.title}
          </div>
          {resource.subtitle && <p className="library-result-detail" lang={resource.type === 'knowledge' ? 'en' : undefined}>{resource.subtitle}</p>}
          {resource.type !== 'knowledge' && nodeIds[0] && <p className="library-result-detail">关联知识 · <KnowledgeLink id={nodeIds[0]} /></p>}
        </li>)}
      </ul>}
      {!results.length && <p className="library-empty"><Emoji>🔎</Emoji>没有匹配的资源，可调整关键词或清除筛选。</p>}
      {results.length > limit && <button type="button" className="library-more" onClick={() => setLimit((current) => current + pageSize)}>
        显示更多资源
      </button>}
      <p className="library-resource-count" role="status">{results.length} 项资源</p>
    </div>
  )
}
