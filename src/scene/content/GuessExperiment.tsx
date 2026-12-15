import { useState } from 'react'
import { Emoji } from '../../Emoji'
import { experimentId, savePractice } from '../../content/learningArchive'
import { LessonLink } from './FocusLinks'
import { usePracticeSource } from './ExperimentSave'

const names = { rock: '石头', scissors: '剪刀', paper: '布' } as const
const moveEmoji = { rock: '✊', scissors: '✌️', paper: '✋' } as const
type Move = keyof typeof names
const moves = Object.keys(names) as Move[]
const beats: Record<Move, Move> = { rock: 'scissors', scissors: 'paper', paper: 'rock' }
const groups = [
  { label: 'A 组', rule: '胜利计分', givesPoint: '胜利' },
  { label: 'B 组', rule: '失败计分', givesPoint: '失败' },
] as const
const rounds = groups.flatMap((group) => moves.map((computer, index) => ({ ...group, computer, index })))

function score(player: Move, round: typeof rounds[number]) {
  const result = player === round.computer ? '平局' : beats[player] === round.computer ? '胜利' : '失败'
  return { result, points: Number(result === round.givesPoint) }
}

function summarize(plays: Move[]) {
  const totals = [0, 0]
  plays.forEach((move, index) => { totals[Math.floor(index / moves.length)] += score(move, rounds[index]).points })
  return totals
}

export function GuessExperiment() {
  const [step, setStep] = useState(0)
  const [plays, setPlays] = useState<Move[]>([])
  const [saved, setSaved] = useState<boolean>()
  const [run, setRun] = useState(() => experimentId('C02-L01'))
  const from = usePracticeSource()
  const round = rounds[step]
  const played = plays[step]
  const feedback = round && played ? score(played, round) : null
  const totals = summarize(plays)

  function play(move: Move) {
    if (plays.length !== step) return
    const next = [...plays, move]
    const [a, b] = summarize(next)
    setPlays(next)
    setSaved(savePractice({ id: run,
      lessonId: 'C02-L01', kind: 'experiment', title: '猜拳计分实验', from, fields: {
        完成回合: `${next.length} / ${rounds.length}`, 'A 组得分': String(a), 'B 组得分': String(b),
        出拳记录: next.map((picked, index) => {
          const { label, index: turn, computer } = rounds[index]
          const result = score(picked, rounds[index])
          return `${label} · 第 ${turn + 1} 回合：你出${names[picked]}，电脑出${names[computer]}，${result.result} +${result.points} 分`
        }).join('\n'),
      } }))
  }

  return (
    <>
      <header className="experiment-heading">
        <h2>猜拳计分实验</h2>
        <div className="experiment-scores" aria-label="累计分数">
          {groups.map(({ label }, index) => <span key={label}>{label}<strong>{totals[index]}</strong>分</span>)}
        </div>
      </header>
      {round && (
        <div className="experiment-round">
          <p className="round-status">{round.label} · 第 {round.index + 1} / {moves.length} 回合 · {round.rule}（+1 分）</p>
          {!played && <p>电脑出<strong>{names[round.computer]}</strong>，请选择你的出拳。</p>}
          <div className="experiment-moves" role="group" aria-label="选择出拳">
            {moves.map((move) => (
              <button key={move} type="button" disabled={Boolean(played)} aria-pressed={played === move}
                onClick={() => play(move)}><Emoji>{moveEmoji[move]}</Emoji>{names[move]}</button>
            ))}
          </div>
        </div>
      )}
      <div className="experiment-result" role="status">
        {feedback && round && <p><strong>{feedback.result} · 本回合 +{feedback.points} 分</strong>，你出{names[played]}，电脑出{names[round.computer]}。</p>}
        {!round && <p><strong><Emoji>🎉</Emoji>实验完成。</strong> 同样的胜负关系，换一条计分规则就会改变选择的收益。</p>}
        {saved !== undefined && <p>{saved ? '本组结果已记录到手账。' : '当前浏览器无法保存本次结果。'}</p>}
      </div>
      <div className="experiment-actions">
        {from === 'lab' && <LessonLink id="C02-L01" />}
        {round ? <button type="button" disabled={!feedback} onClick={() => setStep(step + 1)}>
          {step === rounds.length - 1 ? '查看实验总结' : round.index === moves.length - 1 ? '开始 B 组' : '下一回合'}
        </button> : <button type="button" onClick={() => { setStep(0); setPlays([]); setSaved(undefined); setRun(experimentId('C02-L01')) }}>重新实验</button>}
      </div>
    </>
  )
}
