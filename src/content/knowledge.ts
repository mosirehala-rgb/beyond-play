import foundationData from './foundation.json'
import designData from './design.json'
import historyTheoryData from './history-theory.json'
import challengeRewardsData from './challenge-rewards.json'
import progressionEconomyData from './progression-economy.json'
import feedbackSocialData from './feedback-social.json'
import balanceMotivationData from './balance-motivation.json'
import cognitionEmotionData from './cognition-emotion.json'
import behaviorSocialData from './behavior-social.json'
import playerModelsRegulationData from './player-models-regulation.json'
import narrativeAudiovisualData from './narrative-audiovisual.json'
import spaceInteractionData from './space-interaction.json'
import hapticsExperienceData from './haptics-experience.json'
import accessibilityDesignThinkingData from './accessibility-design-thinking.json'
import remainingContentData from './remaining-content.json'
import type frameworkFigures from './figures/frameworks.json'

export type KnowledgeId = `KN${number}`
export type LessonId = `C${number}-L${number}`

export type ContentBlock =
  | { kind: 'paragraph'; text: string }
  | { kind: 'subheading'; text: string }
  | { kind: 'formula'; text: string }
  | { kind: 'list'; items: string[]; ordered?: boolean }
  | { kind: 'table'; headers: string[]; rows: string[][] }
  | { kind: 'figure'; figure: keyof typeof frameworkFigures }

export type KnowledgeNode = {
  id: KnowledgeId
  sourceId: string // Cross-reference to the manuscript, never a public anchor.
  title: string
  domain: string
  module: string
  english: string
  keywords: string[]
  summary: string
  sections: { title: string; blocks: ContentBlock[] }[]
  relatedIds: KnowledgeId[]
  courseIds: LessonId[]
  sourceIds: string[]
  experiment?: 'guess-scoring'
}

export type QuizItem = {
  prompt: string
  options: string[]
  answer: number
  right: string
  wrong: string
}

type Lesson = {
  id: LessonId
  title: string
  number: string
  objective: string
  minutes: number
  body: ContentBlock[]
  quiz: QuizItem[]
  practice: { prompt: string; reference: string; feedback: string }
  nodeIds: KnowledgeId[]
  sourceIds: string[]
}

type ContentBatch = {
  nodes: KnowledgeNode[]
  lessons: Lesson[]
  sources: Record<string, { label: string; url?: string; nodeIds?: KnowledgeId[] }>
}

const batches = [foundationData, designData, historyTheoryData, challengeRewardsData,
  progressionEconomyData, feedbackSocialData, balanceMotivationData, cognitionEmotionData, behaviorSocialData,
  playerModelsRegulationData, narrativeAudiovisualData, spaceInteractionData, hapticsExperienceData,
  accessibilityDesignThinkingData, remainingContentData] as ContentBatch[]
const lessonEntries = batches.flatMap((batch) => batch.lessons)
export const knowledgeNodes = batches.flatMap((batch) => batch.nodes)
  .map((node) => ({ ...node, courseIds: [...new Set([...node.courseIds, ...lessonEntries
    .filter((lesson) => lesson.nodeIds.includes(node.id)).map((lesson) => lesson.id)])] }))
  .sort((a, b) => a.id.localeCompare(b.id))
export const lessons = lessonEntries
  .map((lesson) => ({ ...lesson, nodeIds: [...new Set([...lesson.nodeIds, ...knowledgeNodes
    .filter((node) => node.courseIds.includes(lesson.id)).map((node) => node.id)])] }))
  .sort((a, b) => a.id.localeCompare(b.id))
export const sources = Object.assign({}, ...batches.map((batch) => batch.sources)) as ContentBatch['sources']
export const knowledgeDomains = [...new Set(knowledgeNodes.map(({ domain }) => domain))]
export const modulesByDomain = new Map(knowledgeDomains.map((domain) => [domain,
  [...new Set(knowledgeNodes.filter((node) => node.domain === domain).map(({ module }) => module))],
]))
const nodesById = new Map<string, KnowledgeNode>(knowledgeNodes.map((node) => [node.id, node]))
const lessonsById = new Map<string, Lesson>(lessons.map((lesson) => [lesson.id, lesson]))

export const getKnowledge = (id: string) => nodesById.get(id)
export const getLesson = (id: string) => lessonsById.get(id)
export const knowledgeHref = (id: KnowledgeId) => `/library#${id}`
export const lessonHref = (id: LessonId) => `/learning#${id}`

function searchText(text: string) {
  return text.normalize('NFKC').toLowerCase()
    .replace(/[\p{P}\p{S}]+/gu, ' ')
    .replace(/(?<=\p{Script=Han})\s+(?=\p{Script=Han})/gu, '')
    .replace(/(\p{Script=Han})(?=[a-z0-9])|([a-z0-9])(?=\p{Script=Han})/gu, '$1$2 ')
    .replace(/\s+/g, ' ').trim()
}

function titleNames(text: string) {
  return [text, ...text.split(/[：:]/u, 1)[0].split(/[／/（(]/u),
    ...[...text.matchAll(/[（(]([^）)]+)[）)]/gu)].map(([, alias]) => alias)]
    .map((name) => searchText(name.replace(/[）)]$/, ''))).filter(Boolean)
}

const indexedNodes = knowledgeNodes.map((node) => ({
  node,
  names: [...new Set([...titleNames(node.title), ...titleNames(node.english)])],
  keywords: node.keywords.map(searchText).filter(Boolean),
  context: searchText(`${node.domain} ${node.module} ${node.summary}`),
}))

function includesTerm(value: string, term: string) {
  return /^[a-z]{1,3}$/.test(term) ? value.split(' ').includes(term) : value.includes(term)
}

export function searchKnowledge(query: string, module = '', domain = '') {
  const available = indexedNodes.filter(({ node }) => (!module || node.module === module) && (!domain || node.domain === domain))
  const typed = query.normalize('NFKC').trim().toLowerCase()
  const id = typed.match(/^#?kn[\s-]*(\d{1,3})$/)
  if (id) {
    const prefix = 'KN' + id[1]
    const matches = available.filter(({ node }) => node.id.startsWith(prefix)).map(({ node }) => node)
    return { matches, exact: matches.find((node) => node.id === prefix) }
  }
  const normalized = searchText(typed)
  if (!normalized) return { matches: available.map(({ node }) => node), exact: undefined }

  const terms = normalized.split(' ')
  const results = available.flatMap(({ node, names, keywords, context }) => {
    const exactRank = names.includes(normalized) ? 2 : keywords.includes(normalized) ? 1 : 0
    if (exactRank) return [{ node, exactRank, score: 0 }]
    let score = 0
    for (const term of terms) {
      if (names.some((name) => includesTerm(name, term))) score += 5
      else if (keywords.some((keyword) => includesTerm(keyword, term))) score += 3
      else if (includesTerm(context, term)) score += 1
      else return []
    }
    return [{ node, exactRank, score }]
  }).sort((a, b) => b.exactRank - a.exactRank || b.score - a.score)
  return {
    matches: results.map(({ node }) => node),
    exact: results[0]?.exactRank && results[1]?.exactRank !== results[0].exactRank ? results[0].node : undefined,
  }
}
