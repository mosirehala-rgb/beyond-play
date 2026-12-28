import { useCallback, useEffect, useRef, useState } from 'react'
import { ExperimentSave } from './ExperimentSave'

const openingOrder = [0, 3, 1, 4, 2]
const groups = ['A', 'B'] as const
type Group = typeof groups[number]
type Round = { group: Group; seconds: number; slots: number; started: number }
type Result = { seconds: number; slots: number; column: number | null; outcome: string; time: number; experience: string }

export function MdaPlacementExercise() {
  const [seconds, setSeconds] = useState(6)
  const [slots, setSlots] = useState(3)
  const [round, setRound] = useState<Round | null>(null)
  const [results, setResults] = useState<Partial<Record<Group, Result>>>({})
  const [lastGroup, setLastGroup] = useState<Group | null>(null)
  const playing = useRef<Round | null>(null)
  const firstColumn = useRef<HTMLButtonElement>(null)
  const last = lastGroup ? results[lastGroup] : undefined
  const openColumns = openingOrder.slice(0, round?.slots ?? slots)

  function start(group: Group) {
    if (playing.current) return
    const trial = { group, seconds, slots, started: performance.now() }
    playing.current = trial
    setRound(trial)
    setLastGroup(null)
  }

  const finish = useCallback((column: number | null) => {
    const trial = playing.current
    if (!trial) return
    playing.current = null
    const time = (performance.now() - trial.started) / 1000
    const chosen = time >= trial.seconds ? null : column
    const outcome = chosen === null ? '超时' : openingOrder.slice(0, trial.slots).includes(chosen) ? '成功放置' : '该列已占用'
    setResults((current) => ({ ...current, [trial.group]: {
      seconds: trial.seconds, slots: trial.slots, column: chosen, outcome, time: Math.min(time, trial.seconds), experience: '',
    } }))
    setRound(null)
    setLastGroup(trial.group)
  }, [])

  useEffect(() => {
    if (!round) return
    firstColumn.current?.focus()
    const timer = window.setTimeout(() => finish(null), Math.max(0, round.seconds * 1000 - (performance.now() - round.started)))
    return () => window.clearTimeout(timer)
  }, [round, finish])

  return (
    <fieldset className="reading-question course-exercise">
      <legend>改规则，观察落点选择</legend>
      <p>开始后，在方块落到底部前选一列空位。完成 A 组，再改动一个参数试做 B 组。每组结束后记录自己的感受。</p>
      <div className="exercise-settings">
        <label htmlFor="mda-fall-time">下落时间
          <select id="mda-fall-time" value={seconds} disabled={Boolean(round)} onChange={(event) => setSeconds(Number(event.currentTarget.value))}>
            <option value={6}>6 秒</option><option value={4}>4 秒</option><option value={2}>2 秒</option>
          </select>
        </label>
        <label htmlFor="mda-open-slots">可用空位
          <select id="mda-open-slots" value={slots} disabled={Boolean(round)} onChange={(event) => setSlots(Number(event.currentTarget.value))}>
            <option value={2}>2 列</option><option value={3}>3 列</option><option value={4}>4 列</option>
          </select>
        </label>
      </div>
      <div className="reading-options">
        {groups.map((group) => <button type="button" key={group} disabled={Boolean(round)} onClick={() => start(group)}>开始 {group} 组</button>)}
      </div>
      <div className="mda-stage">
        <div className="mda-drop-track" aria-hidden="true">
          {round && <span className="mda-piece" style={{ animationDuration: `${round.seconds}s` }} />}
        </div>
        <div className="reading-options mda-columns" aria-label="选择落点" role="group">
          {Array.from({ length: openingOrder.length }, (_, column) => {
            const open = openColumns.includes(column)
            return <button type="button" key={column} ref={column === 0 ? firstColumn : undefined} disabled={!round}
              onClick={() => finish(column)} data-open={open} aria-label={`第 ${column + 1} 列${open ? '空位' : '已占用'}`}>
              <span>第 {column + 1} 列</span><span>{open ? '空位' : '已占用'}</span>
            </button>
          })}
        </div>
      </div>
      <p role="status">{round ? `${round.group} 组已开始。请在 ${round.seconds} 秒内选择落点。`
        : last ? `${lastGroup} 组：${last.outcome}。` : '选择 A 组或 B 组开始。'}</p>
      {(results.A || results.B) && <div className="content-table">
        <table aria-label="落点选择记录">
          <thead><tr><th scope="col">组别</th><th scope="col">机制</th><th scope="col">动态记录</th><th scope="col">体验自评</th></tr></thead>
          <tbody>{groups.map((group) => {
            const result = results[group]
            return result && <tr key={group}>
              <th scope="row">{group}</th><td>{result.seconds} 秒，{result.slots} 列空位</td>
              <td>{result.column === null ? '未选列' : `选第 ${result.column + 1} 列`}，{result.time.toFixed(1)} 秒，{result.outcome}</td>
              <td><select aria-label={`${group} 组体验自评`} value={result.experience} onChange={(event) => {
                const experience = event.currentTarget.value
                setResults((current) => ({ ...current, [group]: { ...result, experience } }))
              }}>
                <option value="">选择感受</option><option>从容</option><option>紧张</option><option>挫败</option><option>有掌控感</option><option>其他</option>
              </select></td>
            </tr>
          })}</tbody>
        </table>
      </div>}
      {last && !round && <ExperimentSave lesson="C02-L06" title={'方块放置与 MDA'} fields={Object.fromEntries(Object.entries(results).map(([group, result]) =>
        [`${group} 组`, `限时 ${result.seconds} 秒，开放 ${result.slots} 列，${result.column === null ? '未选列' : '选第 ' + (result.column + 1) + ' 列'}，${result.time.toFixed(1)} 秒，${result.outcome}${result.experience ? ' · ' + result.experience : ''}`]))} />}
    </fieldset>
  )
}
