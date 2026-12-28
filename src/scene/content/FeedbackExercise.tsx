import { useViewState } from '../../viewHistory'
import { useEffect, useRef } from 'react'
import { ExperimentSave } from './ExperimentSave'
import { soundEffectsEnabled, useSoundEffects } from '../../soundEffects'

export function FeedbackExercise() {
  const [countA, setCountA] = useViewState('FeedbackExercise.setCountA', 0)
  const [countB, setCountB] = useViewState('FeedbackExercise.setCountB', 0)
  const [sound, setSound] = useViewState('FeedbackExercise.setSound', false)
  const audio = useRef<AudioContext | null>(null)
  const enabled = useSoundEffects()

  useEffect(() => () => { if (audio.current) void audio.current.close().catch(() => {}) }, [])

  function countWithFeedback() {
    setCountB((count) => count + 1)
    if (!sound || !soundEffectsEnabled() || !window.AudioContext) return
    const context = audio.current ?? new AudioContext()
    audio.current = context
    void context.resume().then(() => {
      if (context.state !== 'running' || !soundEffectsEnabled()) return
      const tone = context.createOscillator()
      const volume = context.createGain()
      const start = context.currentTime
      tone.frequency.setValueAtTime(730, start)
      volume.gain.setValueAtTime(0.04, start)
      volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.11)
      tone.connect(volume).connect(context.destination)
      tone.onended = () => { tone.disconnect(); volume.disconnect() }
      tone.start(start)
      tone.stop(start + 0.12)
    }).catch(() => {})
  }

  return (
    <fieldset className="reading-question course-exercise">
      <legend>比较按钮反馈</legend>
      <p>分别操作 A 和 B。每按一次都记 1 次，观察你从哪一版更容易确认操作已经生效。</p>
      <div className="feedback-versions">
        <section aria-label="A 版">
          <h4>A · 数值</h4>
          <output aria-label="A 版计数" className="feedback-count">{countA}</output>
          <div className="reading-options"><button type="button" onClick={() => setCountA((count) => count + 1)}>操作 A</button></div>
        </section>
        <section aria-label="B 版">
          <h4>B · 数值与确认提示</h4>
          <span aria-label="B 版计数" className="feedback-count" data-pulse={countB > 0} key={countB}>{countB}</span>
          <div className="reading-options">
            <button type="button" data-click-sound={sound ? 'custom' : undefined} onClick={countWithFeedback}>操作 B</button>
            <label className="feedback-sound"><input type="checkbox" checked={sound} onChange={(event) => setSound(event.currentTarget.checked)} />开启 B 版提示音</label>
          </div>
          {sound && !enabled && <p>网站音效已关闭。</p>}
          <p role="status">{countB > 0 && `已记录，第 ${countB} 次操作。`}</p>
        </section>
      </div>
      {countA > 0 && countB > 0 && <p>两版每次都只增加 1。B 版多提供了对行动结果的确认，这条信息就是行动反馈。</p>}
      {(countA > 0 || countB > 0) && <ExperimentSave lesson="C02-L04" title={'比较反馈方式'} fields={{ 'A 版操作次数': String(countA), 'B 版操作次数': String(countB), 'B 版提示音': sound ? '开启' : '关闭' }} />}
    </fieldset>
  )
}
