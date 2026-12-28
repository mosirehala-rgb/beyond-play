import { paginate, ResultPager } from './ResultPager'
import { useViewState } from '../../viewHistory'
import { useState } from 'react'
import { flushSync } from 'react-dom'
import { useDisclosure } from '../../ui/disclosure'
import { useInteractionSound } from '../../ui/useInteractionSound'
import { useJournalToggle } from './useJournalToggle'
import { BlockProgress } from '../../ui/BlockRange'
import { Icon } from '../../ui/Icon'
import { getKnowledge, getLesson, knowledgeNodes, lessons, lessonHref, sources, type LessonId } from '../../content/knowledge'
import { lessonChapters, lessonStatus, useArchive, type Archive, type PracticeKind } from '../../content/learningArchive'
import { learningGrowth } from '../../content/learningGrowth'
import { FavoriteButton, FavoriteIcon, graphHref, StatusBadge } from './ArchiveControls'
import { ReadingText } from './ContentBlocks'
import { FocusLink, KnowledgeLink, LessonLink, useAnchor, useContentHeading } from './FocusLinks'
import { FilterRow } from './FilterRow'
import { RelatedCards } from './RelatedCards'
import { AchievementsPage, GrowthSummary } from './LearningGrowth'

const sections = { progress: '学习进度', achievements: '成就', favorites: '收藏', practice: '练习记录' } as const
type Section = keyof typeof sections
const practiceLabels = { quiz: '客观题', worksheet: '应用练习', experiment: '实验' } as const
const favoriteLabels = { knowledge: '知识', lessons: '课程', sources: '参考来源' } as const
const dateFormat = new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })

function RecordDate({ at }: { at: number | null }) {
  if (at === null) return <span>早期记录</span>
  const date = new Date(at)
  return <time dateTime={date.toISOString()}>{dateFormat.format(date)}</time>
}

function ResumeNote({ archive }: { archive: Archive }) {
  const last = archive.lastLesson && getLesson(archive.lastLesson)
  const current = last || lessons[0]
  return <section className="journal-resume">
    <h3>{last ? '继续学习' : '从这里开始'}</h3>
    <FocusLink route="learning" anchor={current.id} href={lessonHref(current.id)} className="journal-resume-link">
      {current.number} {current.title} <span aria-hidden="true">→</span>
    </FocusLink>
  </section>
}

function KnowledgeCard({ node, disclose }: {
  node: NonNullable<ReturnType<typeof getKnowledge>>
  disclose: ReturnType<typeof useDisclosure>
}) {
  const [open, setOpen] = useState(false)
  const short = node.summary.length <= 140
  const links = <p className="journal-entry-links">
    <KnowledgeLink id={node.id} />
    <FocusLink route="graph" href={graphHref(node.id)} anchor={node.id}>在图谱中查看</FocusLink>
  </p>
  if (!short) return <details className="journal-entry">
    <summary>{node.title}</summary>
    <p><ReadingText value={node.summary} /></p>
    {links}
  </details>
  return <article className="knowledge-card" data-open={open}>
    <button type="button" aria-expanded={open} data-click-sound="custom" onClick={event => {
      const card = event.currentTarget.closest('article')
      if (card) disclose(card, !open, () => flushSync(() => setOpen(!open)))
    }}>
      <span className="knowledge-front" aria-hidden={open}>{node.title}<Icon name="arrow" /></span>
      <span className="knowledge-back" aria-hidden={!open}>
        <strong>{node.title}</strong><span><ReadingText value={node.summary} /></span>
      </span>
    </button>
    {open && links}
  </article>
}

function ProgressPage({ archive }: { archive: Archive }) {
  const disclose = useDisclosure()
  const toggleChapter = useJournalToggle('grid')
  const recent = knowledgeNodes.flatMap(({ id }) => {
    const at = archive.discovered[id]
    return at === undefined ? [] : [{ id, at }]
  }).sort((a, b) => b.at - a.at).slice(0, 5)
  return <>
    <div className="journal-chapters">
      {lessonChapters.map((label, index) => {
        const chapter = lessons.filter(({ number }) => number.startsWith(index + '.'))
        const done = chapter.filter(({ id }) => archive.progress[id]?.completedAt).length
        return <details key={label} name="journal-progress" data-complete={done === chapter.length}>
          <summary data-click-sound="custom" onClick={toggleChapter}>
            <span className="journal-chapter-name">
              <span className="journal-chapter-mark" aria-hidden="true">{done === chapter.length ? '✓' : ''}</span>{label}
            </span>
            <span className="journal-tally">{done} / {chapter.length}</span>
            <progress aria-label={`${label}完成进度`} value={done} max={chapter.length} />
          </summary>
          <ul>{chapter.map(({ id }) => <li key={id}><LessonLink id={id} /> <StatusBadge label={lessonStatus(archive, id)} /></li>)}</ul>
        </details>
      })}
    </div>
    <section className="journal-subsection">
      <h3>知识卡片 <span className="journal-tally">{archive.learned.length}</span></h3>
      {archive.learned.length === 0 && <p>在资源库或图谱标记「已学」，这里会收录对应的知识卡片。</p>}
      {[...archive.learned].reverse().map((id) => {
        const node = getKnowledge(id)
        return node && <KnowledgeCard key={id} node={node} disclose={disclose} />
      })}
    </section>
    {recent.length > 0 && <section className="journal-subsection">
      <h3>最近阅读</h3>
      <ul className="journal-list">{recent.map(({ id, at }) => <li key={id}><KnowledgeLink id={id} /> <RecordDate at={at} /></li>)}</ul>
    </section>}
  </>
}

