import { useEffect, useState } from 'react'
import { getKnowledge, knowledgeModules } from '../../content/knowledge'
import { caseHref, getCase } from '../../content/cases'
import { discoverKnowledge, knowledgeStatus, lessonStatus, useArchive } from '../../content/learningArchive'
import { goTo, pathOf } from '../../route'
import { ContentBlocks, References, RichText } from './ContentBlocks'
import { FocusLink, KnowledgeLink, LessonLink, useAnchor, useContentHeading } from './FocusLinks'
import { FavoriteButton, graphHref, JournalLink, KnowledgeLearningActions, StatusBadge } from './ArchiveControls'
import { KnowledgeSearchForm } from './KnowledgeSearchForm'
import { FilterRow } from './FilterRow'
import { getPresentation } from './presentation/config'
import { KnowledgePresentation } from './presentation/KnowledgePresentation'
import { libraryAudiences, libraryDomains, libraryModulesByDomain, libraryTypes, searchLibrary, type LibraryFilters } from './libraryCatalog'

const initialFilters: LibraryFilters = { query: '', type: '', domain: '', module: '', audience: '' }
const pageSize = 24

export function LibraryScreen({ visible }: { visible: boolean }) {
  const anchor = useAnchor()
  const heading = useContentHeading(visible, anchor)
  const [filters, setFilters] = useState(initialFilters)
  const [limit, setLimit] = useState(pageSize)
  const node = anchor ? getKnowledge(anchor) : undefined
  const archive = useArchive()
  const id = node?.id
  useEffect(() => {
    if (visible && id) discoverKnowledge(id)
  }, [visible, id])

  if (node) {
    const presentation = getPresentation(node.id)
    const introduction = <>
      {node.english && <p className="knowledge-english" lang="en">{node.english}</p>}
      <p className="reading-lead"><RichText value={node.summary} /></p>
    </>
    const sections = node.sections.map((section) => <section key={section.title}>
      <h3>{section.title}</h3>
      <ContentBlocks blocks={section.blocks} />
    </section>)
    const destinations = <>
      <FocusLink route="graph" href={graphHref(node.id)} anchor={node.id}>在图谱中查看</FocusLink>
      {getCase(node.id) && <FocusLink route="cases" href={caseHref(node.id)} anchor={node.id}>在案例馆查看关联案例</FocusLink>}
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
  const modules = libraryModulesByDomain.get(filters.domain) ?? knowledgeModules
  const hasFilters = Object.values(filters).some(Boolean)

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
    <div className="reading-view library-search">
      <header className="library-catalog-heading">
        <h2 ref={heading} tabIndex={-1}>知识资源库</h2>
        <JournalLink section="favorites">查看手账收藏</JournalLink>
      </header>
      {anchor && <p role="status">没有找到该知识点，可以重新检索。</p>}
      <KnowledgeSearchForm id="library-query" label="搜索资源" hideLabel placeholder=""
        query={filters.query} onQuery={(value) => changeFilter('query', value)} onSearch={() => {
          const target = exact ?? (results.length === 1 ? results[0].resource : undefined)
          if (target && 'route' in target) goTo(target.route, target.id)
        }}>
        <div className="library-filters">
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
      {results.length ? <ul className="library-results" aria-label="资源检索结果">
        {results.slice(0, limit).map(({ resource, nodeIds }) => <li className="library-result" key={`${resource.type}:${resource.id}`}>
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
      </ul> : <p>没有匹配的资源，可调整关键词或清除筛选。</p>}
      {results.length > limit && <button type="button" className="library-more" onClick={() => setLimit((current) => current + pageSize)}>
        显示更多资源
      </button>}
      <p className="library-resource-count" role="status">{results.length} 项资源</p>
    </div>
  )
}
