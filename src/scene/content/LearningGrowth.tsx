import { useEffect, useRef, useState } from 'react'
import { Emoji } from '../../Emoji'
import { growthPoints, type GrowthReward, type LearningGrowth } from '../../content/learningGrowth'
import { subscribeGrowthReward } from '../../content/learningArchive'
import { FocusLink } from './FocusLinks'
import './learning-growth.css'

export function GrowthSummary({ growth }: { growth: LearningGrowth }) {
  const { level, points, levelStart, nextLevel } = growth
  return <section className="journal-growth" aria-label="成长等级">
    <div className="journal-growth-heading">
      <span className="journal-growth-seal" aria-hidden="true">✦</span>
      <div><h3>第 {level} 级</h3><p>{points} 成长值</p></div>
    </div>
    {nextLevel ? <>
      <progress aria-label="当前等级进度" value={points - levelStart} max={nextLevel - levelStart} />
      <p>距下一级还差 {nextLevel - points} 点</p>
    </> : <p>已达到最高等级</p>}
  </section>
}

export function AchievementsPage({ achievements }: { achievements: LearningGrowth['achievements'] }) {
  const earned = achievements.filter((badge) => badge.earned).length
  return <>
    <div className="journal-achievement-progress">
      <p>已获得 {earned} / {achievements.length} 枚成就</p>
      <progress aria-label="成就收集进度" value={earned} max={achievements.length} />
    </div>
    <ul className="journal-achievements">
      {achievements.map((badge) => <li key={badge.id} className="journal-award" data-earned={badge.earned} data-tone={badge.tone}>
        <span className="journal-award-seal" aria-hidden="true">{badge.seal}</span>
        <div className="journal-award-text">
          <h3>{badge.title}</h3>
          <p>{badge.condition}</p>
          <p className="journal-award-state">{badge.earned ? '已获得' : `${badge.count} / ${badge.target}`}</p>
        </div>
      </li>)}
    </ul>
    <details className="reading-sources journal-growth-rules">
      <summary>成长值规则</summary>
      <ul>
        <li>每节课首次通关 +{growthPoints.lesson}</li>
        <li>每个知识点首次标记已学 +{growthPoints.knowledge}</li>
        <li>每节课的首份应用练习和首份实验结果，各 +{growthPoints.practice}</li>
      </ul>
    </details>
  </>
}

export function GrowthFeedback() {
  const [reward, setReward] = useState<GrowthReward>()
  const card = useRef<HTMLElement>(null)
  useEffect(() => subscribeGrowthReward(setReward), [])
  useEffect(() => {
    if (!reward) return
    function expire() {
      if (card.current?.matches(':hover, :focus-within')) timer = window.setTimeout(expire, 1500)
      else setReward(undefined)
    }
    let timer = window.setTimeout(expire, 9000)
    return () => window.clearTimeout(timer)
  }, [reward])

  const badgeText = reward?.badges.length ? `获得成就 · ${reward.badges.join('、')}` : ''
  const levelText = reward?.level ? `升至第 ${reward.level} 级` : ''
  return <>
    <div className="growth-live" role="status" aria-atomic="true">
      {reward && [reward.activity, `成长值 +${reward.points}，累计 ${reward.totalPoints}`, badgeText, levelText].filter(Boolean).join('。')}
    </div>
    {reward && <aside className="growth-feedback" ref={card} data-milestone={Boolean(badgeText || levelText)} aria-label="成长反馈">
      <span className="growth-feedback-seal"><Emoji>{badgeText || levelText ? '🎉' : '🌱'}</Emoji></span>
      <div className="growth-feedback-content">
        <p className="growth-feedback-activity">{reward.activity} <strong>+{reward.points} 成长值</strong></p>
        {badgeText && <p>{badgeText}</p>}
        {levelText && <p>{levelText}</p>}
        <FocusLink route="journal" href="/journal#achievements" anchor="achievements"
          onNavigate={() => setReward(undefined)}>查看成就</FocusLink>
      </div>
      <button type="button" aria-label="关闭成长反馈" onClick={() => setReward(undefined)}>×</button>
    </aside>}
  </>
}
