import { useViewState } from '../../viewHistory'
import { BlockRange } from '../../ui/BlockRange'
import { ExperimentSave } from './ExperimentSave'

const takeoffOffsets = [0, 0.12, 0.26, 0.4, 0.56]
const airTime = 0.85
const platformWidth = 1.2
const trackLength = 7.5
type Group = 'A' | 'B'
type Trial = { speed: number; gap: number; landed: number; short: number; overshot: number }

function simulate(speed: number, gap: number): Trial {
  let short = 0
  let overshot = 0
  for (const offset of takeoffOffsets) {
    const landing = Math.round((speed * airTime - offset) * 1000) / 1000
    if (landing < gap) short += 1
    else if (landing > gap + platformWidth) overshot += 1
  }
  return { speed, gap, short, overshot, landed: takeoffOffsets.length - short - overshot }
}

export function ChallengeExercise() {
  const [speed, setSpeed] = useViewState('ChallengeExercise.setSpeed', 4)
  const [gap, setGap] = useViewState('ChallengeExercise.setGap', 2.5)
  const [trials, setTrials] = useViewState<Partial<Record<Group, Trial>>>('ChallengeExercise.setTrials', {})
  const [lastGroup, setLastGroup] = useViewState<Group | null>('ChallengeExercise.setLastGroup', null)
  const last = lastGroup ? trials[lastGroup] : undefined

  function run(group: Group) {
    setTrials((current) => ({ ...current, [group]: simulate(speed, gap) }))
    setLastGroup(group)
  }

  return (
    <fieldset className="reading-question course-exercise">
      <legend>跳跃难度对照</legend>
      <p>记录 A 组，改动一个参数再记录 B 组。两组使用相同的 5 个模拟起跳点。</p>
      <div className="exercise-settings">
        <label>向前速度 <span>{speed} 米/秒</span>
          <BlockRange min={2} max={6} step={0.25} value={speed} onChange={(event) => setSpeed(event.currentTarget.valueAsNumber)} />
        </label>
        <label>平台间距 <span>{gap} 米</span>
          <BlockRange min={1} max={5} step={0.25} value={gap} onChange={(event) => setGap(event.currentTarget.valueAsNumber)} />
        </label>
      </div>
      <div className="challenge-track" aria-hidden="true">
        <span className="challenge-platform" style={{ width: `${100 / trackLength}%` }} />
        <span className="challenge-platform" style={{ left: `${(1 + gap) / trackLength * 100}%`, width: `${platformWidth / trackLength * 100}%` }} />
      </div>
      <div className="reading-options">
        <button type="button" onClick={() => run('A')}>记录为 A 组</button>
        <button type="button" onClick={() => run('B')}>记录为 B 组</button>
      </div>
      {last && <div className="content-table">
        <table aria-label="跳跃模拟结果">
          <thead><tr><th scope="col">组别</th><th scope="col">速度（米/秒）</th><th scope="col">间距（米）</th>
            <th scope="col">成功率</th><th scope="col">需重试</th></tr></thead>
          <tbody>{(['A', 'B'] as const).map((group) => {
            const trial = trials[group]
            return trial && <tr key={group}><th scope="row">{group}</th><td>{trial.speed}</td><td>{trial.gap}</td>
              <td>{trial.landed / takeoffOffsets.length * 100}%</td><td>{trial.short + trial.overshot} 次</td></tr>
          })}</tbody>
        </table>
      </div>}
      <p role="status">{last && `已记录 ${lastGroup} 组。${last.landed} 次落地，${last.short} 次未跳到平台，${last.overshot} 次越过平台。`}</p>
      {last && <ExperimentSave lesson="C02-L03" title={'比较挑战参数'} fields={Object.fromEntries(Object.entries(trials).map(([group, trial]) =>
        [`${group} 组`, `速度 ${trial.speed} 米/秒，间距 ${trial.gap} 米，落地 ${trial.landed} 次，未跳到平台 ${trial.short} 次，越过 ${trial.overshot} 次`]))} />}
    </fieldset>
  )
}
