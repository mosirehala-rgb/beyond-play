import { useState } from 'react'
import { getLesson, type LessonId } from '../../content/knowledge'
import { getPractice, savePractice, worksheetId } from '../../content/learningArchive'
import { ExperimentSave, usePracticeSource } from './ExperimentSave'
import { LessonLink } from './FocusLinks'

const worksheets: Partial<Record<LessonId, readonly string[]>> = {
  'C00-L01': ['希望玩家获得的体验', '一条帮助实现该体验的规则'],
  'C00-L02': ['我的学习目标', '先学什么及原因', '接着学什么及原因', '最后如何应用'],
  'C05-L02': ['两句游戏概念', '第一条设计支柱', '第二条设计支柱', '第三条设计支柱'],
  'C05-L03': ['游戏概述', '目标', '玩家操作', '初始状态', '循环与更新顺序', '结束条件', '反馈', '测试方法'],
  'C05-L05': ['测试问题', '五分钟内的任务', '行为和错误记录', '验证理解的问题'],
  'C05-L06': ['V1 的观察与证据', '原因假设', 'V2 的改动', '比较指标', '下一步验证'],
  'C06-L01': ['博物馆参观活动及借用的游戏元素', '独立严肃游戏及其目标与规则'],
  'C06-L02': ['新手遇到的困难', '功能一及依据', '功能二及依据', '功能三及依据'],
  'C06-L03': ['现实目标', '游戏目标', '核心机制', '评价方法'],
  'C06-L04': ['D1 项目目标', 'D2 目标行为', 'D3 用户需求', 'D4 活动循环', 'D5 趣味体验', 'D6 实施工具'],
  'C06-L05': ['评价问题与目标指标', '比较条件及测量方法', '结果解释的限制'],
  'C06-L06': ['风险一与受影响的用户', '风险二与受影响的用户', '替代方案及其学习支持'],
}

const choices: Partial<Record<LessonId, { title: string; items: [string, string][] }>> = {
  'C06-L01': { title: '先判断参观活动的形式', items: [
    ['给参观路线加探索任务', '原有参观仍是主要活动，探索和反馈是借用的游戏设计元素。'],
    ['让玩家按规则修复虚拟文物', '修复决策形成独立游戏循环，面向学习目标时可作为严肃游戏。'],
  ] },
  'C06-L02': { title: '为找不到学习方向的新手选一个起点', items: [
    ['累计登录积分', '可记录回访。积分还需对应有意义的任务，否则用户仍不知道下一步学什么。'],
    ['可选的入门任务与进度反馈', '让用户了解可做的第一步，并保留选择权。用新任务检验用户是否理解所学。'],
    ['公开进度排名', '可能支持自愿比较，也可能增加挫败感。先检查公开范围与退出方式。'],
  ] },
  'C06-L06': { title: '比较两条签到规则', items: [
    ['断签后降级并公开排名', '中断会带来损失压力。公开成绩涉及隐私，固定签到对时间安排不同的人也有不同成本。'],
    ['保留成果、允许暂停和自选目标', '用户可以继续从原处学习，也可以选择是否分享，进度仍能帮助回顾。'],
  ] },
}

export const hasAppliedWorksheet = (id: LessonId) => Boolean(worksheets[id]) || id === 'C05-L01' || id === 'C04-L07'

function Choices({ activity }: { activity: NonNullable<(typeof choices)[LessonId]> }) {
  const [selected, select] = useState<number>()
  return <fieldset className="reading-question">
    <legend>{activity.title}</legend>
    <div className="reading-options">
      {activity.items.map(([label], index) => <button type="button" key={label} aria-pressed={index === selected}
        onClick={() => select(index)}>{label}</button>)}
    </div>
    <p role="status">{selected !== undefined && activity.items[selected][1]}</p>
  </fieldset>
}

