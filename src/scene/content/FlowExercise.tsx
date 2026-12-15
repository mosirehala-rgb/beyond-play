import { useState } from 'react'
import { ExperimentSave } from './ExperimentSave'

const symbols = ['A', 'B', 'C', 'D']
const levels = [
  { name: '低', patterns: ['B', 'D', 'A'] },
  { name: '中', patterns: ['CA', 'BD', 'DC'] },
  { name: '高', patterns: ['DBC', 'ACD', 'BCA'] },
] as const
type Level = typeof levels[number]['name']
type Trial = { round: number; attempts: number; hits: number; choice: string | null; focus: string }

const newTrial: Trial = { round: 0, attempts: 0, hits: 0, choice: null, focus: '' }

export function FlowExercise() {
  const [difficulty, setDifficulty] = useState<Level>('低')
  const [trials, setTrials] = useState<Record<Level, Trial>>({ 低: newTrial, 中: newTrial, 高: newTrial })
  const level = levels.find(({ name }) => name === difficulty) ?? levels[0]
  const trial = trials[difficulty]
  const cycle = level.patterns[trial.round]
  const length = cycle.length * 2 + (trial.round % cycle.length)
  const sequence = Array.from({ length }, (_, index) => cycle[index % cycle.length])
  const answer = cycle[length % cycle.length]

  function choose(choice: string) {
    setTrials((current) => {
      const active = current[difficulty]
      if (active.choice !== null) return current
      const hits = active.hits + Number(choice === answer)
      return { ...current, [difficulty]: { ...active, attempts: active.attempts + 1, hits, choice } }
    })
  }

  return (
    <fieldset className="reading-question course-exercise">
      <legend>比较低、中、高三档挑战</legend>
      <p>找出展品编号的重复规律，再选下一个字母。难度越高，每组重复的字母越多。做完可以记录自己的专注程度。</p>
      <div className="reading-options" role="group" aria-label="选择挑战难度">
        {levels.map(({ name }) => <button type="button" key={name} aria-pressed={name === difficulty}
          onClick={() => setDifficulty(name)}>{name}难度</button>)}
      </div>
      <p className="flow-sequence">展品编号 <strong>{sequence.join('、')}、{trial.choice ?? '？'}</strong></p>
      <div className="reading-options" role="group" aria-label="选择下一个字母">
        {symbols.map((symbol) => <button type="button" key={symbol} aria-pressed={trial.choice === symbol}
          disabled={trial.choice !== null} onClick={() => choose(symbol)}>{symbol}</button>)}
        <button type="button" disabled={trial.choice === null} onClick={() => setTrials((current) => {
          const active = current[difficulty]
          return { ...current, [difficulty]: { ...active, round: (active.round + 1) % level.patterns.length, choice: null } }
        })}>下一题</button>
      </div>
      <p role="status">{trial.choice !== null && <>
        {trial.choice === answer ? '答对了。' : `你选择了 ${trial.choice}，这一题应补 ${answer}。`}
        {cycle.split('').join('、')} 是循环重复的一组。
      </>}</p>
      <div className="content-table">
        <table aria-label="各档挑战记录">
          <thead><tr><th scope="col">难度</th><th scope="col">正确数 / 尝试数</th><th scope="col">成功率</th><th scope="col">专注自评</th></tr></thead>
          <tbody>{levels.map(({ name }) => {
            const record = trials[name]
            return <tr key={name}>
              <th scope="row">{name}</th>
              <td>{record.hits} / {record.attempts}</td>
              <td>{record.attempts ? `${Math.round(record.hits / record.attempts * 100)}%` : '—'}</td>
              <td><select aria-label={`${name}难度专注自评`} disabled={!record.attempts} value={record.focus} onChange={(event) => {
                const focus = event.currentTarget.value
                setTrials((current) => ({ ...current, [name]: { ...current[name], focus } }))
              }}>
                <option value="">选择程度</option>
                <option>容易分心</option>
                <option>比较专注</option>
                <option>非常专注</option>
              </select></td>
            </tr>
          })}</tbody>
        </table>
      </div>
      {levels.some(({ name }) => trials[name].attempts) && <ExperimentSave lesson="C03-L06" title={'心流条件对照'} fields={Object.fromEntries(levels.filter(({ name }) => trials[name].attempts).map(({ name }) =>
        [`${name}难度`, `${trials[name].hits} / ${trials[name].attempts} 题正确${trials[name].focus ? ' · ' + trials[name].focus : ''}`]))} />}
    </fieldset>
  )
}
