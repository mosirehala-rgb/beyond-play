import { useState } from 'react'
import type { Diagram } from './config'
import { KnowledgeDiagram } from './KnowledgeDiagram'
import { initialMiningState, miningOptions, updateMining, type MiningRules, type MiningState } from './mining'

function feedback(state: MiningState, rules: MiningRules, options: ReturnType<typeof miningOptions>) {
  const { lastAction, gained, level, ore } = state
  const { canMine, canUpgrade, cost } = options
  if (lastAction === 'reset') return `先挖 ${cost} 块矿石，试试升级工具。`
  if (lastAction === 'upgrade') {
    return `升级成功！去新矿试试，每次能挖 ${level} 块。`
  }
  if (!canMine) return canUpgrade ? '矿石已装满，升级工具可以腾出空间。' : '矿石已装满，工具已满级，可以重置再试。'
  const result = `挖到 ${gained} 块矿石，`
  if (level === rules.maxLevel) return result + '工具已满级。'
  return result + (canUpgrade ? '现在可以升级工具了。' : `再挖 ${cost - ore} 块就能升级。`)
}

export function MiningExperiment({ rules, diagram }: { rules: MiningRules; diagram?: Diagram }) {
  const [state, setState] = useState(initialMiningState)
  const act = (action: MiningState['lastAction']) => setState((prev) => updateMining(prev, action, rules))
  const { ore, level, upgrades, lastAction, gained } = state
  const options = miningOptions(state, rules)
  const { canMine, canUpgrade, cost } = options
  const event = `${level}-${ore}`
  const highlight = lastAction === 'mine' ? { from: 'mine', current: 'ore', badge: `+${gained}`, event }
    : lastAction === 'upgrade' ? { from: 'upgrade', current: 'explore', badge: '新矿脉', event }
    : { current: 'mine', event }

  return <>
    {diagram && <KnowledgeDiagram diagram={diagram} highlight={highlight} />}
    <section className="mining-experiment" aria-label="采矿互动实验">
      <dl>
        <div><dt>矿石</dt><dd>{ore}</dd></div>
        <div><dt>工具等级</dt><dd>{level}</dd></div>
        <div><dt>升级次数</dt><dd>{upgrades}</dd></div>
      </dl>
      <div className="mining-actions">
        <button type="button" disabled={!canMine} onClick={() => act('mine')}>
          挖矿 <span>+{Math.min(level, rules.maxOre - ore)}</span>
        </button>
        <button type="button" disabled={!canUpgrade} onClick={() => act('upgrade')}>
          {level === rules.maxLevel ? '工具已满级' : <>升级工具 <span>{cost} 矿石</span></>}
        </button>
        <button type="button" onClick={() => act('reset')}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M3 3v5h5M3 8a7.2 7.2 0 1 1 .4 5" />
          </svg>
          重置
        </button>
      </div>
      <p role="status" aria-atomic="true">{feedback(state, rules, options)}</p>
      <small>简化教学模型</small>
    </section>
  </>
}
