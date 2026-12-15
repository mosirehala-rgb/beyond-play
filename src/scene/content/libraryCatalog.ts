import { designCases } from '../../content/cases'
import { getKnowledge, getLesson, knowledgeNodes, lessons, searchKnowledge, sources, type KnowledgeId } from '../../content/knowledge'
import { experimentForLesson, experimentIds } from './Experiments'

export const libraryTypes = {
  knowledge: '知识正文', lesson: '课程', case: '案例分析', experiment: '实验与练习', reference: '参考来源',
} as const
export const libraryAudiences = { beginner: '零基础', advanced: '进阶', specialist: '专题' } as const
export const libraryDomains = [...new Set(knowledgeNodes.map(({ domain }) => domain))]
export const libraryModulesByDomain = new Map(libraryDomains.map((domain) => [domain,
  [...new Set(knowledgeNodes.filter((node) => node.domain === domain).map(({ module }) => module))],
]))

type Audience = keyof typeof libraryAudiences
type Resource = {
  id: string
  title: string
  subtitle?: string
  nodeIds: readonly KnowledgeId[]
  audiences: readonly Audience[]
} & (
  | { type: 'knowledge'; id: KnowledgeId; route: 'library' }
  | { type: 'lesson'; route: 'learning' }
  | { type: 'case'; route: 'cases' }
  | { type: 'experiment'; route: 'lab' }
  | { type: 'reference'; url?: string }
)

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

const catalog: Resource[] = [
  ...knowledgeNodes.map((node): Resource => ({
    type: 'knowledge', route: 'library', id: node.id, title: node.title, subtitle: node.english,
    nodeIds: [node.id], audiences: linkedAudiences([node.id]),
  })),
  ...lessons.map((lesson): Resource => ({
    type: 'lesson', route: 'learning', id: lesson.id, title: `${lesson.number} ${lesson.title}`, subtitle: lesson.objective,
    nodeIds: lesson.nodeIds, audiences: [lessonAudience(lesson.number)],
  })),
  ...designCases.map((item): Resource => {
    const lesson = item.lesson && getLesson(item.lesson)
    return { type: 'case', route: 'cases', id: item.id, title: item.title, subtitle: item.topic,
      nodeIds: item.nodeIds, audiences: lesson ? [lessonAudience(lesson.number)] : linkedAudiences(item.nodeIds) }
  }),
  ...experimentIds.flatMap((id): Resource[] => {
    const experiment = experimentForLesson(id)
    const lesson = getLesson(id)
    return experiment && lesson ? [{ type: 'experiment', route: 'lab', id, title: experiment.title, subtitle: experiment.description,
      nodeIds: lesson.nodeIds, audiences: [lessonAudience(lesson.number)] }] : []
  }),
  ...[...references].map(([id, reference]): Resource => {
    const nodeIds = [...reference.topics]
    return { type: 'reference', id, title: reference.label, url: reference.url, nodeIds,
      audiences: linkedAudiences(nodeIds, [...reference.courseAudiences]) }
  }),
]

const normalize = (value: string) => value.normalize('NFKC').trim().toLowerCase()
const indexedResources = catalog.map((resource) => ({ resource, title: normalize(resource.title),
  searchText: normalize([resource.id, resource.title, resource.subtitle].filter(Boolean).join(' ')) }))

export function searchLibrary({ query, type, domain, module, audience }: LibraryFilters) {
  const typed = normalize(query)
  const words = typed.split(/\s+/)
  const knowledge = typed ? searchKnowledge(query) : undefined
  const ranks = new Map(knowledge?.matches.map((node, index) => [node.id, index]))

  const results = indexedResources.flatMap(({ resource, title, searchText }) => {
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
      } else if (title === typed || normalize(resource.id) === typed) score = 2000
      else if (title.includes(typed)) score = 1250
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