function FavoritesPage({ archive }: { archive: Archive }) {
  const [kind, choose] = useViewState<keyof typeof favoriteLabels>('JournalScreen.favoriteKind', 'knowledge')
  const [page, setPage] = useViewState('JournalScreen.favoritePage', 1)
  const collections = { knowledge: archive.bookmarks, lessons: archive.lessonFavorites, sources: archive.sourceFavorites }
  const { current, total, start } = paginate(collections[kind], page, 6)
  return <>
    <div className="journal-filters">
      <FilterRow label="收藏分类" all={false} value={kind} summary={[kind]}
        options={Object.entries(favoriteLabels).map(([value, label]) => ({ value, label }))}
        onChange={value => { choose(value as keyof typeof favoriteLabels); setPage(1) }} />
    </div>
    {collections[kind].length === 0 && <p className="journal-empty">{{
      knowledge: '从资源库或知识图谱收藏的知识会出现在这里。',
      lessons: '点亮课程标题旁的爱心，就能在这里找到它。',
      sources: '在课程或知识正文的「参考来源」里，可以收藏论文、书籍和链接。',
    }[kind]}</p>}
    <ResultPager label="收藏分页" current={current} total={total} onPage={setPage} />
    <div className="journal-card-grid">
      {kind === 'knowledge' && [...archive.bookmarks].reverse().slice(start, start + 6).map((id) => {
        const node = getKnowledge(id)
        return node && <article className="journal-entry" key={id}>
          <p className="focus-eyebrow">{node.module}</p>
          <div className="favorite-title-row">
            <h3><KnowledgeLink id={id} /></h3>
            <FavoriteButton kind="knowledge" id={id} />
          </div>
          <p><ReadingText value={node.summary} /></p>
          <div className="journal-entry-links"><FocusLink route="graph" href={graphHref(id)} anchor={id}>在图谱中查看</FocusLink></div>
        </article>
      })}
      {kind === 'lessons' && [...archive.lessonFavorites].reverse().slice(start, start + 6).map((id) => <article className="journal-entry" key={id}>
        <div className="favorite-title-row">
          <h3><LessonLink id={id} /></h3>
          <FavoriteButton kind="lesson" id={id} />
        </div>
        <div className="journal-entry-links"><StatusBadge label={lessonStatus(archive, id)} /></div>
      </article>)}
      {kind === 'sources' && [...archive.sourceFavorites].reverse().slice(start, start + 6).map((id) => {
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
            {node && <RelatedCards nodes={[node.id]} />}
            {lesson && <RelatedCards lessons={[lesson.id]} />}
          </div>
        </article>
      })}
    </div>
  </>
}

