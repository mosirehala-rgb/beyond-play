import { useRef, useState } from 'react'
import { ExperimentSave } from './ExperimentSave'
import clickSound from '../../opening/switch-click.wav'
import { playMechanicalSound, useSoundEffects } from '../../soundEffects'

const resources = [
  { name: '导览地图', saved: true },
  { name: '值班记录', saved: true },
  { name: '展厅草图', saved: false },
]

export function AudiovisualExercise() {
  const [variant, setVariant] = useState<'A' | 'B'>('A')
  const [selected, setSelected] = useState<number | null>(null)
  const [savedSetup, setSavedSetup] = useState<{ variant: 'A' | 'B'; motion: boolean; sound: boolean } | null>(null)
  const [motion, setMotion] = useState(true)
  const [sound, setSound] = useState(false)
  const audio = useRef<HTMLAudioElement>(null)
  const enabled = useSoundEffects()
  const savedSketch = savedSetup !== null
  const readyToSave = selected !== null && !resources[selected].saved && !savedSketch

  function save() {
    if (!readyToSave) return
    setSavedSetup({ variant, motion, sound: sound && enabled })
    if (sound) playMechanicalSound(audio.current)
  }

  return (
    <fieldset className="reading-question course-exercise">
      <legend>比较两套视听反馈</legend>
      <p>找出尚未保存的展厅草图并保存。切换两套表现，比较资源的位置、保存状态和操作提示。</p>
      <div className="reading-options" role="group" aria-label="视听表现版本">
        <button type="button" aria-pressed={variant === 'A'} onClick={() => setVariant('A')}>A · 色点</button>
        <button type="button" aria-pressed={variant === 'B'} onClick={() => setVariant('B')}>B · 形状与文字</button>
      </div>
      <div className="course-resource-desk" data-variant={variant} role="group" aria-label="桌面资源">
        {resources.map(({ name, saved }, index) => {
          const isSaved = saved || savedSketch
          const animation = variant === 'B' && motion && !saved && savedSketch
          return <button type="button" key={name} aria-pressed={selected === index}
            aria-label={`${name}，${isSaved ? '已保存' : '未保存'}`} onClick={() => setSelected(index)}>
            <span className="course-resource-marker" data-saved={isSaved} data-animate={animation} aria-hidden="true" />
            <span>{name}</span>
            {variant === 'B' && <small>{isSaved ? '已保存' : '未保存'}</small>}
          </button>
        })}
      </div>
      <div className="course-compare-options">
        <label className="feedback-sound"><input type="checkbox" checked={motion}
          onChange={(event) => setMotion(event.currentTarget.checked)} />B 版保存动效</label>
        <label className="feedback-sound"><input type="checkbox" checked={sound}
          onChange={(event) => setSound(event.currentTarget.checked)} />保存提示音</label>
      </div>
      <div className="reading-options course-compare-actions">
        <button type="button" disabled={!readyToSave} data-click-sound={sound ? 'custom' : undefined}
          onClick={save}>确认保存</button>
        <button type="button" disabled={selected === null} onClick={() => {
          setSavedSetup(null)
          setSelected(null)
        }}>重试任务</button>
      </div>
      <p role="status">{selected === null ? '请从桌面选择一项资源。'
        : `${resources[selected].name} · ${readyToSave ? '未保存' : '已保存'}。`}</p>
      {sound && !enabled && <p>网站音效已关闭。</p>}
      <audio ref={audio} src={clickSound} preload="metadata" muted={!enabled} />
      {savedSetup && <ExperimentSave lesson="C04-L03" title="比较视听提示" fields={{
        提示版本: savedSetup.variant, 任务结果: '已保存展厅草图',
        动效: savedSetup.variant === 'B' && savedSetup.motion ? '开启' : '关闭', 提示音: savedSetup.sound ? '开启' : '关闭',
      }} />}
    </fieldset>
  )
}
