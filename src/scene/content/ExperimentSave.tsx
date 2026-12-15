import { useState } from 'react'
import { type LessonId } from '../../content/knowledge'
import { saveExperiment } from '../../content/learningArchive'
import { useRoute } from '../../route'

export function usePracticeSource() {
  return useRoute() === 'lab' ? 'lab' : 'learning'
}

export function ExperimentSave({ lesson, title, fields }: {
  lesson: LessonId; title: string; fields: Record<string, string>
}) {
  const from = usePracticeSource()
  const [saved, setSaved] = useState('')
  const [failed, setFailed] = useState(false)
  const signature = JSON.stringify(fields)
  const isSaved = saved === signature
  return <>
    <div className="reading-options experiment-save">
      <button type="button" disabled={isSaved} onClick={() => {
        const ok = saveExperiment(lesson, title, fields, from)
        setFailed(!ok)
        if (ok) setSaved(signature)
      }}>{isSaved ? '本次结果已保存' : '保存本次结果'}</button>
    </div>
    {(isSaved || failed) && <p role="status">{isSaved ? '已加入手账的练习记录。' : '当前浏览器无法保存这次结果。'}</p>}
  </>
}
