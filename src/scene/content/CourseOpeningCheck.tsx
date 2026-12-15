import { useState } from 'react'
import { Emoji } from '../../Emoji'
import type { OpeningQuestion } from '../../content/courseOpeningQuestions'
import type { LessonId } from '../../content/knowledge'
import { savePractice, type PracticeRecord } from '../../content/learningArchive'

export function CourseOpeningCheck({ question, lessonId, practice }: {
  question: OpeningQuestion; lessonId: LessonId; practice: PracticeRecord[]
}) {
  // The rewritten questions have new options. Keep old choices in their original records.
  const id = `quiz:${lessonId}:opening:1`
  const [unsaved, setUnsaved] = useState<number>()
  const choice = unsaved ?? practice.find((record) => record.id === id)?.answer
  const selected = choice === undefined ? undefined : question.options[choice]

  function choose(index: number) {
    const [label, analysis] = question.options[index]
    const saved = savePractice({
      id, lessonId, kind: 'quiz', from: 'learning', title: question.prompt,
      answer: index, correct: index === question.answer,
      fields: { 我的答案: label, 正确答案: question.options[question.answer][0], 反馈: analysis },
    })
    setUnsaved(saved ? undefined : index)
  }

  return (<>
    <section className="course-opening-question" aria-labelledby="course-opening-label">
      <div className="course-opening-intro">
        <h3 id="course-opening-label">课前思考</h3>
        <p id="course-opening-prompt">{question.prompt}</p>
      </div>
      <fieldset className="course-opening-choices" aria-labelledby="course-opening-prompt">
        {question.options.map(([label], index) => (
          <label className="course-opening-option" key={label}>
            <input type="radio" name={id} checked={choice === index} onChange={() => choose(index)} />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <div className="course-opening-feedback" role="status" aria-atomic="true">
        {selected && <p>
          <strong><Emoji>{choice === question.answer ? '💡' : '🤔'}</Emoji>{choice === question.answer ? '这个判断成立' : '再想一步'}</strong>
          <span>{selected[1]}</span>
          {unsaved !== undefined && <span>当前浏览器无法保存这次作答</span>}
        </p>}
      </div>
    </section>
    {selected && <p className="course-opening-transition">{question.transition}</p>}
  </>)
}
