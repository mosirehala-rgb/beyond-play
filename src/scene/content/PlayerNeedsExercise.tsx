import { useState } from 'react'
import { ExperimentSave } from './ExperimentSave'

const needs = ['按步骤查看提示', '可暂停并续玩', '可以结伴探索', '自由发现支线'] as const
type Need = typeof needs[number]

const scenarios: { title: string; situation: string; matches: Need[]; explanation: string }[] = [
  {
    title: '小林的工作日',
    situation: '小林第一次玩，午休时只有十分钟。他想学会操作，也希望下次能从原处继续。',
    matches: ['按步骤查看提示', '可暂停并续玩'],
    explanation: '分步提示照顾首次操作，保存进度让十分钟的游玩也可以继续。',
  },
  {
    title: '小林的周末',
    situation: '小林已经熟悉操作，这次约了朋友一起玩。他们想慢慢逛展，顺便找角落里的故事。',
    matches: ['可以结伴探索', '自由发现支线'],
    explanation: '结伴入口支持共同游玩，支线让两人可以按自己的节奏找故事。',
  },
]

function NeedScenario({ scenario }: { scenario: typeof scenarios[number] }) {
  const [selected, setSelected] = useState<Need[]>([])
  const [checked, setChecked] = useState(false)
  const matched = scenario.matches.filter((need) => selected.includes(need))
  const complete = matched.length === scenario.matches.length && selected.length === matched.length

  function toggle(need: Need) {
    setSelected((current) => current.includes(need) ? current.filter((item) => item !== need) : [...current, need])
    setChecked(false)
  }

  return (
    <fieldset className="reading-question course-exercise">
      <legend>{scenario.title}</legend>
      <p>{scenario.situation}</p>
      <div className="reading-options">
        {needs.map((need) => <button key={need} type="button" aria-pressed={selected.includes(need)}
          onClick={() => toggle(need)}>{need}</button>)}
        <button type="button" disabled={!selected.length || checked} onClick={() => setChecked(true)}>核对需求</button>
      </div>
      <p role="status">{checked && (complete
        ? <>匹配成功。{scenario.explanation}</>
        : <>你选中了 {matched.length} 项有直接依据的需求。这里可以优先考虑「{scenario.matches.join('」和「')}」。{scenario.explanation}</>)}</p>
      {checked && <ExperimentSave lesson="C03-L05" title={scenario.title} fields={{ 选择的需求: selected.join('、'), 解释: scenario.explanation }} />}
    </fieldset>
  )
}

export function PlayerNeedsExercise() {
  return (
    <section aria-labelledby="player-needs-exercise">
      <h3 id="player-needs-exercise">同一玩家，需求会怎么变？</h3>
      <p>读两张情境卡，按小林这次的目标和条件选择合适的功能。每张卡都可以多选。</p>
      {scenarios.map((scenario) => <NeedScenario key={scenario.title} scenario={scenario} />)}
    </section>
  )
}
