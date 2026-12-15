import { useSyncExternalStore } from 'react'
import { getKnowledge, getLesson, lessons, sources, type KnowledgeId, type LessonId } from './knowledge'
import { growthReward, type GrowthReward } from './learningGrowth'

const archiveKey = 'knowledge-room:knowledge-archive'
const changeEvent = 'knowledge-room:archive-change'
const growthEvent = 'knowledge-room:growth-reward'
const initialSnapshot = '{}'

export const lessonChapters = ['学习导入', '游戏基础', '游戏机制与玩法', '玩家心理',
  '游戏体验设计', '游戏设计实践', '游戏化与严肃游戏'] as const

export type LessonProgress = { visitedAt?: number; completedAt?: number; scroll?: number }
export type PracticeKind = 'quiz' | 'worksheet' | 'experiment'
type QuizAttempt = { at: number; answer: string; correct: boolean }
export type PracticeRecord = {
  id: string
  lessonId: LessonId
  kind: PracticeKind
  title: string
  fields: Record<string, string>
  at: number | null
  from: 'learning' | 'lab'
  answer?: number
  correct?: boolean
  attempts?: number
  history?: QuizAttempt[]
}

export type Archive = {
  version: 1
  bookmarks: KnowledgeId[]
  learned: KnowledgeId[]
  firstLearned: KnowledgeId[]
  discovered: Partial<Record<KnowledgeId, number>>
  lessonFavorites: LessonId[]
  sourceFavorites: string[]
  lastLesson?: LessonId
  progress: Partial<Record<LessonId, LessonProgress>>
  practice: PracticeRecord[]
}

function storageValue(key: string) {
  try { return localStorage.getItem(key) } catch { return null }
}

function snapshot() {
  return storageValue(archiveKey) ?? initialSnapshot
}

function parse(value: string | null): unknown {
  try { return JSON.parse(value ?? 'null') } catch { return null }
}

function object(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
}

function textFields(value: unknown): Record<string, string> {
  return Object.fromEntries(Object.entries(object(value)).filter((pair): pair is [string, string] =>
    typeof pair[1] === 'string' && Boolean(pair[1].trim())))
}

function nonnegative(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : undefined
}

function timestamp(value: unknown) {
  const number = nonnegative(value)
  return number !== undefined && number <= 8_640_000_000_000_000 ? number : undefined
}

function quizHistory(history: unknown): QuizAttempt[] {
  if (!Array.isArray(history)) return []
  return history.flatMap((item) => {
    const entry = object(item)
    const at = timestamp(entry.at)
    return at !== undefined && typeof entry.answer === 'string' && typeof entry.correct === 'boolean'
      ? [{ at, answer: entry.answer, correct: entry.correct }] : []
  })
}

function ids<T extends string>(value: unknown, valid: (id: string) => unknown): T[] {
  return Array.isArray(value) ? [...new Set(value.filter((id): id is T => typeof id === 'string' && Boolean(valid(id))))] : []
}

export const problemFields = [
  ['users', '目标用户', '谁遇到了这个困难？'],
  ['context', '使用情境', '困难发生在什么任务或环境里？'],
  ['evidence', '观察证据', '记录可观察的操作、结果或原话。'],
  ['problem', '设计问题', '他们在哪一步遇到了什么障碍？'],
  ['goal', '可验证目标', '用什么行为或结果判断目标已达到？'],
  ['constraints', '设计约束', '考虑可用时间、设备或操作方式。'],
] as const

export function worksheetId(lessonId: LessonId, variant = '') {
  return `worksheet:${lessonId}${variant ? ':' + variant : ''}`
}

function legacyWorksheets(): PracticeRecord[] {
  return lessons.flatMap(({ id, title }) => {
    const old = id === 'C05-L01' ? textFields(parse(storageValue('knowledge-room:design-project:problem'))) : null
    const fields = old ? Object.fromEntries(problemFields.filter(([name]) => old[name]).map(([name, label]) => [label, old[name]]))
      : textFields(parse(storageValue(`knowledge-room:worksheet:${id}`)))
    return Object.keys(fields).length ? [{ id: worksheetId(id), lessonId: id, kind: 'worksheet',
      title: id === 'C05-L01' ? '设计问题画布' : title + ' · 应用练习', fields, at: null, from: 'learning' }] : []
  })
}

