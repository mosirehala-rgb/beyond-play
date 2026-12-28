import { useDisclosure } from '../../ui/disclosure'
import { useViewState } from '../../viewHistory'
import { Icon } from '../../ui/Icon'
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { getLesson, lessonHref, lessons, type LessonId, type QuizItem } from '../../content/knowledge'
import { completeCourseLevel, correctCourseAnswers, courseFrontier, getLessonScroll, knowledgeStatus, saveLessonScroll,
  savePractice, useArchive, visitLesson, type Archive } from '../../content/learningArchive'
import { caseHref, getCase, getCaseStudy } from '../../content/cases'
import { References } from './ContentBlocks'
import { CaseBlocks } from './CaseArt'
import { CourseExperiment, experimentForLesson } from './Experiments'
import { FocusLink, KnowledgeLink, useAnchor } from './FocusLinks'
import { FavoriteButton, graphHref, JournalLink, StatusBadge } from './ArchiveControls'
import { ApplicationResponse } from './ApplicationResponse'
import { hasAppliedWorksheet } from './AppliedExercises'
import { CourseMap } from './CourseMap'
import { LessonGuide, lessonVisuals } from './lessonVisuals/LessonGuide'
import { StudyScreenHeader } from './StudyScreenHeader'
import './course-browser.css'

type Lesson = NonNullable<ReturnType<typeof getLesson>>
const mdaLayers = ['机制（Mechanics）', '动态（Dynamics）', '体验（Aesthetics）']
const mdaCards: QuizItem[] = [
  {
    prompt: '规则卡：方块在两秒内落下，玩家只能把它放到空列。', options: mdaLayers, answer: 0,
    right: '下落时间和放置条件都是可以直接设定的规则。', wrong: '看这张卡是在规定系统怎样运行，还是在描述玩家做了什么、感受如何。',
  },
  {
    prompt: '行为卡：时间变短后，玩家找到第一个空位就立刻选择。', options: mdaLayers, answer: 1,
    right: '这是规则和玩家行动共同形成的行为。', wrong: '规则只改变了可用时间。立刻选择空位是玩家在运行中采取的做法。',
  },
  {
    prompt: '感受卡：有位玩家觉得更紧张，另一位玩家觉得更刺激。', options: mdaLayers, answer: 2,
    right: '两条都是玩家对游玩体验的描述，同一机制可以带来不同体验。', wrong: '这张卡记录的是玩家感受到什么。感受需要通过玩家报告等证据了解。',
  },
]

const historicalEvidence: QuizItem[] = [
  {
    prompt: '一件棋具的馆藏记录确认了它的年代。哪条结论可以用这条记录支持？',
    options: ['那个年代已有这类棋具', '当时的完整玩法已经确定', '这是全世界最早的游戏'],
    answer: 0,
    right: '器物记录提供了年代和形制线索，玩法还需要规则文献或其他证据。',
    wrong: '检查这条记录直接提供了什么。年代可以支持器物存在的判断，完整玩法和首创判断需要额外证据。',
  },
  {
    prompt: '把 Spacewar!（1962）和 Pong（1972）放在同一张时间轴上，哪条说明最准确？',
    options: ['两条记录都证明作品是同类游戏的首创', '前者是早期计算机游戏的实例，后者是街机商业传播的一个节点', '两个年份都指家用主机的发行'],
    answer: 1,
    right: '写清事件的性质，读者就能区分早期技术实践与商业传播。',
    wrong: '同一条时间轴可以容纳不同类型的事件。请区分早期计算机游戏、商业街机和家用主机。',
  },
]

const observationEvidence: QuizItem[] = [
  {
    prompt: '记录一：玩家走到门前，停留了 12 秒，其间按了两次交互键。',
    options: ['可观察记录', '解释', '可检验假设'],
    answer: 0,
    right: '可以回看过程、计时和核对按键次数。',
    wrong: '这条只记录发生的动作与时间。找一找里面有没有对玩家想法的推断。',
  },
  {
    prompt: '记录二：玩家可能没看到开门提示。',
    options: ['可观察记录', '解释', '可检验假设'],
    answer: 1,
    right: '这是对停留原因的一种解释。还可以通过访谈或后续行为寻找证据。',
    wrong: '记录没有直接说明玩家看到了什么，也没有指定要做的对比测试。',
  },
  {
    prompt: '记录三：增加开门提示后，首次开门的无效按键次数会下降。',
    options: ['可观察记录', '解释', '可检验假设'],
    answer: 2,
    right: '可以只改变提示，对比两个版本，并记录同一指标。',
    wrong: '这条同时指出了要改变的因素及可测结果，适合用对比测试来验证。',
  },
]

