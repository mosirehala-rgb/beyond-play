import { useViewState } from '../../viewHistory'
import { ExperimentSave } from './ExperimentSave'

const loopSteps = ['购买种子', '种植', '收获', '出售']
const shuffledSteps = [2, 0, 3, 1]

export function CoreLoopExercise() {
  const [order, setOrder] = useViewState<number[]>('CoreLoopExercise.setOrder', [])
  const complete = order.length === loopSteps.length
  const correct = order.every((step, index) => step === index)
  return (
    <fieldset className="reading-question">
      <legend>拼接种植循环</legend>
      <p>从花钱买种子开始，按顺序选择四张行动卡。</p>
      <div className="reading-options">
        {shuffledSteps.map((step) => <button type="button" key={step} disabled={order.includes(step)}
          onClick={() => setOrder((current) => current.includes(step) ? current : [...current, step])}>{loopSteps[step]}</button>)}
        <button type="button" disabled={!order.length} onClick={() => setOrder([])}>重新排列</button>
      </div>
      <p role="status">
        {order.map((step) => loopSteps[step]).join(' → ')}
        {complete && (correct ? ' → 再购买种子。出售所得可以投入下一轮，循环由此闭合。' : '。再想想，哪一步需要用到上一张卡的产出？')}
      </p>
      {complete && <ExperimentSave lesson="C02-L02" title={'拼接种植循环'} fields={{ 行动顺序: order.map((step) => loopSteps[step]).join(' → '), 结果: correct ? '循环闭合' : '顺序有误' }} />}
    </fieldset>
  )
}