function PracticePage({ archive, recordedLessons }: { archive: Archive; recordedLessons: typeof lessons }) {
  const toggleAttempt = useJournalToggle('list')
  const [kind, choose] = useViewState<PracticeKind | ''>('JournalScreen.practiceKind', '')
  const [lesson, chooseLesson] = useViewState<LessonId | ''>('JournalScreen.chooseLesson', '')
  const [page, setPage] = useViewState('JournalScreen.practicePage', 1)
  const chapter = lesson && getLesson(lesson)?.number.split('.')[0]
  const results = archive.practice.filter((record) => (!kind || record.kind === kind) && (!lesson || record.lessonId === lesson))
    .sort((a, b) => (b.at ?? 0) - (a.at ?? 0))
  const { current, total, items } = paginate(results, page, 6)
  return <>
    <div className="journal-filters">
      <FilterRow label="练习类型" value={kind} options={Object.entries(practiceLabels).map(([value, label]) => ({ value, label }))}
        summary={[kind, chapter ? Number(chapter) : '']}
        onChange={(value) => { choose(value as PracticeKind | ''); setPage(1) }} />
      {recordedLessons.length > 0 && <FilterRow label="课程" value={lesson}
        options={recordedLessons.map(({ id, number, title }) => ({ value: id, iconKey: Number(number.split('.')[0]), label: `${number} ${title}` }))}
        onChange={(value) => { chooseLesson(getLesson(value)?.id ?? ''); setPage(1) }} />}
    </div>
    {results.length === 0 && <p className="journal-empty">{archive.practice.length
      ? '当前筛选条件下没有练习记录。' : '课程答题会自动记录。保存应用练习或实验结果后，也可以在这里回看。'}</p>}
    <ResultPager label="练习记录分页" current={current} total={total} onPage={setPage} />
    {items.map((record) => <details key={record.id} name="journal-practice" className="journal-entry journal-attempt">
      <summary data-click-sound="custom" onClick={toggleAttempt}>
        <span>{record.title}</span><span className="journal-tally">{practiceLabels[record.kind]}</span>
      </summary>
      <div className="journal-attempt-content">
        <div className="journal-attempt-meta">
          <span><RecordDate at={record.at} /> · {record.from === 'lab' ? '实验台' : '系统学习中心'}</span>
          {record.kind === 'quiz' && <span>
            <strong data-correct={record.correct}>{record.correct ? '最近一次答对' : '最近一次答错'}</strong> · {record.attempts ?? 1} 次作答
          </span>}
        </div>
        <dl className="journal-fields">
          {Object.entries(record.fields).map(([label, value]) =>
            <div key={label}
              data-answer={record.kind === 'quiz' && (label === '我的答案' || label === '正确答案')}
              data-metric={record.kind === 'experiment' && label.length <= 8 && value.length <= 12 && !value.includes('\n')}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>)}
        </dl>
        {record.history && record.history.length > 1 && <details className="journal-attempt-history"><summary>查看每次作答</summary>
          <ol>{record.history.map(({ at, answer, correct }, index) => <li key={index}>
            {answer} <span>{correct ? '答对' : '答错'} · <RecordDate at={at} /></span>
          </li>)}</ol>
        </details>}
        <div className="journal-entry-links">
          <RelatedCards lessons={[record.lessonId]} />
          {record.from === 'lab' && <FocusLink route="lab" href={`/lab#${record.lessonId}`} anchor={record.lessonId}>返回实验台</FocusLink>}
        </div>
      </div>
    </details>)}
  </>
}

export function JournalScreen({ visible }: { visible: boolean }) {
  const archive = useArchive()
  const anchor = useAnchor()
  const active = Object.hasOwn(sections, anchor) ? anchor as Section : 'progress'
  const heading = useContentHeading(visible, active)
  const turnPage = useInteractionSound('page')
  const growth = learningGrowth(archive)
  const practiced = new Set(archive.practice.map(({ lessonId }) => lessonId))
  return <div className="reading-view journal-reading" data-section={active}>
    <nav className="journal-tabs" aria-label="手账栏目" data-click-sound="custom">
      {(Object.keys(sections) as Section[]).map((section) => <FocusLink key={section} route="journal"
        onNavigate={section === active ? undefined : turnPage}
        anchor={section} href={`/journal#${section}`} current={section === active} className={`journal-tab journal-tab--${section}`}>
        {section === 'favorites' ? <FavoriteIcon filled={false} /> : <Icon name={section === "progress" ? "journal" : section === "achievements" ? "check" : "lab"} />}
        {sections[section]}
      </FocusLink>)}
    </nav>
    <div className="journal-book" key={active}>
      <aside className="journal-index" aria-labelledby="journal-overview-title">
        <h2 id="journal-overview-title" className="journal-label"><Icon name="journal" />学习一览</h2>
        {active === 'progress' && <ResumeNote archive={archive} />}
        <GrowthSummary growth={growth} />
        <dl className="journal-overview">
          <div>
            <dt><Icon name="monitor" />完成课程</dt>
            <dd>{growth.completedLessons}<span> / {lessons.length}</span></dd>
            <dd className="journal-meter">
              <BlockProgress label="课程完成进度" value={growth.completedLessons} max={lessons.length} />
            </dd>
          </div>
          <div>
            <dt><Icon name="knowledge" />已学知识</dt>
            <dd>{archive.learned.length}<span> / {knowledgeNodes.length}</span></dd>
            <dd className="journal-meter">
              <BlockProgress label="知识学习进度" value={archive.learned.length} max={knowledgeNodes.length} />
            </dd>
          </div>
          <div>
            <dt><Icon name="lab" />练习记录</dt>
            <dd>{archive.practice.length}<span> 条</span></dd>
            <dd className="journal-meter">
              <BlockProgress label="已练习课程" value={practiced.size} max={lessons.length} />
              已练习 {practiced.size} / {lessons.length} 门课程
            </dd>
          </div>
        </dl>
      </aside>
      <div className="journal-binding" aria-hidden="true"><i /><i /><i /><i /></div>
      <main className="journal-page">
        <h2 ref={heading} tabIndex={-1}>{sections[active]}</h2>
        {active === 'progress' && <ProgressPage archive={archive} />}
        {active === 'achievements' && <AchievementsPage achievements={growth.achievements} />}
        {active === 'favorites' && <FavoritesPage archive={archive} />}
        {active === 'practice' && <PracticePage archive={archive} recordedLessons={lessons.filter(({ id }) => practiced.has(id))} />}
      </main>
    </div>
  </div>
}