function CheckQuestion({ question, lessonId, group, index }: {
  question: QuizItem; lessonId: LessonId; group: string; index: number
}) {
  const id = `quiz:${lessonId}:${group}:${index}`
  const [unsaved, setUnsaved] = useState<number>()
  const entry = useArchive().practice.find((record) => record.id === id)
  const choice = unsaved ?? entry?.answer
  return (
    <fieldset className="reading-question">
      <legend>{question.prompt}</legend>
      <div className="reading-options">
        {question.options.map((option, index) => (
          <button type="button" key={option} aria-pressed={choice === index} onClick={() => {
            const correct = index === question.answer
            const ok = savePractice({ id, lessonId, kind: 'quiz', title: question.prompt, from: 'learning',
              answer: index, correct, fields: { 我的答案: option, 正确答案: question.options[question.answer],
                反馈: correct ? question.right : question.wrong } })
            setUnsaved(ok ? undefined : index)
          }}>{option}</button>
        ))}
      </div>
      <p role="status" data-correct={choice === question.answer}>{choice !== undefined && <><strong>{choice === question.answer ? '回答正确。' : '再试一次。'}</strong>
        {choice === question.answer ? question.right : question.wrong}
        {unsaved !== undefined && ' 当前浏览器无法保存这次作答。'}</>}</p>
    </fieldset>
  )
}

// Restore the reading height before the browser reapplies this lesson's saved scroll position.
function LessonSection({ lesson, name, children, ref }: {
  lesson: LessonId; name: 'reading' | 'practice' | 'links'; children: ReactNode; ref?: RefObject<HTMLDetailsElement | null>
}) {
  const key = `knowledge-room:lesson-panel:${lesson}:${name}`
  const [open, setOpen] = useState(() => {
    try { return sessionStorage.getItem(key) === 'open' } catch { return false }
  })
  return <details className="lesson-unfold" id={`lesson-${name}`} ref={ref} open={open}
    onToggle={(event) => {
      const expanded = event.currentTarget.open
      setOpen(expanded)
      try {
        if (expanded) sessionStorage.setItem(key, 'open')
        else sessionStorage.removeItem(key)
      } catch { /* Reading and practice also work without browser storage. */ }
    }}>{children}</details>
}

