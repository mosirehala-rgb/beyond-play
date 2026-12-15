import { useState } from 'react'
import { ExperimentSave } from './ExperimentSave'

const steps = ['查看任务单', '领取空盒', '放入标本', '贴上标签', '扫描编号', '归还工具']
const actionOrder = [4, 1, 5, 0, 3, 2]
const versions = ['A', 'B'] as const
type Version = typeof versions[number]
type Run = { step: number; errors: number; lastIncorrect: boolean; effort: string }

function newRuns(): Record<Version, Run> {
  const empty = { step: 0, errors: 0, lastIncorrect: false, effort: '' }
  return { A: { ...empty }, B: { ...empty } }
}

export function InstructionExercise() {
  const [version, setVersion] = useState<Version>('A')
  const [runs, setRuns] = useState(newRuns)
  const run = runs[version]
  const finished = run.step === steps.length

  function chooseAction(index: number) {
    setRuns((current) => {
      const active = current[version]
      if (active.step >= steps.length) return current
      const next = index === active.step
        ? { ...active, step: active.step + 1, lastIncorrect: false }
        : { ...active, errors: active.errors + 1, lastIncorrect: true }
      return { ...current, [version]: next }
    })
  }

  return (
    <fieldset className="reading-question course-exercise">
      <legend>比较两种指令界面</legend>
      <p>按指令完成标本入库。两版的任务和可选动作相同，完成后记录你觉得有多费力。</p>
      <div className="reading-options">
        <button type="button" aria-pressed={version === 'A'} onClick={() => setVersion('A')}>A 版 · 同时显示六条</button>
        <button type="button" aria-pressed={version === 'B'} onClick={() => setVersion('B')}>B 版 · 只显示当前指令</button>
      </div>
      {!finished && <div role="group" aria-label={`${version} 版指令`}>
        {version === 'A'
          ? <ol className="instruction-list">{steps.map((step, index) =>
            <li key={step} aria-current={index === run.step ? 'step' : undefined}>{step}</li>)}</ol>
          : <p><strong>当前指令：</strong>{steps[run.step]}</p>}
      </div>}
      <p role="status">{finished
        ? `${version} 版已完成，误选 ${run.errors} 次。`
        : `第 ${run.step + 1} 步，共 ${steps.length} 步。${run.lastIncorrect ? '刚才选的动作与当前指令不符。' : ''}误选 ${run.errors} 次。`}</p>
      {!finished && <div className="reading-options" role="group" aria-label="选择动作">
        {actionOrder.map((index) =>
          <button key={steps[index]} type="button" onClick={() => chooseAction(index)}>{steps[index]}</button>)}
      </div>}
      <div className="content-table">
        <table aria-label="两版指令练习记录">
          <thead><tr><th scope="col">版本</th><th scope="col">进度</th><th scope="col">误选次数</th><th scope="col">主观负担</th></tr></thead>
          <tbody>{versions.map((item) => <tr key={item}>
            <th scope="row">{item} 版</th>
            <td>{runs[item].step} / {steps.length}</td>
            <td>{runs[item].errors}</td>
            <td><select aria-label={`${item} 版主观负担`} value={runs[item].effort} disabled={runs[item].step !== steps.length}
              onChange={(event) => {
                const effort = event.currentTarget.value
                setRuns((current) => ({ ...current, [item]: { ...current[item], effort } }))
              }}>
              <option value="">选择负担</option>
              <option>轻松</option>
              <option>适中</option>
              <option>费力</option>
            </select></td>
          </tr>)}</tbody>
        </table>
      </div>
      {runs.A.step === steps.length && runs.B.step === steps.length &&
        <p>对照两版的误选次数和主观负担。先做的一版也会让你更熟悉后一版的任务。</p>}
      <div className="reading-options">
        <button type="button" onClick={() => setRuns(newRuns())} disabled={versions.every((item) => !runs[item].step && !runs[item].errors)}>清空两版记录</button>
      </div>
      {versions.some((item) => runs[item].step || runs[item].errors) && <ExperimentSave lesson="C03-L02" title={'比较新手引导'} fields={Object.fromEntries(versions.filter((item) => runs[item].step || runs[item].errors).map((item) =>
        [`${item} 版`, `完成 ${runs[item].step} / ${steps.length} 步，误选 ${runs[item].errors} 次${runs[item].effort ? ' · ' + runs[item].effort : ''}`]))} />}
    </fieldset>
  )
}
