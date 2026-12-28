import { getKnowledge, getLesson, knowledgeNodes, lessons, searchKnowledge, sources, type KnowledgeId, type LessonId } from '../../content/knowledge'
import publicationData from '../../generated/library-publications.json'

export const libraryTypes = {
  book: '书籍', paper: '论文', knowledge: '知识正文', lesson: '课程', reference: '其他来源',
} as const
export const libraryTypeOptions = Object.entries(libraryTypes).map(([value, label]) => ({ value, label }))
export const libraryAudiences = { beginner: '零基础', advanced: '进阶', specialist: '专题' } as const

type Audience = keyof typeof libraryAudiences
type CatalogEntry = {
  id: string
  title: string
  subtitle?: string
  nodeIds: readonly KnowledgeId[]
  audiences: readonly Audience[]
}

type Publication = {
  id: string; type: 'book' | 'paper'; title: string; titleZh: string; author?: string; year?: number; chapter?: boolean;
  citation: string; pdf?: string; url?: string; note?: string; sourceIds: string[]; courseIds: LessonId[];
}

export type PublicationResource = CatalogEntry & Omit<Publication, 'titleZh'> & { route: 'library'; originalTitle: string }

type Resource = PublicationResource | (CatalogEntry & (
  | { type: 'knowledge'; id: KnowledgeId; route: 'library' }
  | { type: 'lesson'; route: 'learning' }
  | { type: 'reference'; url?: string }
))

export function isPublication(resource: Resource): resource is PublicationResource {
  return resource.type === 'book' || resource.type === 'paper'
}

export type LibraryFilters = {
  query: string; type: string; domain: string; module: string; audience: string
}

const specialistModules = new Set(['游戏发展历史', '游戏理论与学科研究', '无障碍与多模态体验', '触觉与身体交互', '测试、研究与体验评估'])
const specialistDomains = new Set(['游戏化与严肃游戏', '游戏文化、社会与产业'])

function lessonAudience(number: string): Audience {
  const chapter = Number(number.split('.')[0])
  if (chapter <= 1) return 'beginner'
  return chapter >= 6 ? 'specialist' : 'advanced'
}

const knowledgeAudiences = new Map(knowledgeNodes.map((node): [KnowledgeId, Audience] => {
  if (specialistDomains.has(node.domain) || specialistModules.has(node.module) || !node.courseIds.length) return [node.id, 'specialist']
  if (node.courseIds.some((id) => {
    const lesson = getLesson(id)
    return lesson && lessonAudience(lesson.number) === 'beginner'
  })) return [node.id, 'beginner']
  return [node.id, 'advanced']
}))

function linkedAudiences(ids: readonly KnowledgeId[], extra: readonly Audience[] = []) {
  const result = new Set(extra)
  for (const id of ids) {
    const audience = knowledgeAudiences.get(id)
    if (audience) result.add(audience)
  }
  return [...result]
}

// Join references to the entries that cite them, including sources cited only in a course.
const references = new Map(Object.entries(sources).map(([id, source]) => [id, {
  ...source, topics: new Set(source.nodeIds ?? []), courseAudiences: new Set<Audience>(),
}]))
for (const node of knowledgeNodes) {
  for (const id of node.sourceIds) references.get(id)?.topics.add(node.id)
}
for (const lesson of lessons) {
  for (const id of lesson.sourceIds) {
    const reference = references.get(id)
    if (!reference) continue
    for (const nodeId of lesson.nodeIds) reference.topics.add(nodeId)
    reference.courseAudiences.add(lessonAudience(lesson.number))
  }
}

// Deduplicated bibliography and checked reading links from docs/文献链接核对.csv.
const publications = (publicationData as Publication[]).map(({ titleZh, ...publication }): PublicationResource => {
  const citations = publication.sourceIds.flatMap((id) => {
    const reference = references.get(id)
    return reference ? [reference] : []
  })
  const nodeIds = [...new Set(citations.flatMap((reference) => [...reference.topics]))]
  const extraAudiences = citations.flatMap((reference) => [...reference.courseAudiences])
  return { ...publication, title: titleZh, originalTitle: publication.title, route: 'library', nodeIds,
    audiences: linkedAudiences(nodeIds, extraAudiences) }
})
const publicationsById = new Map(publications.map((entry) => [entry.id, entry]))
const publicationSources = new Set(publications.flatMap(({ sourceIds }) => sourceIds))

