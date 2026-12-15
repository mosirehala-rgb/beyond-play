import { useState } from 'react'
import { ExperimentSave } from './ExperimentSave'

const designFactors = ['门框灯随倒计时闪动', '门边说明写明如何延长时间']
const observations = ['甲在门前停了 8 秒', '乙读完说明后按了一次续时键']
const reports = [
  {
    title: '玩家甲',
    quote: '“我找得到门，但一直担心它突然关上。”',
    behavior: observations[0],
    explanation: '甲的自述提供了紧张的线索。倒计时灯可能增加紧迫感，停留记录可以帮助回看他何时犹豫。',
  },
  {
    title: '玩家乙',
    quote: '“我知道怎样让门保持开启，走过去很从容。”',
    behavior: observations[1],
    explanation: '乙报告了从容和控制感。倒计时灯可以配合说明传达可用时间，按键记录可以核对他是否尝试续时。',
  },
]

function ExperienceCard({ report }: { report: typeof reports[number] }) {
  const [selected, setSelected] = useState<string[]>([])
  const [checked, setChecked] = useState(false)
  const hasDesign = designFactors.some((factor) => selected.includes(factor))
  const hasBehavior = selected.includes(report.behavior)
  const otherBehavior = selected.some((item) => observations.includes(item) && item !== report.behavior)

  function toggle(item: string) {
    setSelected((current) => current.includes(item) ? current.filter((value) => value !== item) : [...current, item])
    setChecked(false)
  }

  return (
    <fieldset className="reading-question course-exercise">
      <legend>{report.title}</legend>
      <p><strong>体验自述</strong> {report.quote}</p>
      <div role="group" aria-label="设计因素">
        <h4>设计因素</h4>
        <div className="reading-options">{designFactors.map((item) =>
          <button key={item} type="button" aria-pressed={selected.includes(item)} onClick={() => toggle(item)}>{item}</button>)}</div>
      </div>
      <div role="group" aria-label="行为记录">
        <h4>行为记录</h4>
        <div className="reading-options">{observations.map((item) =>
          <button key={item} type="button" aria-pressed={selected.includes(item)} onClick={() => toggle(item)}>{item}</button>)}</div>
      </div>
      <div className="reading-options course-compare-actions">
        <button type="button" disabled={!selected.length || checked} onClick={() => setChecked(true)}>查看关联反馈</button>
      </div>
      <p role="status">{checked && (hasDesign && hasBehavior && !otherBehavior
        ? report.explanation
        : '请为这条自述选出可能相关的设计因素，再对照说话者的行为记录。')}</p>
      {checked && <ExperimentSave lesson="C04-L01" title={'体验证据辨析 · ' + report.title} fields={{ 选择的线索: selected.join('、'), 反馈: hasDesign && hasBehavior && !otherBehavior ? report.explanation : '请回看说话者的行为记录。' }} />}
    </fieldset>
  )
}

export function ExperienceEvidenceExercise() {
  return (
    <section aria-labelledby="experience-evidence-exercise">
      <h3 id="experience-evidence-exercise">同一道门，两种体验</h3>
      <p>为每条体验自述选出相关的设计线索和行为记录。一个设计因素可以关联两条体验。</p>
      {reports.map((report) => <ExperienceCard key={report.title} report={report} />)}
    </section>
  )
}
