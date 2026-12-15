import { useState } from 'react'
import { getKnowledge, getLesson, knowledgeNodes, lessons, lessonHref, sources, type LessonId } from '../../content/knowledge'
import { lessonChapters, lessonStatus, useArchive, type Archive, type PracticeKind } from '../../content/learningArchive'
import { FavoriteButton, graphHref, StatusBadge } from './ArchiveControls'
import { RichText } from './ContentBlocks'
import { FocusLink, KnowledgeLink, LessonLink, useAnchor, useContentHeading } from './FocusLinks'
import { FilterRow } from './FilterRow'

const sections = { progress: '学习进度', favorites: '收藏', practice: '练习记录' } as const
type Section = keyof typeof sections
const practiceLabels = { quiz: '客观题', worksheet: '应用练习', experiment: '实验' } as const
const favoriteLabels = { knowledge: '知识', lessons: '课程', sources: '参考来源' } as const
const dateFormat = new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })

function RecordDate({ at }: { at: number | null }) {
  if (at === null) return <span>早期记录</span>
  const date = new Date(at)
  return <time dateTime={date.toISOString()}>{dateFormat.format(date)}</time>
}

function ProgressPage({ archive }: { archive: Archive }) {
  const last = archive.lastLesson && getLesson(archive.lastLesson)
  const after = last ? lessons.indexOf(last) + 1 : 0
  const next = lessons.slice(after).find(({ id }) => !archive.progress[id]?.completedAt)
    ?? lessons.slice(0, after).find(({ id }) => !archive.progress[id]?.completedAt)
  const recent = knowledgeNodes.flatMap(({ id }) => {
    const at = archive.discovered[id]
    return at === undefined ? [] : [{ id, at }]
  }).sort((a, b) => b.at - a.at).slice(0, 5)
  return <>
    <section className="journal-resume">
      <h3>{last ? '继续学习' : '从这里开始'}</h3>
      {last ? <FocusLink route="learning" anchor={last.id} href={lessonHref(last.id)} className="journal-resume-link">
        {last.number} {last.title} <span aria-hidden="true">→</span>
      </FocusLink> : <p><LessonLink id="C00-L01" /></p>}
      {last && next && next.id !== last.id && <p>接下来可以学 · <LessonLink id={next.id} /></p>}
    </section>
    <div className="journal-chapters">
      {lessonChapters.map((label, index) => {
        const chapter = lessons.filter(({ number }) => number.startsWith(index + '.'))
        const done = chapter.filter(({ id }) => archive.progress[id]?.completedAt).length
        const current = last && chapter.some(({ id }) => id === last.id)
        return <details key={label} open={Boolean(current)}>
          <summary><span>{label}</span><span className="journal-tally">{done} / {chapter.length}</span></summary>
          <progress aria-label={`${label}完成进度`} value={done} max={chapter.length} />
          <ul>{chapter.map(({ id }) => <li key={id}><LessonLink id={id} /> <StatusBadge label={lessonStatus(archive, id)} /></li>)}</ul>
        </details>
      })}
    </div>
    <section className="journal-subsection">
      <h3>知识卡片 <span className="journal-tally">{archive.learned.length}</span></h3>
      {archive.learned.length === 0 && <p>在资源库或图谱标记「已学」，这里会收录对应的知识卡片。</p>}
      {[...archive.learned].reverse().map((id) => {
        const node = getKnowledge(id)
        return node && <details key={id} className="journal-entry">
          <summary><span>{node.title}</span></summary>
          <p><RichText value={node.summary} /></p>
          <p className="journal-entry-links"><KnowledgeLink id={id} />
            <FocusLink route="graph" href={graphHref(id)} anchor={id}>在图谱中查看</FocusLink></p>
        </details>
      })}
    </section>
    {recent.length > 0 && <section className="journal-subsection">
      <h3>最近阅读</h3>
      <ul className="journal-list">{recent.map(({ id, at }) => <li key={id}><KnowledgeLink id={id} /> <RecordDate at={at} /></li>)}</ul>
    </section>}
  </>
}

function FavoritesPage({ archive }: { archive: Archive }) {
  const [kind, choose] = useState<keyof typeof favoriteLabels>('knowledge')
  const counts = { knowledge: archive.bookmarks.length, lessons: archive.lessonFavorites.length, sources: archive.sourceFavorites.length }
  return <>
    <div className="reading-options journal-filters" aria-label="收藏分类">
      {(Object.keys(favoriteLabels) as (keyof typeof favoriteLabels)[]).map((key) => <button type="button" key={key}
        aria-pressed={kind === key} onClick={() => choose(key)}>{favoriteLabels[key]} {counts[key]}</button>)}
    </div>
    {counts[kind] === 0 && <p className="journal-empty">{{
      knowledge: '从资源库或知识图谱收藏的知识会出现在这里。',
      lessons: '点亮课程标题旁的爱心，就能在这里找到它。',
      sources: '在课程或知识正文的「参考来源」里，可以收藏论文、书籍和链接。',
    }[kind]}</p>}
    {kind === 'knowledge' && [...archive.bookmarks].reverse().map((id) => {
      const node = getKnowledge(id)
      return node && <article className="journal-entry" key={id}>
        <p className="focus-eyebrow">{node.module}</p>
        <div className="favorite-title-row">
          <h3><KnowledgeLink id={id} /></h3>
          <FavoriteButton kind="knowledge" id={id} />
        </div>
        <p><RichText value={node.summary} /></p>
        <div className="journal-entry-links"><FocusLink route="graph" href={graphHref(id)} anchor={id}>在图谱中查看</FocusLink></div>
      </article>
    })}
    {kind === 'lessons' && [...archive.lessonFavorites].reverse().map((id) => <article className="journal-entry" key={id}>
      <div className="favorite-title-row">
        <h3><LessonLink id={id} /></h3>
        <FavoriteButton kind="lesson" id={id} />
      </div>
      <div className="journal-entry-links"><StatusBadge label={lessonStatus(archive, id)} /></div>
    </article>)}
    {kind === 'sources' && [...archive.sourceFavorites].reverse().map((id) => {
      const source = sources[id]
      const node = knowledgeNodes.find(({ sourceIds }) => sourceIds.includes(id))
      const lesson = lessons.find(({ sourceIds }) => sourceIds.includes(id))
      return <article className="journal-entry" key={id}>
        <div className="favorite-title-row">
          <h3>{source.label}</h3>
          <FavoriteButton kind="source" id={id} />
        </div>
        <div className="journal-entry-links">
          {source.url && <a href={source.url} target="_blank" rel="noreferrer">打开原始链接（需联网）</a>}
          {node && <KnowledgeLink id={node.id} />}
          {lesson && <LessonLink id={lesson.id} />}
        </div>
      </article>
    })}
  </>
}

