export type MiningRules = {
  costPerLevel: number
  maxLevel: number
  maxOre: number
}

export type MiningState = {
  ore: number
  level: number
  upgrades: number
  lastAction: 'mine' | 'upgrade' | 'reset'
  gained: number
}

export const initialMiningState: MiningState = {
  ore: 0, level: 1, upgrades: 0, lastAction: 'reset', gained: 0,
}

export function miningOptions(state: MiningState, rules: MiningRules) {
  const cost = rules.costPerLevel * state.level
  return {
    cost,
    canMine: state.ore < rules.maxOre,
    canUpgrade: state.level < rules.maxLevel && state.ore >= cost,
  }
}

export function updateMining(state: MiningState, action: MiningState['lastAction'], rules: MiningRules): MiningState {
  if (action === 'reset') return initialMiningState
  const { cost, canMine, canUpgrade } = miningOptions(state, rules)
  if (action === 'mine' && canMine) {
    const gained = Math.min(state.level, rules.maxOre - state.ore)
    return { ...state, ore: state.ore + gained, lastAction: action, gained }
  }
  if (action === 'upgrade' && canUpgrade) {
    return {
      ore: state.ore - cost, level: state.level + 1, upgrades: state.upgrades + 1,
      lastAction: action, gained: 0,
    }
  }
  return state
}
