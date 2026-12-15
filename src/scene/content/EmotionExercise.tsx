import { useState } from 'react'
import { ExperimentSave } from './ExperimentSave'

const feelings = ['紧张', '好奇', '挫败', '失望', '释然']
const scenarios = [
  {
    title: '停在机关门前',
    context: '你尝试开启展馆的最后一道机关门，没能成功。门边亮起一条新线索，你可以留在原地再试一次。',
    reflection: '想一想，新线索让你看到了下一步的机会，还是让你更担心自己解不开？',
  },
  {
    title: '回到上一展厅',
    context: '你尝试开启同一道机关门，没能成功。系统把你送回上一展厅，刚完成的三项操作需要重做。',
    reflection: '想一想，重做的时间、之前的努力和你对下一次尝试的把握，哪一点最影响你的感受？',
  },
]

function EmotionCard({ scenario }: { scenario: typeof scenarios[number] }) {
  const [selected, setSelected] = useState<string[]>([])
  return (
    <fieldset className="reading-question">
      <legend>{scenario.title}</legend>
      <p>{scenario.context}</p>
      <div className="reading-options">
        {feelings.map((feeling) => <button key={feeling} type="button" aria-pressed={selected.includes(feeling)}
          onClick={() => setSelected((current) => current.includes(feeling)
            ? current.filter((item) => item !== feeling)
            : [...current, feeling])}>{feeling}</button>)}
      </div>
      <p role="status">{selected.length > 0 && <>你选择了{selected.join('、')}。{scenario.reflection}</>}</p>
      {selected.length > 0 && <ExperimentSave lesson="C03-L03" title={scenario.title} fields={{ 选择的感受: selected.join('、'), 反思: scenario.reflection }} />}
    </fieldset>
  )
}

export function EmotionExercise() {
  return (
    <section aria-labelledby="emotion-exercise">
      <h3 id="emotion-exercise">同一次失败，两种情境</h3>
      <p>分别想象下面的情境，选出你可能感受到的情绪。每张卡可以多选。</p>
      {scenarios.map((scenario) => <EmotionCard key={scenario.title} scenario={scenario} />)}
    </section>
  )
}
