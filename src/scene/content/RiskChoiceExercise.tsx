import { useState } from 'react'
import { ExperimentSave } from './ExperimentSave'

const choices = [
  { id: 'fixed', name: '确定得分', description: '100% 得 5 分' },
  { id: 'random', name: '随机得分', description: '50% 得 10 分，50% 得 0 分' },
] as const
type Choice = typeof choices[number]

const initial = {
  fixed: { trials: 0, points: 0 },
  random: { trials: 0, points: 0 },
  last: null as { choice: Choice; points: number } | null,
}

export function RiskChoiceExercise() {
  const [run, setRun] = useState(initial)

  function choose(choice: Choice) {
    const points = choice.id === 'fixed' ? 5 : Math.random() < 0.5 ? 10 : 0
    setRun((current) => ({
      ...current,
      [choice.id]: { trials: current[choice.id].trials + 1, points: current[choice.id].points + points },
      last: { choice, points },
    }))
  }

  return (
    <fieldset className="reading-question course-exercise">
      <legend>比较两种得分选择</legend>
      <p>如果只能选一次，你会选哪种？选完可以再试几轮，对比两种方案的虚拟得分。</p>
      <div className="reading-options">
        {choices.map((choice) =>
          <button key={choice.id} type="button" onClick={() => choose(choice)}>{choice.description}</button>)}
      </div>
      <p role="status">{run.last && <>
        {run.last.choice.name}的第 {run[run.last.choice.id].trials} 次结果是 <strong>{run.last.points} 分</strong>。
      </>}</p>
      {run.last && <>
        <div className="content-table">
          <table aria-label="风险选择记录">
            <thead><tr><th scope="col">方案</th><th scope="col">尝试次数</th><th scope="col">实际平均分</th></tr></thead>
            <tbody>{choices.map(({ id, name }) => <tr key={id}>
              <th scope="row">{name}</th>
              <td>{run[id].trials}</td>
              <td>{run[id].trials ? (run[id].points / run[id].trials).toFixed(1) : '—'}</td>
            </tr>)}</tbody>
          </table>
        </div>
        <p>两种方案的期望值都是 5 分。确定方案每轮都是 5 分，随机方案的单轮结果会变化。想一想，如果目标是至少拿到 5 分，或者必须拿到 10 分，你会怎么选？</p>
      </>}
      <div className="reading-options"><button type="button" disabled={!run.last} onClick={() => setRun(initial)}>清空得分记录</button></div>
      {run.last && <ExperimentSave lesson="C03-L04" title={'风险选择'} fields={Object.fromEntries(choices.map(({ id, name }) => [name,
        `${run[id].trials} 次，累计 ${run[id].points} 分${run[id].trials ? '，平均 ' + (run[id].points / run[id].trials).toFixed(1) + ' 分' : ''}`]))} />}
    </fieldset>
  )
}
