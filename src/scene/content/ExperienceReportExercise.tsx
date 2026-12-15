import { useState, type FormEvent } from 'react'
import { reportImages } from '../../content/cases'
import { getPractice, savePractice, worksheetId } from '../../content/learningArchive'
import { CasePhoto } from './CaseArt'
import { usePracticeSource } from './ExperimentSave'

const cases = [
  {
    title: '展馆导览 · 首次寻找实验台',
    image: reportImages.lab,
    task: '首次参观者从课程页出发，找到实验台并完成一轮练习。',
    observation: '3 名参观者中有 2 名在目录与桌面之间反复切换，其中 1 名完成了任务。',
    quote: '“我以为实验入口就在目录里。”',
  },
  {
    title: '知识卡片 · 收藏后从手账找回',
    image: reportImages.journal,
    task: '首次使用收藏功能的参观者保存一张知识卡，再从手账打开它。',
    observation: '4 名参观者中有 3 名在点击收藏后又点了一次，2 名从手账打开了知识卡。',
    quote: '“我看见星星变亮了，但不知道去哪里找。”',
  },
]

const fields = [
  ['goal', '体验目标', '希望玩家在什么任务里获得怎样的体验？'],
  ['observation', '观察证据', '记录发生的行为、结果或玩家原话。'],
  ['hypothesis', '理论解释', '选择合适的概念，把可能原因写成可检验的假设。'],
  ['proposal', '设计建议', '提出一项能回应观察到的问题的修改。'],
  ['validation', '验证计划', '写清比较方式、要记录的指标和可以收集的玩家反馈。'],
] as const
type Field = typeof fields[number][0]
type Draft = Partial<Record<Field, string>>
const lessonId = 'C04-L07'

export function ExperienceReportExercise() {
  const [caseIndex, setCaseIndex] = useState(0)
  const [drafts, setDrafts] = useState<Record<number, Draft>>(() => Object.fromEntries(cases.map((_, index) => {
    const saved = getPractice(worksheetId(lessonId, String(index)))?.fields
    return [index, Object.fromEntries(fields.map(([id, label]) => [id, saved?.[label] ?? '']))]
  })))
  const [report, setReport] = useState('')
  const [feedback, setFeedback] = useState('')
  const selected = cases[caseIndex]
  const draft = drafts[caseIndex] ?? {}
  const from = usePracticeSource()

  function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const incomplete = fields.find(([id]) => !draft[id]?.trim())
    if (incomplete) {
      setFeedback(`请补充${incomplete[1]}。`)
      return
    }
    const sections = fields.map(([id, label]) => `## ${label}\n${draft[id]?.trim()}`)
    setReport([`# 游戏体验分析：${selected.title}`, ...sections].join('\n\n'))
    const saved = savePractice({ id: worksheetId(lessonId, String(caseIndex)), lessonId, kind: 'worksheet',
      title: '体验分析报告 · ' + selected.title, from,
      fields: Object.fromEntries(fields.map(([id, label]) => [label, draft[id]!.trim()])) })
    setFeedback(saved ? '报告已生成，可在手账回看。' : '报告已生成。当前浏览器无法保存，可使用 Markdown 下载。')
  }

  function downloadReport() {
    const url = URL.createObjectURL(new Blob([report + '\n'], { type: 'text/markdown;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = '游戏体验分析.md'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <form onSubmit={generate}>
      <fieldset className="reading-question course-exercise">
        <legend>完成一份体验分析报告</legend>
        <label className="course-report-case">选择案例
          <select value={caseIndex} onChange={(event) => {
            setCaseIndex(Number(event.currentTarget.value))
            setReport('')
            setFeedback('')
          }}>
            {cases.map(({ title }, index) => <option value={index} key={title}>{title}</option>)}
          </select>
        </label>
        <div className="course-report-evidence">
          <CasePhoto image={selected.image} />
          <p><strong>任务情境</strong> {selected.task}</p>
          <p><strong>模拟观察</strong> {selected.observation}</p>
          <p><strong>玩家自述</strong> {selected.quote}</p>
        </div>
        <div className="course-report-fields">
          {fields.map(([id, label, hint]) => <label key={id}>
            {label}
            <textarea required rows={2} value={draft[id] ?? ''} placeholder={hint}
              onChange={(event) => {
                const value = event.currentTarget.value
                setDrafts((current) => ({ ...current, [caseIndex]: { ...current[caseIndex], [id]: value } }))
                setReport('')
                setFeedback('')
              }} />
          </label>)}
        </div>
        <fieldset className="reading-question course-report-checks" key={caseIndex}>
          <legend>提交前自查</legend>
          <label className="feedback-sound"><input type="checkbox" />区分观察记录和解释假设</label>
          <label className="feedback-sound"><input type="checkbox" />设计建议对应观察到的问题</label>
          <label className="feedback-sound"><input type="checkbox" />验证计划包含可记录的指标</label>
        </fieldset>
        <div className="reading-options">
          <button type="submit">生成报告</button>
          {report && <button type="button" onClick={downloadReport}>下载 Markdown</button>}
        </div>
        <p role="status">{feedback}</p>
        {report && <>
          <h4>报告预览</h4>
          <pre className="content-formula">{report}</pre>
        </>}
      </fieldset>
    </form>
  )
}
