import { flushSync } from 'react-dom'
import { useDisclosure } from '../../ui/disclosure'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { FavoriteIcon } from './ArchiveControls'
import { ExperimentSave } from './ExperimentSave'

const repairs = [
  ['label', '添加收藏标签'],
  ['keys', '分开冲突键位'],
  ['feedback', '显示操作反馈'],
  ['retry', '提供失败重试'],
  ['undo', '允许取消收藏'],
] as const
type Repair = typeof repairs[number][0]
type SaveRequest = { phase: 'pending' | 'success' | 'failure'; intendedSaved: boolean }

const initialRepairs: Record<Repair, boolean> = {
  label: false, keys: false, feedback: false, retry: false, undo: false,
}

export function InterfaceRepairExercise() {
  const [fixed, setFixed] = useState(initialRepairs)
  const [outcome, setOutcome] = useState('success')
  const [saved, setSaved] = useState(false)
  const [details, setDetails] = useState(false)
  const [request, setRequest] = useState<SaveRequest | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const pending = request?.phase === 'pending'
  const detailKey = fixed.keys ? 'I' : 'E'
  const status = pending ? (request.intendedSaved ? '正在收藏…' : '正在取消收藏…')
    : request?.phase === 'failure' ? (request.intendedSaved ? '收藏失败。' : '取消收藏失败。')
      : request?.phase === 'success' ? (request.intendedSaved ? '收藏成功。' : '已取消收藏。') : '等待操作。'

  useEffect(() => () => window.clearTimeout(timer.current), [])

  function changeSaved(intendedSaved: boolean) {
    if (timer.current !== undefined || intendedSaved === saved) return
    setRequest({ phase: 'pending', intendedSaved })
    timer.current = window.setTimeout(() => {
      if (outcome === 'success') setSaved(intendedSaved)
      setRequest({ phase: outcome === 'success' ? 'success' : 'failure', intendedSaved })
      timer.current = undefined
    }, 380)
  }

  const disclose = useDisclosure()
  const preview = useRef<HTMLElement>(null)
  function toggleDetails() {
    if (preview.current) disclose(preview.current, !details, () => flushSync(() => setDetails(!details)))
  }

  function tryKey(event: KeyboardEvent<HTMLElement>) {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
    const key = event.key.toUpperCase()
    if (key !== 'E' && key !== detailKey) return
    event.preventDefault()
    if (key === 'E' && (!saved || fixed.undo)) changeSaved(!saved)
    if (key === detailKey) toggleDetails()
  }

  function reset() {
    window.clearTimeout(timer.current)
    timer.current = undefined
    setFixed(initialRepairs)
    setOutcome('success')
    setSaved(false)
    setDetails(false)
    setRequest(null)
  }

  return (
    <fieldset className="reading-question course-exercise">
      <legend>修复知识卡片的收藏界面</legend>
      <p>先试用爱心按钮，或聚焦预览后按 E。添加修复项，再用成功或失败的模拟结果检验操作。</p>
      <div className="course-compare-options" role="group" aria-label="选择修复项">
        {repairs.map(([id, label]) => <label key={id} className="feedback-sound">
          <input type="checkbox" checked={fixed[id]}
            onChange={(event) => setFixed({ ...fixed, [id]: event.currentTarget.checked })} />{label}
        </label>)}
      </div>
      <div className="exercise-settings">
        <label>模拟请求结果
          <select value={outcome} disabled={pending} onChange={(event) => setOutcome(event.currentTarget.value)}>
            <option value="success">成功</option>
            <option value="failure">失败</option>
          </select>
        </label>
      </div>
      <section ref={preview} className="course-interface-preview" aria-label="收藏界面预览" tabIndex={0} onKeyDown={tryKey}>
        <h4>正反馈循环</h4>
        <p>快捷键 E {fixed.undo ? '切换收藏状态' : '收藏'} · {detailKey} 打开或关闭详情</p>
        <div className="reading-options">
          <button type="button" className="favorite-heart-button" aria-label={fixed.label ? '收藏知识' : '爱心按钮（收藏知识）'}
            aria-pressed={saved} aria-keyshortcuts="E" disabled={pending || (saved && !fixed.undo)} onClick={() => changeSaved(!saved)}>
            <FavoriteIcon filled={saved} />
          </button>
          {fixed.label && <span>{saved ? '已收藏' : '收藏知识'}</span>}
          <button type="button" aria-expanded={details} aria-keyshortcuts={detailKey}
            data-click-sound="custom" onClick={toggleDetails}>{details ? '关闭详情' : '打开详情'}</button>
          {fixed.retry && request?.phase === 'failure' && <button type="button"
            onClick={() => changeSaved(request.intendedSaved)}>重试上次操作</button>}
        </div>
        {details && <p>变化通过回路被放大时，系统中的差异可能逐轮扩大。</p>}
        {fixed.feedback && <p>{status}</p>}
      </section>
      <p role="status">实验记录 {status} 卡片当前{saved ? '已收藏' : '未收藏'}。{details ? '详情已打开。' : '详情已关闭。'}</p>
      <div className="reading-options course-compare-actions"><button type="button" onClick={reset}>重置演示</button></div>
      {request && !pending && <ExperimentSave lesson="C04-L05" title={'修复交互界面'} fields={{ 已启用的修复: repairs.filter(([id]) => fixed[id]).map(([, label]) => label).join('、') || '无', 操作结果: status }} />}
    </fieldset>
  )
}