function CampPrototype() {
  const [rounds, setRounds] = useState<{ action: string; before: number; delta: number; afterAction: number; after: number }[]>([])
  const stock = rounds.at(-1)?.after ?? 6
  const finished = stock < 0 || rounds.length === 3
  function play(action: string, delta: number) {
    setRounds((current) => {
      const before = current.at(-1)?.after ?? 6
      if (before < 0 || current.length === 3) return current
      const afterAction = before + delta
      return [...current, { action, before, delta, afterAction, after: afterAction < 0 ? afterAction : afterAction - 2 }]
    })
  }
  return <fieldset className="reading-question course-exercise">
    <legend>运行三轮营地原型</legend>
    <p>初始粮食 6。每轮先采集或建设，剩余粮食再扣除居民消耗 2。库存一旦为负，本局结束。</p>
    <p role="status">第 {rounds.length} / 3 轮 · 粮食 {stock}{stock < 0 ? ' · 库存不足' : finished ? ' · 已完成' : ''}</p>
    <div className="reading-options">
      <button type="button" disabled={finished} onClick={() => play('采集', 3)}>采集（+3）</button>
      <button type="button" disabled={finished} onClick={() => play('建设', -2)}>建设（−2）</button>
      <button type="button" disabled={!rounds.length} onClick={() => setRounds([])}>重置</button>
    </div>
    {rounds.length > 0 && <ol>
      {rounds.map(({ action, before, delta, afterAction, after }, index) => <li key={index}>
        {action}前 {before} → {delta > 0 ? '+' : '−'}{Math.abs(delta)} 后为 {afterAction}
        {afterAction >= 0 && ` → 居民消耗后为 ${after}`}
      </li>)}
    </ol>}
    <p>按「采集、建设、采集」操作，核对三轮库存是否为 7、3、4。再试试连续建设，看看失败在哪次更新发生。</p>
    {rounds.length > 0 && <ExperimentSave lesson="C05-L04" title="三轮营地原型" fields={{
      粮食: String(stock), 运行状态: stock < 0 ? '库存不足' : finished ? '已完成三轮' : '运行中',
      回合: rounds.map(({ action, before, afterAction, after }, index) =>
        `第 ${index + 1} 轮 ${action}，${before} → ${afterAction}${afterAction >= 0 ? ' → ' + after : ''}`).join('\n'),
    }} />}
  </fieldset>
}

function EvaluationComparison() {
  const [compare, setCompare] = useState(false)
  return <fieldset className="reading-question">
    <legend>比较两组前后测</legend>
    <p>这组教学数据是模拟记录。先算各组的成绩增量，再比较两组。</p>
    <div className="content-table">
      <table>
        <thead><tr>{['组别', '样本量', '前测', '后测', '完成率', ...(compare ? ['增量'] : [])]
          .map((label) => <th key={label} scope="col">{label}</th>)}</tr></thead>
        <tbody>{[{ group: 'A', post: 75, completion: '80%' }, { group: 'B', post: 78, completion: '95%' }]
          .map(({ group, post, completion }) => <tr key={group}><th scope="row">{group}</th><td>20</td><td>60</td>
            <td>{post}</td><td>{completion}</td>{compare && <td>{post - 60}</td>}</tr>)}</tbody>
      </table>
    </div>
    <div className="reading-options"><button type="button" aria-pressed={compare} onClick={() => setCompare(!compare)}>
      {compare ? '隐藏增量' : '比较成绩增量'}
    </button></div>
    <p role="status">{compare && 'B 组比 A 组多提高 3 分。还需要个体数据、方差及分组方式，才能判断差异的意义。'}</p>
  </fieldset>
}

export function AppliedExercise({ id }: { id: LessonId }) {
  const key = worksheetId(id)
  const [draft, update] = useState(() => getPractice(key)?.fields ?? {})
  const [status, setStatus] = useState('')
  const from = usePracticeSource()
  if (id === 'C05-L04') return <CampPrototype />
  const fields = worksheets[id]
  const lesson = getLesson(id)
  if (!fields || !lesson) return null
  const choice = choices[id]
  return <>
    {choice && <Choices activity={choice} />}
    {id === 'C06-L05' && <EvaluationComparison />}
    <form onSubmit={(event) => {
      event.preventDefault()
      const missing = fields.find((label) => !draft[label]?.trim())
      if (missing) {
        setStatus(`请填写「${missing}」。`)
        return
      }
      const saved = savePractice({ id: key, lessonId: id, kind: 'worksheet', title: lesson.title + ' · 应用练习',
        from, fields: Object.fromEntries(fields.map((label) => [label, draft[label].trim()])) })
      setStatus(saved ? '已保存到当前浏览器，可在手账中回看。' : '当前浏览器无法保存，填写内容仍可在本页编辑。')
    }}>
      <fieldset className="reading-question course-exercise">
        <legend>应用练习</legend>
        <p>{lesson.practice.prompt}</p>
        {id === 'C05-L02' && <p>可沿用 <LessonLink id="C05-L01" /> 保存的设计问题。</p>}
        {id === 'C05-L06' && <p>沿用 <LessonLink id="C05-L05" /> 的测试方案。有实际观察时再填写结果，模拟数据应注明。</p>}
        <div className="course-report-fields">
          {fields.map((label) => <label key={label}>{label}
            <textarea rows={2} required value={draft[label] ?? ''} onChange={(event) => {
              const value = event.currentTarget.value
              update((current) => ({ ...current, [label]: value }))
              setStatus('')
            }} />
          </label>)}
        </div>
        <div className="reading-options course-compare-actions"><button type="submit">保存练习</button></div>
        <p role="status">{status}</p>
      </fieldset>
    </form>
  </>
}