function CourseLesson({ lesson, index, frontier, archive, heading }: {
  lesson: Lesson; index: number; frontier: number; archive: Archive; heading: RefObject<HTMLHeadingElement | null>
}) {
  const disclose = useDisclosure()
  const practice = useRef<HTMLDetailsElement>(null)
  const quizHeading = useRef<HTMLHeadingElement>(null)
  const completion = useRef<HTMLParagraphElement>(null)
  const [saveError, setSaveError] = useState('')
  const completed = index < frontier
  const next = lessons[index + 1]
  const correct = correctCourseAnswers(archive, lesson.id)
  const visual = lessonVisuals.get(lesson.id)
  const experiment = experimentForLesson(lesson.id)
  const fullLesson = <div className="lesson-prose">
    <p className="reading-lead">{lesson.objective}</p>
    <CaseBlocks blocks={lesson.body} study={getCaseStudy(lesson.id)} />
  </div>

  function jumpTo(section: HTMLElement | null) {
    section?.focus({ preventScroll: true })
    section?.scrollIntoView({ block: 'start' })
  }

  return (
    <article id={lesson.id} className="reading-view reading-article course-reading">
      <header>
        <div className="favorite-title-row">
          <h2 ref={heading} tabIndex={-1}>{lesson.number} {lesson.title}</h2>
          <FavoriteButton key={lesson.id} kind="lesson" id={lesson.id} />
        </div>
        <div className="reading-options lesson-actions">
          <button type="button" aria-controls="lesson-practice" data-click-sound="custom" onClick={() => {
            const panel = practice.current
            if (!panel) return
            disclose(panel, true, () => { panel.open = true })
            jumpTo(panel.querySelector('summary'))
          }}>{lesson.id === 'C02-L01' ? '做一轮猜拳实验' : '动手练习'}</button>
          <button type="button" onClick={() => jumpTo(quizHeading.current)}>前往过关测验</button>
        </div>
      </header>
      {visual ? <>
        <LessonGuide visual={visual} />
        <LessonSection lesson={lesson.id} name="reading">
          <summary>深入阅读 · 完整讲解与案例</summary>
          {fullLesson}
        </LessonSection>
      </> : fullLesson}
      <LessonSection lesson={lesson.id} name="practice" ref={practice}>
        <summary>动手练习{experiment && experiment.title !== lesson.title && ` · ${experiment.title}`}</summary>
        {lesson.id === 'C02-L01' ? <div className="course-inline-experiment">
          <CourseExperiment id={lesson.id} />
        </div> : <CourseExperiment id={lesson.id} />}
        {!hasAppliedWorksheet(lesson.id) && <ApplicationResponse lessonId={lesson.id} prompt={lesson.practice.prompt} />}
        <details className="reading-sources">
          <summary>查看参考答案</summary>
          <p>{lesson.practice.reference}</p>
          <p>{lesson.practice.feedback}</p>
        </details>
        {lesson.id === 'C02-L06' && <section aria-labelledby="mda-card-sorting">
          <h3 id="mda-card-sorting">给 MDA 卡片分类</h3>
          {mdaCards.map((item, index) => <CheckQuestion question={item} lessonId={lesson.id} group="mda" index={index} key={item.prompt} />)}
        </section>}
        {lesson.id === 'C01-L03' && <section aria-labelledby="historical-evidence">
          <h3 id="historical-evidence">游戏史拓展练习</h3>
          {historicalEvidence.map((item, index) => <CheckQuestion question={item} lessonId={lesson.id} group="history" index={index} key={item.prompt} />)}
        </section>}
        {lesson.id === 'C01-L04' && <section aria-labelledby="observation-evidence">
          <h3 id="observation-evidence">区分观察、解释与假设</h3>
          <p>阅读同一次开门任务的三条模拟记录，判断每条记录属于哪一类。</p>
          {observationEvidence.map((item, index) => <CheckQuestion question={item} lessonId={lesson.id} group="evidence" index={index} key={item.prompt} />)}
        </section>}
      </LessonSection>
      <div className="lesson-examples">
        {getCase(lesson.id) && <FocusLink route="cases" href={caseHref(lesson.id)} anchor={lesson.id}>在案例馆查看本节案例</FocusLink>}
        {lesson.id === 'C02-L02' && <FocusLink route="library" href="/library#KN035" anchor="KN035">试试另一种循环 · 挖矿</FocusLink>}
      </div>
      <section className="lesson-completion" aria-labelledby="course-quiz-heading">
        <h3 ref={quizHeading} tabIndex={-1} id="course-quiz-heading" className="course-practice-heading">过关测验</h3>
        <p className="course-quiz-count">{completed ? '本关已通关，可继续答题复习。' : `答对 ${correct} / ${lesson.quiz.length} 题，全部答对后可完成本关。`}</p>
        {lesson.quiz.map((item, quizIndex) => <CheckQuestion question={item} lessonId={lesson.id} group="core" index={quizIndex} key={item.prompt} />)}
        <p ref={completion} role="status" tabIndex={-1} className="course-completion-message">
          {saveError || (completed ? '本关已通过，进度已记录到手账。' : '')}
        </p>
        <div className="reading-options">
          {completed ? (next ? <FocusLink route="learning" href={lessonHref(next.id)} anchor={next.id} className="focus-action">下一关 <span aria-hidden="true">→</span></FocusLink>
            : <FocusLink route="learning" href="/learning" className="focus-action">返回关卡地图</FocusLink>)
            : <button type="button" disabled={correct < lesson.quiz.length} onClick={() => {
              const result = completeCourseLevel(lesson.id)
              setSaveError(result === 'completed' ? '' : result === 'quiz' ? '请答对所有过关题。'
                : result === 'locked' ? '请先完成前面的关卡。' : '当前浏览器无法保存通关进度。')
              completion.current?.focus({ preventScroll: true })
            }}>完成本关</button>}
          <JournalLink section="practice">查看练习记录</JournalLink>
        </div>
      </section>
      <nav className="course-knowledge-links" aria-label="关联知识">
        <LessonSection lesson={lesson.id} name="links">
          <summary>关联知识 <span className="lesson-knowledge-count">{lesson.nodeIds.length}</span></summary>
          <ul className="lesson-knowledge-list">
            {lesson.nodeIds.map((id) => {
              const status = knowledgeStatus(archive, id)
              return <li className="study-card" key={id} data-status={status}>
                <KnowledgeLink id={id} />
                <div className="lesson-knowledge-meta">
                  <StatusBadge label={status} />
                  <FocusLink route="graph" href={graphHref(id)} anchor={id} className="lesson-knowledge-graph">
                    图谱 <span aria-hidden="true">→</span>
                  </FocusLink>
                </div>
              </li>
            })}
          </ul>
        </LessonSection>
      </nav>
      <References ids={lesson.sourceIds} />
    </article>
  )
}