export function getLibraryPublication(id: string) {
  return publicationsById.get(id)
}

const catalog: Resource[] = [
  ...knowledgeNodes.map((node): Resource => ({
    type: 'knowledge', route: 'library', id: node.id, title: node.title, subtitle: node.english,
    nodeIds: [node.id], audiences: linkedAudiences([node.id]),
  })),
  ...lessons.map((lesson): Resource => ({
    type: 'lesson', route: 'learning', id: lesson.id, title: `${lesson.number} ${lesson.title}`, subtitle: lesson.objective,
    nodeIds: lesson.nodeIds, audiences: [lessonAudience(lesson.number)],
  })),
  ...publications,
  ...[...references].filter(([id]) => !publicationSources.has(id)).map(([id, reference]): Resource => {
    const nodeIds = [...reference.topics]
    return { type: 'reference', id, title: reference.label, url: reference.url, nodeIds,
      audiences: linkedAudiences(nodeIds, [...reference.courseAudiences]) }
  }),
]

const normalize = (value: string) => value.normalize('NFKC').trim().toLowerCase()
const indexedResources = catalog.map((resource) => {
  const titles = isPublication(resource) ? [resource.title, resource.originalTitle] : [resource.title]
  const bibliography = isPublication(resource) ? [resource.author, resource.citation, ...resource.sourceIds] : []
  return { resource, titles: titles.map(normalize),
    searchText: normalize([resource.id, ...titles, resource.subtitle, ...bibliography].filter(Boolean).join(' ')) }
})

export function searchLibrary({ query, type, domain, module, audience }: LibraryFilters) {
  const typed = normalize(query)
  const words = typed.split(/\s+/)
  const knowledge = typed ? searchKnowledge(query) : undefined
  const ranks = new Map(knowledge?.matches.map((node, index) => [node.id, index]))

  const results = indexedResources.flatMap(({ resource, titles, searchText }) => {
    if ((type && resource.type !== type) || (audience && !resource.audiences.some((level) => level === audience))) return []
    const eligibleNodes = resource.nodeIds.filter((id) => {
      const node = getKnowledge(id)
      return node && (!domain || node.domain === domain) && (!module || node.module === module)
    })
    if ((domain || module) && !eligibleNodes.length) return []

    let score = 0
    if (typed) {
      if (resource.type === 'knowledge') {
        const index = ranks.get(resource.id)
        if (index === undefined) return []
        score = (knowledge?.exact?.id === resource.id ? 2400 : 1000) - index
      } else if (titles.includes(typed) || normalize(resource.id) === typed) score = 2000
      else if (titles.some((title) => title.includes(typed))) score = 1250
      else if (words.every((word) => searchText.includes(word))) score = 800
      else if (eligibleNodes.some((id) => ranks.has(id))) score = 500
      else return []
    }

    return [{ resource, score, nodeIds: eligibleNodes }]
  }).sort((a, b) => b.score - a.score)

  const exact = knowledge?.exact
    ? results.find(({ resource }) => resource.type === 'knowledge' && resource.id === knowledge.exact?.id)?.resource
    : undefined
  return { results, exact }
}

// Preserve the order in which types first match the search. Sorting and
// slicing happen within a type so an adjacent shelf never leaks into a page.
type Match = ReturnType<typeof searchLibrary>['results'][number]

const pageSizes: Record<Resource['type'], number> = {
  knowledge: 10, book: 12, paper: 12, lesson: 8, reference: 8,
}

export function catalogPages(results: Match[], compare: (a: PublicationResource, b: PublicationResource) => number) {
  const groups = new Map<Resource['type'], Match[]>()
  for (const match of results) {
    const type = match.resource.type
    const group = groups.get(type)
    if (group) group.push(match)
    else groups.set(type, [match])
  }

  const pages: { items: Match[]; firstPage: number }[] = []
  for (const [type, group] of groups) {
    if (type === 'book' || type === 'paper') {
      group.sort(({ resource: a }, { resource: b }) => isPublication(a) && isPublication(b) ? compare(a, b) : 0)
    }
    const firstPage = pages.length + 1
    const limit = pageSizes[type]
    for (let start = 0; start < group.length;) {
      // Balance the final two pages if the last item would be alone.
      const remaining = group.length - start
      const size = remaining === limit + 1 ? Math.ceil(remaining / 2) : limit
      pages.push({ items: group.slice(start, start + size), firstPage })
      start += size
    }
  }
  return pages
}
