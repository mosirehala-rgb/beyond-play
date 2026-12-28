import { useViewState } from '../../viewHistory'
import { BlockRange } from '../../ui/BlockRange'
import { ExperimentSave } from './ExperimentSave'

const initialStock = 20
const rounds = 5

function simulate(production: number, demand: number) {
  let stock = initialStock
  return Array.from({ length: rounds }, (_, index) => {
    const opening = stock
    stock += production
    const consumed = Math.min(stock, demand)
    stock -= consumed
    return { round: index + 1, opening, consumed, shortage: demand - consumed, closing: stock }
  })
}

export function ResourceFlowExercise() {
  const [production, setProduction] = useViewState('ResourceFlowExercise.setProduction', 8)
  const [demand, setDemand] = useViewState('ResourceFlowExercise.setDemand', 5)
  const results = simulate(production, demand)
  const totalShortage = results.reduce((total, row) => total + row.shortage, 0)

  return (
    <fieldset className="reading-question course-exercise">
      <legend>资源流模拟</legend>
      <p>初始库存为 {initialStock}。每轮先加入产出，再消耗资源。库存不足时只扣除可用数量，并记录缺口。</p>
      <div className="exercise-settings">
        <label htmlFor="resource-production">每轮产出
          <span aria-hidden="true">{production} 单位</span>
          <BlockRange id="resource-production" min={0} max={20} value={production}
            aria-valuetext={`${production} 单位`}
            onChange={(event) => setProduction(event.currentTarget.valueAsNumber)} />
        </label>
        <label htmlFor="resource-demand">每轮计划消耗
          <span aria-hidden="true">{demand} 单位</span>
          <BlockRange id="resource-demand" min={0} max={20} value={demand}
            aria-valuetext={`${demand} 单位`}
            onChange={(event) => setDemand(event.currentTarget.valueAsNumber)} />
        </label>
      </div>
      <div className="content-table resource-flow-results">
        <table aria-label="五轮库存变化">
          <thead><tr><th scope="col">轮次</th><th scope="col">轮初库存</th><th scope="col">产出</th>
            <th scope="col">实际消耗</th><th scope="col">轮末库存</th><th scope="col">短缺</th></tr></thead>
          <tbody>{results.map(({ round, opening, consumed, shortage, closing }) => (
            <tr key={round}><th scope="row">第 {round} 轮</th><td>{opening}</td><td>{production}</td>
              <td>{consumed}</td><td>{closing}</td><td>{shortage > 0 ? <strong>{shortage}</strong> : 0}</td></tr>
          ))}</tbody>
        </table>
      </div>
      <p role="status">五轮后库存 {results[rounds - 1].closing} 单位，累计短缺 {totalShortage} 单位。</p>
      <ExperimentSave lesson="C02-L05" title={'资源流动模拟'} fields={{ 每轮产出: String(production), 每轮计划消耗: String(demand),
        五轮后库存: String(results[rounds - 1].closing), 累计短缺: String(totalShortage),
        各轮库存: results.map((row) => row.closing).join(' → ') }} />
    </fieldset>
  )
}
