import { lessons } from './knowledge'
import type { Archive, PracticeRecord } from './learningArchive'

export const growthPoints = { lesson: 10, knowledge: 3, practice: 5 } as const
const levelThresholds = [0, 20, 55, 110, 190, 300, 450, 650, 900, 1200]
const chapterNumbers = [...new Set(lessons.map(({ number }) => number.split('.')[0]))]

function milestone(id: string, title: string, condition: string, seal: string, tone: string, count: number, target: number) {
  return { id, title, condition, seal, tone, count: Math.min(count, target), target, earned: count >= target }
}

function isExperimentResult(record: PracticeRecord) {
  if (record.kind !== 'experiment') return false
  // Guessing experiments save intermediate rounds so a partial run is still available in the journal.
  const rounds = record.fields.完成回合?.match(/^(\d+)\s*\/\s*(\d+)$/)
  return !rounds || Number(rounds[1]) >= Number(rounds[2])
}

export function learningGrowth(archive: Archive) {
  const completed = lessons.filter(({ id }) => archive.progress[id]?.completedAt)
  const completedChapters = chapterNumbers.filter((number) => lessons
    .filter((lesson) => lesson.number.startsWith(number + '.'))
    .every(({ id }) => archive.progress[id]?.completedAt)).length
  const worksheets = new Set(archive.practice.filter(({ kind }) => kind === 'worksheet').map(({ lessonId }) => lessonId)).size
  const experiments = new Set(archive.practice.filter(isExperimentResult).map(({ lessonId }) => lessonId)).size
  const knowledge = archive.firstLearned.length
  const points = completed.length * growthPoints.lesson + knowledge * growthPoints.knowledge
    + (worksheets + experiments) * growthPoints.practice
  const nextLevelIndex = levelThresholds.findIndex((threshold) => points < threshold)
  const level = nextLevelIndex === -1 ? levelThresholds.length : nextLevelIndex
  const achievements = [
    milestone('first-lesson', '第一步', '完成第 1 节课程', '启', 'sage', completed.length, 1),
    milestone('first-chapter', '一章读完', '完成第 1 个课程章节', '章', 'gold', completedChapters, 1),
    milestone('knowledge-five', '知识采集', '首次标记 5 个不同知识点为已学', '知', 'blue', knowledge, 5),
    milestone('first-worksheet', '动笔设计', '保存第 1 份应用练习', '笔', 'rose', worksheets, 1),
    milestone('first-experiment', '动手验证', '保存第 1 次实验结果', '试', 'blue', experiments, 1),
    milestone('five-lessons', '渐入佳境', '完成 5 节课程', '进', 'sage', completed.length, 5),
    milestone('three-practices', '反复推敲', '保存 3 项不同的应用练习或实验', '练', 'rose', worksheets + experiments, 3),
    milestone('all-lessons', '走完整程', '完成全部课程', '成', 'gold', completed.length, lessons.length),
  ]
  return {
    points, level, levelStart: levelThresholds[level - 1], nextLevel: levelThresholds[level],
    completedLessons: completed.length, achievements,
  }
}

export type LearningGrowth = ReturnType<typeof learningGrowth>
export type GrowthReward = {
  activity: string
  points: number
  totalPoints: number
  level?: number
  badges: string[]
}

export function growthReward(before: Archive, after: Archive, activity: string): GrowthReward | undefined {
  const old = learningGrowth(before)
  const next = learningGrowth(after)
  if (next.points <= old.points) return
  return {
    activity, points: next.points - old.points, totalPoints: next.points, level: next.level > old.level ? next.level : undefined,
    badges: next.achievements.filter((badge, index) => badge.earned && !old.achievements[index].earned).map(({ title }) => title),
  }
}