function PracticePage({ archive }: { archive: Archive }) {
  const [kind, choose] = useState<PracticeKind | ''>('')
  const [lesson, chooseLesson] = useState<LessonId | ''>('')
  const [limit, setLimit] = useState(12)
  const recordedLessons = lessons.filter(({ id }) => archive.practice.some((record) => record.lessonId === id))
  const results = archive.practice.filter((record) => (!kind || record.kind === kind) && (!lesson || record.lessonId === lesson))
    .sort((a, b) => (b.at ?? 0) - (a.at ?? 0))
  return <>
    <div className="journal-filters">
      <FilterRow label="练习类型" value={kind} options={Object.entries(practiceLabels).map(([value, label]) => ({ value, label }))}
        onChange={(value) => { choose(value as PracticeKind | ''); setLimit(12) }} />
      {recordedLessons.length > 0 && <FilterRow label="课程" value={lesson} scroll={recordedLessons.length > 6}
        options={recordedLessons.map(({ id, number, title }) => ({ value: id, label: `${number} ${title}` }))}
        onChange={(value) => { chooseLesson(getLesson(value)?.id ?? ''); setLimit(12) }} />}
    </div>
    {results.length === 0 && <p className="journal-empty">{archive.practice.length
      ? '当前筛选条件下没有练习记录。' : '课程答题会自动记录。保存应用练习或实验结果后，也可以在这里回看。'}</p>}
    {results.slice(0, limit).map((record) => <details key={record.id} className="journal-entry journal-attempt">
      <summary><span>{record.title}</span><span className="journal-tally">{practiceLabels[record.kind]}</span></summary>
      <div className="journal-attempt-meta">
        <RecordDate at={record.at} /> · {record.from === 'lab' ? '实验台' : '系统学习中心'}
        {record.kind === 'quiz' && <> · {record.correct ? '最近一次答对' : '最近一次答错'} · {record.attempts ?? 1} 次作答</>}
      </div>
      <dl>{Object.entries(record.fields).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      {record.history && record.history.length > 1 && <details className="journal-attempt-history"><summary>查看每次作答</summary>
        <ol>{record.history.map(({ at, answer, correct }, index) => <li key={index}>
          {answer} · {correct ? '答对' : '答错'} · <RecordDate at={at} />
        </li>)}</ol>
      </details>}
      <div className="journal-entry-links">
        <LessonLink id={record.lessonId} />
        {record.from === 'lab' && <FocusLink route="lab" href={`/lab#${record.lessonId}`} anchor={record.lessonId}>返回实验台</FocusLink>}
      </div>
    </details>)}
    {results.length > limit && <div className="reading-options"><button type="button" onClick={() => setLimit(limit + 12)}>查看更多记录</button></div>}
  </>
}

export function JournalScreen({ visible }: { visible: boolean }) {
  const archive = useArchive()
  const anchor = useAnchor()
  const active = Object.hasOwn(sections, anchor) ? anchor as Section : 'progress'
  const heading = useContentHeading(visible, active)
  const done = lessons.filter(({ id }) => archive.progress[id]?.completedAt).length
  const favorites = archive.bookmarks.length + archive.lessonFavorites.length + archive.sourceFavorites.length
  return <div className="reading-view journal-reading">
    <aside className="journal-index">
      <p className="journal-label">个人知识档案</p>
      <nav aria-label="手账栏目">
        {(Object.keys(sections) as Section[]).map((section) => <FocusLink key={section} route="journal"
          anchor={section} href={`/journal#${section}`} current={section === active}>{sections[section]}</FocusLink>)}
      </nav>
      <dl className="journal-overview">
        <div><dt>完成课程</dt><dd>{done}<span> / {lessons.length}</span></dd></div>
        <div><dt>已学知识</dt><dd>{archive.learned.length}<span> / {knowledgeNodes.length}</span></dd></div>
        <div><dt>收藏</dt><dd>{favorites}</dd></div>
        <div><dt>练习记录</dt><dd>{archive.practice.length}</dd></div>
      </dl>
    </aside>
    <main className="journal-page" key={active}>
      <h2 ref={heading} tabIndex={-1}>{sections[active]}</h2>
      {active === 'progress' && <ProgressPage archive={archive} />}
      {active === 'favorites' && <FavoritesPage archive={archive} />}
      {active === 'practice' && <PracticePage archive={archive} />}
    </main>
  </div>
}
