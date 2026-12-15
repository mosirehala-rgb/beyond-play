import { useState, type FormEvent } from 'react'
import { getPractice, problemFields as fields, savePractice, worksheetId } from '../../content/learningArchive'
import { usePracticeSource } from './ExperimentSave'

const lessonId = 'C05-L01'
const draftKey = worksheetId(lessonId)
type Field = typeof fields[number][0]
type Draft = Record<Field, string>

const emptyDraft: Draft = { users: '', context: '', evidence: '', problem: '', goal: '', constraints: '' }

function readDraft(): Draft | null {
  const saved = getPractice(draftKey)?.fields
  return saved && fields.every(([, label]) => saved[label])
    ? Object.fromEntries(fields.map(([id, label]) => [id, saved[label]])) as Draft : null
}

export function ProblemDefinitionExercise() {
  const [saved, setSaved] = useState(readDraft)
  const [draft, setDraft] = useState(saved ?? emptyDraft)
  const [feedback, setFeedback] = useState('')
  const from = usePracticeSource()
  const dirty = saved !== null && fields.some(([id]) => draft[id] !== saved[id])

  function saveDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const missing = fields.find(([id]) => !draft[id].trim())
    if (missing) {
      setFeedback(`请补充${missing[1]}。`)
      return
    }
    const next = { ...draft }
    for (const [id] of fields) next[id] = next[id].trim()
    if (savePractice({ id: draftKey, lessonId, kind: 'worksheet', from, title: '设计问题画布',
      fields: Object.fromEntries(fields.map(([id, label]) => [label, next[id]])) })) {
      setSaved(next)
      setDraft(next)
      setFeedback('草稿已保存到当前浏览器。')
    } else {
      setFeedback('浏览器当前无法保存。填写内容仍可在本页编辑。')
    }
  }

  return (
    <form onSubmit={saveDraft}>
      <fieldset className="reading-question course-exercise">
        <legend>把一个想法改写成设计问题</legend>
        <div className="course-report-evidence">
          <p><strong>初始想法</strong> “做一款有教育意义的资源管理游戏。”</p>
          <p><strong>模拟观察</strong> 三名初学者都能解释库存的含义。做连续回合任务时，两人只记录了收入，忽略了消耗。</p>
        </div>
        <p>根据这组观察填写问题画布。尚未验证的原因可以写成假设。</p>
        <div className="course-report-fields">
          {fields.map(([id, label, hint]) => <label key={id}>
            {label}
            <textarea required rows={2} value={draft[id]} placeholder={hint} onChange={(event) => {
              const value = event.currentTarget.value
              setDraft((current) => ({ ...current, [id]: value }))
              setFeedback('')
            }} />
          </label>)}
        </div>
        <div className="reading-options course-compare-actions">
          <button type="submit">保存问题草稿</button>
        </div>
        <p role="status">{feedback || (dirty ? '草稿有改动，保存后会更新下方的问题陈述。' : '')}</p>
        {saved && <>
          <h4>已保存的问题陈述</h4>
          <p>{saved.users}在「{saved.context}」中遇到「{saved.problem}」。期望达到「{saved.goal}」。</p>
          <p><strong>依据</strong> {saved.evidence}</p>
          <p><strong>约束</strong> {saved.constraints}</p>
        </>}
      </fieldset>
    </form>
  )
}
