import assert from 'node:assert/strict'
import test from 'node:test'
import { initialMiningState, miningOptions, updateMining } from '../src/scene/content/presentation/mining.ts'

const rules = { costPerLevel: 3, maxLevel: 20, maxOre: 10000 }

test('挖三次可升级，下一轮的产量和升级费用都随等级变化', () => {
  let state = initialMiningState
  assert.deepEqual(state, { ore: 0, level: 1, upgrades: 0, lastAction: 'reset', gained: 0 })
  for (let count = 1; count <= 3; count++) {
    state = updateMining(state, 'mine', rules)
    assert.equal(state.ore, count)
    assert.deepEqual(miningOptions(state, rules), { cost: 3, canMine: true, canUpgrade: count === 3 })
    if (count < 3) assert.equal(updateMining(state, 'upgrade', rules), state)
  }
  state = updateMining(state, 'upgrade', rules)
  assert.deepEqual(state, { ore: 0, level: 2, upgrades: 1, lastAction: 'upgrade', gained: 0 })
  assert.deepEqual(miningOptions(state, rules), { cost: 6, canMine: true, canUpgrade: false })
  state = updateMining(state, 'mine', rules)
  assert.deepEqual(state, { ore: 2, level: 2, upgrades: 1, lastAction: 'mine', gained: 2 })
  assert.deepEqual(updateMining(state, 'reset', rules), initialMiningState)
})

test('连续升级保留余额，满级后仍可采集', () => {
  let state = { ...initialMiningState, ore: 1000 }
  for (let level = 1; level < rules.maxLevel; level++) {
    const next = updateMining(state, 'upgrade', rules)
    assert.equal(next.ore, state.ore - level * 3)
    assert.equal(next.level, level + 1)
    assert.equal(next.upgrades, level)
    state = next
  }
  assert.deepEqual(miningOptions(state, rules), { cost: 60, canMine: true, canUpgrade: false })
  assert.equal(updateMining(state, 'upgrade', rules), state)
  assert.equal(updateMining(state, 'mine', rules).gained, 20)
})

test('达到矿石上限时只记录实际增量，升级花费后恢复采集', () => {
  const before = { ...initialMiningState, level: 3, upgrades: 2, ore: 9999 }
  const full = updateMining(before, 'mine', rules)
  assert.equal(full.ore, 10000)
  assert.equal(full.gained, 1)
  assert.deepEqual(miningOptions(full, rules), { cost: 9, canMine: false, canUpgrade: true })
  assert.equal(updateMining(full, 'mine', rules), full)
  const upgraded = updateMining(full, 'upgrade', rules)
  assert.equal(upgraded.ore, 9991)
  assert.equal(miningOptions(upgraded, rules).canMine, true)
})

test('费用和上限由配置决定', () => {
  const custom = { costPerLevel: 1, maxLevel: 2, maxOre: 1 }
  const full = updateMining(initialMiningState, 'mine', custom)
  assert.deepEqual(miningOptions(full, custom), { cost: 1, canMine: false, canUpgrade: true })
  const max = updateMining(updateMining(full, 'upgrade', custom), 'mine', custom)
  assert.deepEqual(miningOptions(max, custom), { cost: 2, canMine: false, canUpgrade: false })
  assert.deepEqual(updateMining(max, 'reset', custom), initialMiningState)
})
