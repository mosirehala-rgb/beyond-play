import { useState } from 'react'
import { type LessonId } from '../../content/knowledge'
import { getPractice, savePractice, worksheetId } from '../../content/learningArchive'

export function ApplicationResponse({ lessonId, prompt }: { lessonId: LessonId; prompt: string }) {
  const id = worksheetId(lessonId, 'response')
  const [response, setResponse] = useState(() => getPractice(id)?.fields.我的作答 ?? '')
  const [status, setStatus] = useState('')
  return <form onSubmit={(event) => {
    event.preventDefault()
    const answer = response.trim()
    if (!answer) {
      setStatus('请先填写作答。')
      return
    }
    const saved = savePractice({ id, lessonId, from: 'learning', kind: 'worksheet', title: prompt,
      fields: { 我的作答: answer } })
    setStatus(saved ? '已保存到手账。' : '当前浏览器无法保存，仍可在本页编辑。')
  }}>
    <fieldset className="reading-question course-exercise">
      <legend>应用练习</legend>
      <p>{prompt}</p>
      <div className="course-report-fields">
        <label>我的作答<textarea rows={3} required value={response} onChange={(event) => {
          setResponse(event.currentTarget.value)
          setStatus('')
        }} /></label>
      </div>
      <div className="reading-options course-compare-actions"><button type="submit">保存应用作答</button></div>
      {status && <p role="status">{status}</p>}
    </fieldset>
  </form>
}
