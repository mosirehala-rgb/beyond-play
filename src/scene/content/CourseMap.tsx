import type { RefObject } from 'react'
import { Emoji } from '../../Emoji'
import { lessons, lessonHref } from '../../content/knowledge'
import { lessonChapters } from '../../content/learningArchive'
import { FocusLink } from './FocusLinks'

const levels = lessons.map((lesson, index) => ({ lesson, index, chapter: lesson.number.split('.')[0] }))
const chapters = lessonChapters.map((label, index) => {
  const id = String(index)
  return { id, label, levels: levels.filter((level) => level.chapter === id) }
})
const chapterThemes = ['meadow', 'river', 'sand', 'orchard', 'violet', 'river', 'sand']

export function CourseMap({ frontier, heading, selectedChapter, onChapter }: {
  frontier: number; heading: RefObject<HTMLHeadingElement | null>; selectedChapter?: string; onChapter: (value: string) => void
}) {
  const nextLevel = levels[frontier]
  const chapterId = selectedChapter ?? nextLevel?.chapter ?? chapters.at(-1)?.id
  const chapter = chapters.find(({ id }) => id === chapterId) ?? chapters[0]
  const completed = (chapterLevels: typeof levels) => chapterLevels.filter(({ index }) => index < frontier).length

  return <div className="course-map reading-view">
    <header className="course-map-heading">
      <h2 ref={heading} tabIndex={-1}><Emoji>🧭</Emoji>关卡地图</h2>
      <div className="course-map-progress">
        <span>已通关 <strong>{frontier} / {levels.length}</strong></span>
        <progress aria-label="已通关进度" value={frontier} max={levels.length} />
      </div>
      {nextLevel && <FocusLink route="learning" href={lessonHref(nextLevel.lesson.id)} anchor={nextLevel.lesson.id} className="focus-action">
        {frontier ? '继续闯关' : '开始第一关'} <span aria-hidden="true">→</span>
      </FocusLink>}
    </header>
    <nav className="course-book-index" aria-labelledby="course-chapters-title">
      <h3 id="course-chapters-title">课程章节</h3>
      <ol className="course-chapters">
        {chapters.map((item) => <li key={item.id}>
          <button type="button" aria-pressed={chapter.id === item.id} onClick={() => onChapter(item.id)}>
            <span>{item.label}</span>
            <span className="course-chapter-count">{completed(item.levels)} / {item.levels.length}</span>
          </button>
        </li>)}
      </ol>
    </nav>

    <section className="course-chapter-map" data-theme={chapterThemes[Number(chapter.id)]} aria-labelledby="course-map-chapter">
      <header>
        <h3 id="course-map-chapter">{chapter.label}</h3>
        <p>{completed(chapter.levels)} / {chapter.levels.length} 关已完成</p>
      </header>
      <ol className="course-levels" data-short={chapter.levels.length <= 2} aria-label={`${chapter.label}的关卡`}>
        {chapter.levels.map(({ lesson, index }, stop) => {
          const state = index < frontier ? 'complete' : index === frontier ? 'open' : 'locked'
          const row = Math.floor(stop / 2)
          const side = row % 2 ? 1 - stop % 2 : stop % 2
          const previous = levels[index - 1]?.lesson
          const content = <>
            <span className="course-level-number" aria-hidden="true">{state === 'complete' ? '✓' : state === 'open' ? index + 1 : <i />}</span>
            <span className="course-level-label">
              <strong>{lesson.title}</strong>
              <span className="course-level-status">{state === 'complete' ? '已通关'
                : state === 'open' ? `第 ${index + 1} 关` : '未解锁'}</span>
            </span>
          </>
          return <li key={lesson.id} data-state={state} data-track={stop % 2 ? 'down' : side ? 'left' : 'right'}
            style={{ gridRow: row + 1, gridColumn: side + 1 }}>
            {state === 'locked' ? <button type="button" className="course-level" disabled
              aria-label={`第 ${index + 1} 关，${lesson.title}，请先完成${previous?.title}`}>{content}</button>
              : <FocusLink route="learning" href={lessonHref(lesson.id)} anchor={lesson.id} className="course-level">{content}</FocusLink>}
          </li>
        })}
      </ol>
    </section>
  </div>
}
