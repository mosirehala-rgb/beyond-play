import { paginate, ResultPager } from './ResultPager'
import { useViewState } from '../../viewHistory'
import { Icon } from '../../ui/Icon'
import { useRef } from 'react'
import { getKnowledge, getLesson, type LessonId } from '../../content/knowledge'
import { lessonChapters, useArchive, worksheetId } from '../../content/learningArchive'
import { JournalLink } from './ArchiveControls'
import { CourseExperiment, experimentForLesson, experimentIds, experimentTypes } from './Experiments'
import { FocusLink, LessonLink, useAnchor, useContentHeading } from './FocusLinks'
import { StudyScreenHeader } from './StudyScreenHeader'
import { FilterRow, FilterStack } from './FilterRow'
import { SearchForm } from './SearchForm'

const normalize = (value: string) => value.normalize('NFKC').toLowerCase()

const catalog = experimentIds.flatMap((id) => {
  const lesson = getLesson(id)
  const experiment = experimentForLesson(id)
  if (!lesson || !experiment) return []

  const chapter = lesson.number.split('.')[0]
  const chapterTitle = lessonChapters[Number(chapter)]
  const topics = lesson.nodeIds.flatMap((nodeId) => {
    const node = getKnowledge(nodeId)
    return node ? [nodeId, node.title, node.english, ...node.keywords] : []
  })
  const { title, type, description } = experiment
  const searchText = normalize([id, lesson.number, title, experimentTypes[type], description, lesson.title,
    chapterTitle, lesson.objective, ...topics].join(' '))
  return [{ id, lesson, title, type, description, chapter, chapterTitle, searchText }]
})

const pageSize = 4
const availableChapters = [...new Set(catalog.map(({ chapter }) => chapter))]

export function LabScreen({ visible }: { visible: boolean }) {
  const anchor = useAnchor()
  const selected = catalog.find(({ id }) => id === anchor)
  const heading = useContentHeading(visible, anchor)
  const search = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useViewState('LabScreen.setQuery', '')
  const [type, setType] = useViewState('LabScreen.setType', '')
  const [chapter, setChapter] = useViewState('LabScreen.setChapter', '')
  const [history, setHistory] = useViewState('LabScreen.setHistory', '')
  const [page, setPage] = useViewState('LabScreen.page', 1)
  const practices = useArchive().practice
  const records = new Map<LessonId, number>()
  for (const { lessonId, id, kind } of practices) {
    if (kind === 'quiz' || id === worksheetId(lessonId, 'response')) continue
    records.set(lessonId, (records.get(lessonId) ?? 0) + 1)
  }

  const header = <StudyScreenHeader route="lab" label="实验室页面" context={selected && experimentTypes[selected.type]}>
    {selected && <FocusLink route="lab" href="/lab"><Icon name="back" />返回实验目录</FocusLink>}
    <JournalLink section="practice">练习记录</JournalLink>
  </StudyScreenHeader>

  if (selected) {
    const count = records.get(selected.id) ?? 0
    return <div className="study-workspace lab-screen">{header}<div className="reading-view lab-reading lab-detail">
      <header>
        <h2 ref={heading} tabIndex={-1} className="study-page-title">{selected.title}</h2>
        {count > 0 && <p className="lab-result-summary">本练习已保存 {count} 条记录</p>}
      </header>
      <section className="reading-article" key={selected.id}>
        <CourseExperiment id={selected.id} />
        {selected.id !== 'C02-L01' && <p className="lab-lesson-link"><LessonLink id={selected.id} /></p>}
      </section>
    </div></div>
  }

  function filter(setValue: (next: string) => void) {
    return (next: string) => {
      setPage(1)
      setValue(next)
    }
  }
  const words = normalize(query).trim().split(/\s+/).filter(Boolean)
  const matches = catalog.filter((entry) => {
    if (type && entry.type !== type) return false
    if (chapter && entry.chapter !== chapter) return false
    if (history && records.has(entry.id) !== (history === 'saved')) return false
    return words.every((word) => entry.searchText.includes(word))
  })

  const { total, current, items: results } = paginate(matches, page, pageSize)
  const chapterTitle = chapter ? lessonChapters[Number(chapter)] : ''
  function turn(next: number) {
    setPage(next)
    heading.current?.closest('.focus-surface')?.scrollTo({ top: 0 })
  }

  return <div className="study-workspace lab-screen">{header}<div className="reading-view lab-reading">
    {anchor && <p className="lab-empty">未找到此编号对应的实验，请从目录选择。</p>}
    <div className="lab-catalog">
      <aside className="lab-filters study-filters" aria-label="实验筛选">
        <SearchForm id="lab-search" label="搜索实验" placeholder="实验名称、课程或关联知识" className="lab-search knowledge-search"
          inputRef={search} query={query} onQuery={filter(setQuery)}
          onSearch={() => heading.current?.closest('.lab-directory')?.querySelector<HTMLAnchorElement>('.lab-result-link')?.focus()} />

        <FilterRow label="类型" value={type} onChange={filter(setType)}
          options={Object.entries(experimentTypes).map(([value, label]) => ({ value, label }))} />
        <FilterRow label="课程章节" value={chapter} onChange={filter(setChapter)}
          options={availableChapters.map(value => {
            const label = lessonChapters[Number(value)]
            return { value, label, iconKey: label }
          })} />
        <FilterRow label="练习记录" value={history} onChange={filter(setHistory)}
          options={[{ value: 'saved', label: '有手账记录' }, { value: 'new', label: '无手账记录' }]} />
        {(query || type || chapter || history) && <button type="button" className="study-outline-button" onClick={() => {
          setPage(1)
          setQuery('')
          setType('')
          setChapter('')
          setHistory('')
          search.current?.focus()
        }}>清除筛选</button>}
      </aside>
      <div className="lab-directory">
        <header className="lab-heading">
          <h2 ref={heading} tabIndex={-1} className="study-page-title">实验目录</h2>
          <FilterStack values={[type, chapterTitle, history]} />
          <p className="lab-result-summary" role="status">{matches.length} 项实验与练习</p>
          <ResultPager label="实验目录分页" className="lab-pages" current={current} total={total} onPage={turn} />
        </header>
        {matches.length ? <ul key={current} className="lab-results" aria-label="实验与练习">
          {results.map(({ id, lesson, title, type, description, chapterTitle }) => <li key={id}>
            <FocusLink route="lab" href={`/lab#${id}`} anchor={id} className="lab-result-link">
              <span className="lab-result-number">{lesson.number}</span>
              <span className="lab-result-text">
                <strong>{title}</strong>
                <span className="lab-result-meta">
                  <span className="lab-result-type" data-type={type}>{experimentTypes[type]}</span>
                  <span>{title === lesson.title ? chapterTitle : lesson.title}</span>
                  {records.has(id) && <span className="lab-record-mark">有记录</span>}
                </span>
                <span className="lab-result-description">{description}</span>
              </span>
              <span className="lab-result-arrow" aria-hidden="true">›</span>
            </FocusLink>
          </li>)}
        </ul> : <p className="lab-empty search-empty" role="status"><Icon name="search" />没有找到匹配的实验。可换个关键词或清除筛选。</p>}
      </div>
    </div>
  </div></div>
}
