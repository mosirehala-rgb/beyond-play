import type { RefObject } from 'react'
import { lessons, lessonHref } from '../../content/knowledge'
import { lessonChapters } from '../../content/learningArchive'
import { Icon } from '../../ui/Icon'
import { FilterRow } from './FilterRow'
import { FocusLink } from './FocusLinks'
import { lessonVisuals } from './lessonVisuals/LessonGuide'

const levels = lessons.map((lesson, index) => ({ lesson, index, chapter: lesson.number.split('.')[0] }))
const chapters = lessonChapters.map((label, index) => {
  const value = String(index)
  return { value, label, count: levels.filter((level) => level.chapter === value).length }
})

export function CourseMap({ frontier, heading, selectedChapter, onChapter }: {
  frontier: number; heading: RefObject<HTMLHeadingElement | null>; selectedChapter?: string; onChapter: (value: string) => void
}) {
  const nextLevel = levels[frontier]
  const chapter = selectedChapter ?? nextLevel?.chapter ?? levels.at(-1)?.chapter
  const chapterLevels = levels.filter((level) => level.chapter === chapter)

  return <div className="course-map" data-has-next={Boolean(nextLevel)}>
    <header className="course-map-hero">
      <h2 className="study-page-title" ref={heading} tabIndex={-1}>学习关卡</h2>
      <p>{nextLevel ? '按顺序闯关，答对本关测验即可解锁下一关。' : '所有关卡均已完成，选一关回顾吧。'}</p>
    </header>
    <aside className="course-map-sidebar" aria-label="章节与学习进度">
      <FilterRow label="章节" value={chapter ?? ''} options={chapters} all={false} onChange={onChapter} />
      <div className="course-map-progress">
        <dl>
          <div><dt>已通关</dt><dd>{frontier}</dd></div>
          <div><dt>总关卡</dt><dd>{levels.length}</dd></div>
        </dl>
        <progress aria-label="已通关进度" value={frontier} max={levels.length} />
      </div>
    </aside>
    {nextLevel && <section className="course-map-next" aria-labelledby="course-map-next-title">
      <div>
        <p>下一关</p>
        <h3 id="course-map-next-title">{nextLevel.lesson.title}</h3>
      </div>
      <FocusLink route="learning" href={lessonHref(nextLevel.lesson.id)} anchor={nextLevel.lesson.id} className="focus-action">
        {frontier ? '继续闯关' : '开始第一关'} <Icon name="arrow" />
      </FocusLink>
    </section>}
    <section className="course-chapter-map" aria-labelledby="course-map-chapter">
      <header>
        <h3 id="course-map-chapter">{lessonChapters[Number(chapter)]}</h3>
        <p>{chapterLevels.filter(({ index }) => index < frontier).length} / {chapterLevels.length} 关已完成</p>
      </header>
      <ol key={chapter} className="course-levels" aria-label="本章关卡">
        {chapterLevels.map(({ lesson, index }) => {
          const state = index < frontier ? 'complete' : index === frontier ? 'open' : 'locked'
          const previous = levels[index - 1]?.lesson
          const visual = lessonVisuals.get(lesson.id)
          const content = <>
            <span className="course-level-tile">
              <span className="course-level-number" aria-label={`第 ${index + 1} 关`}>{String(index + 1).padStart(2, '0')}</span>
              {visual && <svg className="course-level-illustration" viewBox="0 0 360 180" fill="none"
                stroke="#343b3e" strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
                <visual.Scene index={visual.intro ? -1 : 0} />
              </svg>}
              <span className="course-level-mark" aria-hidden="true"><Icon name={state === 'complete' ? 'check' : state === 'open' ? 'arrow' : 'lock'} /></span>
            </span>
            <span className="course-level-label">
              <strong>{lesson.title}</strong>
              <span className="course-level-status">{state === 'complete' ? '已通关 · 可回顾'
                : state === 'open' ? `可开始 · 约 ${lesson.minutes} 分钟` : `先完成「${previous?.title}」`}</span>
            </span>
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