function isPractice(value: unknown): value is PracticeRecord {
  const record = object(value)
  return typeof record.id === 'string' && typeof record.lessonId === 'string' && Boolean(getLesson(record.lessonId))
    && typeof record.title === 'string' && (record.at === null || timestamp(record.at) !== undefined)
    && (record.from === 'learning' || record.from === 'lab')
    && (record.kind === 'quiz' || record.kind === 'worksheet' || record.kind === 'experiment')
    && Object.keys(textFields(record.fields)).length > 0
}

let cachedRaw: string | undefined
let cachedArchive: Archive

function readArchive(raw: string): Archive {
  if (raw === cachedRaw) return cachedArchive
  const data = object(parse(raw))
  const progress: Archive['progress'] = {}
  for (const [id, value] of Object.entries(object(data.progress))) {
    const lesson = getLesson(id)
    if (!lesson) continue
    const entry = object(value)
    progress[lesson.id] = { visitedAt: timestamp(entry.visitedAt), completedAt: timestamp(entry.completedAt), scroll: nonnegative(entry.scroll) }
  }
  const discovered: Archive['discovered'] = {}
  for (const [id, value] of Object.entries(object(data.discovered))) {
    const node = getKnowledge(id)
    const time = timestamp(value)
    if (node && time !== undefined) discovered[node.id] = time
  }
  cachedRaw = raw
  const learned = ids<KnowledgeId>(data.learned, getKnowledge)
  cachedArchive = {
    version: 1,
    bookmarks: ids(data.bookmarks, getKnowledge),
    learned,
    firstLearned: [...new Set([...ids<KnowledgeId>(data.firstLearned, getKnowledge), ...learned])],
    discovered,
    lessonFavorites: ids(data.lessonFavorites, getLesson),
    sourceFavorites: ids(data.sourceFavorites, (id) => Object.hasOwn(sources, id)),
    lastLesson: typeof data.lastLesson === 'string' ? getLesson(data.lastLesson)?.id : undefined,
    progress,
    practice: Array.isArray(data.practice) ? data.practice.filter(isPractice).map((record) => ({
      ...record, fields: textFields(record.fields),
      answer: nonnegative(record.answer), attempts: nonnegative(record.attempts),
      correct: typeof record.correct === 'boolean' ? record.correct : undefined,
      history: record.kind === 'quiz' ? quizHistory(record.history) : undefined,
    })) : legacyWorksheets(),
  }
  return cachedArchive
}

function subscribe(notify: () => void) {
  const onStorage = (event: StorageEvent) => { if (!event.key || event.key === archiveKey) notify() }
  window.addEventListener(changeEvent, notify)
  window.addEventListener('storage', onStorage)
  return () => {
    window.removeEventListener(changeEvent, notify)
    window.removeEventListener('storage', onStorage)
  }
}

export function useArchive() {
  return readArchive(useSyncExternalStore(subscribe, snapshot, () => initialSnapshot))
}

export function subscribeGrowthReward(notify: (reward: GrowthReward) => void) {
  const listener = (event: Event) => notify((event as CustomEvent<GrowthReward>).detail)
  window.addEventListener(growthEvent, listener)
  return () => window.removeEventListener(growthEvent, listener)
}

function updateArchive(change: (archive: Archive) => Archive, growthActivity?: string) {
  try {
    const raw = snapshot()
    const latest = readArchive(raw)
    const next = change(latest)
    if (next === latest) return true
    localStorage.setItem(archiveKey, JSON.stringify(next))
    window.dispatchEvent(new Event(changeEvent))
    const reward = growthActivity && growthReward(latest, next, growthActivity)
    if (reward) window.dispatchEvent(new CustomEvent<GrowthReward>(growthEvent, { detail: reward }))
    return true
  } catch {
    return false
  }
}

type FavoriteKind = 'bookmarks' | 'learned' | 'lessonFavorites' | 'sourceFavorites'