export function CourseScreen({ visible }: { visible: boolean }) {
  const anchor = useAnchor()
  const archive = useArchive()
  const frontier = courseFrontier(archive)
  const requested = anchor ? getLesson(anchor) : undefined
  const index = requested ? lessons.indexOf(requested) : -1
  const lesson = index >= 0 && index <= frontier ? requested : undefined
  const lessonId = lesson?.id
  const next = lessons[frontier]
  const heading = useRef<HTMLHeadingElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const [selectedChapter, selectChapter] = useViewState<string | undefined>('CourseScreen.selectChapter', undefined)

  useEffect(() => {
    const viewport = body.current
    if (!visible || !viewport) return
    viewport.scrollTop = lessonId ? getLessonScroll(lessonId) : 0
    heading.current?.focus({ preventScroll: true })
    if (!lessonId) return

    visitLesson(lessonId)
    let timer: number | undefined
    let pending: number | undefined
    const flush = () => {
      window.clearTimeout(timer)
      if (pending !== undefined) saveLessonScroll(lessonId, pending)
      pending = undefined
    }
    const scroll = () => {
      pending = Math.round(viewport.scrollTop)
      window.clearTimeout(timer)
      timer = window.setTimeout(flush, 250)
    }
    viewport.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('pagehide', flush)
    return () => {
      viewport.removeEventListener('scroll', scroll)
      window.removeEventListener('pagehide', flush)
      flush()
    }
  }, [visible, lessonId, anchor])

  return <div className="course-browser">
    <div className="course-browser-bar">
      <StudyScreenHeader route="learning" label="学习页面" context={requested && <>
        第 {index + 1} 关 / {lessons.length}
        {lesson && index < frontier && ' · 已通关'}
        {lesson && ` · 约 ${lesson.minutes} 分钟`}
      </>}>
        <FocusLink route="learning" href="/learning" current={!anchor}>
          <Icon name={anchor ? "back" : "grid"} />关卡地图
        </FocusLink>
        <JournalLink section="progress">手账进度</JournalLink>
      </StudyScreenHeader>
    </div>
    <div className="course-browser-body" ref={body}>
      {lesson ? <CourseLesson key={lesson.id} lesson={lesson} index={index} frontier={frontier} archive={archive} heading={heading} />
        : anchor ? <div className="reading-view course-locked">
          <h2 ref={heading} tabIndex={-1}>{requested ? `「${requested.title}」尚未解锁` : '没有找到这节课程'}</h2>
          {requested && next && <p>先完成第 {frontier + 1} 关「{next.title}」，再按地图顺序继续。</p>}
          <div className="reading-options">
            {next && <FocusLink route="learning" href={lessonHref(next.id)} anchor={next.id} className="focus-action">前往第 {frontier + 1} 关</FocusLink>}
            <FocusLink route="learning" href="/learning">查看关卡地图</FocusLink>
          </div>
        </div> : <CourseMap frontier={frontier} heading={heading} selectedChapter={selectedChapter} onChapter={selectChapter} />}
    </div>
  </div>
}
