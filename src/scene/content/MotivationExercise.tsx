import { useState } from 'react'
import { ExperimentSave } from './ExperimentSave'

const reasons = [
  { label: '享受探索的过程', feedback: '兴趣和乐趣来自活动本身，属于内在动机。' },
  { label: '想拿到通关徽章', feedback: '徽章是游玩之外的目标，这里属于外在动机。' },
  { label: '想和朋友一起解谜', feedback: '和朋友并肩解谜可能满足关系感。也可以同时享受解谜过程。' },
]

const needs = ['自主性', '胜任感', '关系感'] as const
type Need = typeof needs[number]

const needCards: { prompt: string; answer: Need[]; explanation: string }[] = [
  {
    prompt: '参观者可以按自己的兴趣，决定先探索哪一组展品。',
    answer: ['自主性'],
    explanation: '参观者能按自己的兴趣决定路线，选择对参观过程有实际影响。',
  },
  {
    prompt: '拼装展品失败后，提示会指出哪一步需要调整，并允许重试。',
    answer: ['胜任感'],
    explanation: '具体反馈让参观者知道如何改进，重试时可以看到自己逐渐掌握技巧。',
  },
  {
    prompt: '参观者可自行决定独立探索或组队。队友各有一部分线索，需要交流才能拼出答案。',
    answer: ['自主性', '关系感'],
    explanation: '自行决定是否参加支持自主性。彼此分享线索、共同解谜可以支持关系感。',
  },
]

function Reasons() {
  const [selected, setSelected] = useState<string[]>([])
  return (
    <fieldset className="reading-question course-exercise">
      <legend>你为什么想玩？</legend>
      <p>想象你正在探索一座虚拟博物馆。选出吸引你的理由，可以多选。</p>
      <div className="reading-options">
        {reasons.map(({ label }) => <button key={label} type="button" aria-pressed={selected.includes(label)}
          onClick={() => setSelected((current) => current.includes(label) ? current.filter((item) => item !== label) : [...current, label])}>{label}</button>)}
      </div>
      <div role="status">
        {selected.length > 0 && <ul>{reasons.filter(({ label }) => selected.includes(label)).map(({ label, feedback }) =>
          <li key={label}><strong>{label}。</strong>{feedback}</li>)}</ul>}
      </div>
      {selected.length > 0 && <ExperimentSave lesson="C03-L01" title="游玩理由" fields={{ 选择的理由: selected.join('、') }} />}
    </fieldset>
  )
}

function NeedCard({ card }: { card: typeof needCards[number] }) {
  const [selected, setSelected] = useState<Need[]>([])
  const [checked, setChecked] = useState(false)
  const correct = selected.length === card.answer.length && card.answer.every((need) => selected.includes(need))

  function toggle(need: Need) {
    setSelected((current) => current.includes(need) ? current.filter((item) => item !== need) : [...current, need])
    setChecked(false)
  }

  return (
    <fieldset className="reading-question">
      <legend>{card.prompt}</legend>
      <div className="reading-options">
        {needs.map((need) => <button key={need} type="button" aria-pressed={selected.includes(need)} onClick={() => toggle(need)}>{need}</button>)}
        <button type="button" disabled={selected.length === 0 || checked} onClick={() => setChecked(true)}>检查匹配</button>
      </div>
      <p role="status">{checked && (correct
        ? <><strong>匹配正确。</strong>{card.explanation}</>
        : <>再试一次。这里最直接支持 {card.answer.join('和')}。{card.explanation}</>)}</p>
      {checked && <ExperimentSave lesson="C03-L01" title={card.prompt}
        fields={{ 我的选择: selected.join('、'), 匹配结果: correct ? '匹配正确' : '可以再试', 反馈: card.explanation }} />}
    </fieldset>
  )
}

export function MotivationExercise() {
  return (
    <section aria-labelledby="motivation-exercise">
      <h3 id="motivation-exercise">游玩理由与需求匹配</h3>
      <Reasons />
      <p>判断每项设计最直接支持哪些心理需求。每张卡可以多选。</p>
      {needCards.map((card) => <NeedCard key={card.prompt} card={card} />)}
    </section>
  )
}
