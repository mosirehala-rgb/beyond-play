import type { RefObject } from 'react'
import { lessons, lessonHref } from '../../content/knowledge'
import { lessonChapters } from '../../content/learningArchive'
import { FilterRow } from './FilterRow'
import { FocusLink } from './FocusLinks'

const chapters = lessonChapters.map((label, index) => ({ value: String(index), label }))
const levels = lessons.map((lesson, index) => ({ lesson, index, chapter: lesson.number.split('.')[0] }))

export function CourseMap({ frontier, heading, selectedChapter, onChapter }: {
  frontier: number; heading: RefObject<HTMLHeadingElement | null>; selectedChapter?: string; onChapter: (value: string) => void
}) {
  const nextLevel = levels[frontier]
  const chapter = selectedChapter ?? nextLevel?.chapter ?? levels.at(-1)?.chapter
  const chapterLevels = levels.filter((level) => level.chapter === chapter)

  return <div className="course-map reading-view">
    <header className="course-map-hero">
      <div>
        <h2 ref={heading} tabIndex={-1}>学习关卡</h2>
        <p>{nextLevel ? '按顺序闯关，答对本关测验即可解锁下一关。' : '所有关卡均已完成，选一关回顾吧。'}</p>
      </div>
      <div className="course-map-progress">
        <span>已通关 <strong>{frontier} / {levels.length}</strong></span>
        <progress aria-label="已通关进度" value={frontier} max={levels.length} />
        {nextLevel && <FocusLink route="learning" href={lessonHref(nextLevel.lesson.id)} anchor={nextLevel.lesson.id} className="focus-action">
          {frontier ? '继续闯关' : '开始第一关'} <span aria-hidden="true">→</span>
        </FocusLink>}
      </div>
    </header>
    <FilterRow label="章节" value={chapter ?? ''} options={chapters} all={false} onChange={onChapter} />
    <section className="course-chapter-map" aria-labelledby="course-map-chapter">
      <header>
        <h3 id="course-map-chapter">{lessonChapters[Number(chapter)]}</h3>
        <p>{chapterLevels.filter(({ index }) => index < frontier).length} / {chapterLevels.length} 关已完成</p>
      </header>
      <ol className="course-levels" aria-label="本章关卡">
        {chapterLevels.map(({ lesson, index }) => {
          const state = index < frontier ? 'complete' : index === frontier ? 'open' : 'locked'
          const previous = levels[index - 1]?.lesson
          const content = <>
            <span className="course-level-number" aria-label={`第 ${index + 1} 关`}>{index + 1}</span>
            <span className="course-level-label">
              <strong>{lesson.title}</strong>
              <span className="course-level-status">{state === 'complete' ? '已通关 · 可回顾'
                : state === 'open' ? `可开始 · 约 ${lesson.minutes} 分钟` : `先完成「${previous?.title}」`}</span>
            </span>
            <span className="course-level-mark" aria-hidden="true">{state === 'complete' ? '✓' : state === 'open' ? '→' : ''}</span>
          </>
          return <li key={lesson.id} data-state={state}>
            {state === 'locked' ? <button type="button" className="course-level" disabled>{content}</button>
              : <FocusLink route="learning" href={lessonHref(lesson.id)} anchor={lesson.id} className="course-level">{content}</FocusLink>}
          </li>
        })}
      </ol>
    </section>
  </div>
}
