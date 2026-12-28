import { useRef, useState, type KeyboardEvent } from 'react'
import { ExperimentSave } from './ExperimentSave'
import cueSound from '../../opening/switch-click.wav'
import { playMechanicalSound, useSoundEffects } from '../../soundEffects'

const options = [
  ['color', '颜色提示'],
  ['shape', '形状提示'],
  ['text', '文字提示'],
  ['keyboard', '启用方向键导航'],
  ['sound', '开启提示音'],
  ['grayscale', '查看灰度'],
] as const

const initialSettings = {
  color: true, shape: false, text: false, keyboard: false, sound: false, grayscale: false,
}

export function AccessibilityExercise() {
  const [settings, setSettings] = useState(initialSettings)
  const [open, setOpen] = useState(false)
  const [feedback, setFeedback] = useState('')
  const switchButton = useRef<HTMLButtonElement>(null)
  const passageButton = useRef<HTMLButtonElement>(null)
  const audio = useRef<HTMLAudioElement>(null)
  const enabled = useSoundEffects()

  function operateSwitch() {
    setOpen(!open)
    setFeedback('')
    if (settings.sound && !open) playMechanicalSound(audio.current)
  }

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    if (!settings.keyboard || event.ctrlKey || event.metaKey || event.altKey) return
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const button = event.key === 'ArrowLeft' ? switchButton : passageButton
    button.current?.focus()
  }

  return (
    <fieldset className="reading-question course-exercise">
      <legend>让开门提示可以通过多种方式感知</legend>
      <p>切换机关，确认门是否开启，再尝试通过。改变提示方式后，用同样的操作比较体验。</p>
      <div className="course-compare-options" role="group" aria-label="选择提示与导航方式">
        {options.map(([id, label]) => <label key={id} className="feedback-sound">
          <input type="checkbox" checked={settings[id]} onChange={(event) => {
            const enabled = event.currentTarget.checked
            setSettings((current) => ({ ...current, [id]: enabled }))
            setFeedback('')
          }} />{label}
        </label>)}
      </div>
      <div className="course-door-preview" role="group" aria-label="门与机关演示" onKeyDown={navigate}>
        <div className="course-door-cue" data-gray={settings.grayscale} role="img" aria-label={open ? '门已开启' : '门已关闭'}>
          <span className="course-door-icon" data-open={open} data-color={settings.color} data-shape={settings.shape} aria-hidden="true" />
          {settings.text && <strong aria-hidden="true">{open ? '门已开启' : '门已关闭'}</strong>}
        </div>
        <div className="reading-options" role="group" aria-label="操作机关">
          <button ref={switchButton} type="button" data-click-sound={settings.sound && !open ? 'custom' : undefined}
            onClick={operateSwitch}>切换门状态</button>
          <button ref={passageButton} type="button" onClick={() =>
            setFeedback(open ? '已通过这扇门，任务完成。' : '门仍关闭，请先启动机关。')}>尝试通过</button>
        </div>
        {settings.keyboard && <p>聚焦任一操作后，左方向键回到机关，右方向键到「尝试通过」，Enter 确认。</p>}
      </div>
      <details>
        <summary>读取状态文字</summary>
        <p>{open ? '门已开启，可以通过。' : '门已关闭，请启动机关。'}</p>
      </details>
      <p role="status">{feedback}</p>
      {settings.grayscale && <p>灰度只用于检查提示是否依赖颜色。试着加上形状或文字，再判断门的状态。</p>}
      {settings.sound && !enabled && <p>网站音效已关闭。</p>}
      <audio ref={audio} src={cueSound} preload="metadata" muted={!enabled} />
      {feedback && <ExperimentSave lesson="C04-L06" title={'比较无障碍提示'} fields={{ 结果: feedback,
        已启用设置: options.filter(([id]) => settings[id]).map(([, label]) => label).join('、') || '无' }} />}
    </fieldset>
  )
}