export function toggleArchiveItem<T extends FavoriteKind>(kind: T, id: Archive[T][number]) {
  return updateArchive((archive) => {
    const list: readonly string[] = archive[kind]
    const next = { ...archive, [kind]: list.includes(id) ? list.filter((item) => item !== id) : [...list, id] }
    return kind === 'learned' ? { ...next, firstLearned: [...new Set([...archive.firstLearned, ...next.learned])] } : next
  }, kind === 'learned' ? '标记已学' : undefined)
}

export function discoverKnowledge(id: KnowledgeId) {
  updateArchive((archive) => ({
    ...archive, discovered: { ...archive.discovered, [id]: Date.now() },
  }))
}

export function visitLesson(id: LessonId) {
  updateArchive((archive) => ({
    ...archive, lastLesson: id,
    progress: { ...archive.progress, [id]: { ...archive.progress[id], visitedAt: Date.now() } },
  }))
}

export function saveLessonScroll(id: LessonId, scroll: number) {
  updateArchive((archive) => (archive.progress[id]?.scroll ?? 0) === scroll ? archive : ({
    ...archive, progress: { ...archive.progress, [id]: { ...archive.progress[id], scroll } },
  }))
}

export function getLessonScroll(id: LessonId) {
  return readArchive(snapshot()).progress[id]?.scroll ?? 0
}

export function courseFrontier(archive: Archive) {
  const index = lessons.findIndex(({ id }) => !archive.progress[id]?.completedAt)
  return index === -1 ? lessons.length : index
}

export function correctCourseAnswers(archive: Archive, id: LessonId) {
  return getLesson(id)?.quiz.filter((question, index) => archive.practice.some((record) =>
    record.id === `quiz:${id}:core:${index}` && record.answer === question.answer && record.correct,
  )).length ?? 0
}

export function completeCourseLevel(id: LessonId): 'completed' | 'locked' | 'quiz' | 'storage' {
  let result: 'completed' | 'locked' | 'quiz' = 'locked'
  const saved = updateArchive((archive) => {
    const frontier = courseFrontier(archive)
    const next = lessons[frontier]
    if (next?.id !== id) {
      if (lessons.slice(0, frontier).some((lesson) => lesson.id === id)) result = 'completed'
      return archive
    }
    if (correctCourseAnswers(archive, id) < next.quiz.length) {
      result = 'quiz'
      return archive
    }
    result = 'completed'
    return { ...archive, progress: { ...archive.progress, [id]: { ...archive.progress[id], completedAt: Date.now() } } }
  }, '课程通关')
  return saved ? result : 'storage'
}

export function lessonStatus(archive: Archive, id: LessonId) {
  const progress = archive.progress[id]
  return progress?.completedAt ? '已完成' : progress?.visitedAt ? '学习中' : '未开始'
}

export function knowledgeStatus(archive: Archive, id: KnowledgeId) {
  return archive.learned.includes(id) ? '已学' : archive.discovered[id] ? '已发现' : '未探索'
}

export function getPractice(id: string) {
  return readArchive(snapshot()).practice.find((record) => record.id === id)
}

export function savePractice(record: Omit<PracticeRecord, 'at'>) {
  return updateArchive((archive) => {
    const existing = archive.practice.find((item) => item.id === record.id)
    const at = Date.now()
    const next: PracticeRecord = { ...record, at }
    if (record.kind === 'quiz' && record.correct !== undefined && record.fields.我的答案) {
      next.attempts = (existing?.attempts ?? 0) + 1
      next.history = [...(existing?.history ?? []), { at, answer: record.fields.我的答案, correct: record.correct }]
    }
    return { ...archive, practice: [next, ...archive.practice.filter((item) => item.id !== record.id)] }
  }, record.kind === 'worksheet' ? '应用练习已保存' : record.kind === 'experiment' ? '实验结果已保存' : undefined)
}

export function experimentId(lessonId: LessonId) {
  const runId = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
  return `experiment:${lessonId}:${runId}`
}

export function saveExperiment(lessonId: LessonId, title: string, fields: Record<string, string>, from: PracticeRecord['from']) {
  return savePractice({ id: experimentId(lessonId), lessonId, kind: 'experiment', title, fields, from })
}
