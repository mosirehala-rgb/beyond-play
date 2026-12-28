import assert from 'node:assert/strict'
import test from 'node:test'
import { gachaTiming as timing, mixerSpeed, mixerTravel, stripPower } from '../src/gacha/timeline.ts'

test('灯带依次点亮，出球后连续渐灭，待机及开壳时无光', () => {
  for (const delay of [0, timing.roll, timing.roll + 0.12]) {
    assert.equal(stripPower(0, delay), 0)
    assert.equal(stripPower(delay, delay), 0)
    assert.ok(stripPower(delay + 0.1, delay) > 0)
    let previous = stripPower(timing.lip, delay)
    assert.ok(previous > 0)
    for (let i = 1; i <= 120; i++) {
      const time = timing.lip + (timing.open - timing.lip) * i / 120
      const power = stripPower(time, delay)
      assert.ok(power >= 0 && power < previous)
      previous = power
    }
    assert.equal(stripPower(timing.open, delay), 0)
    assert.equal(stripPower(timing.reveal, delay), 0)
  }
})

test('追光随转速变化，减速时不倒退，停转后不继续走动', () => {
  const h = 1e-4
  for (let i = 0; i <= timing.reveal * 120; i++) {
    const t = i / 120
    const speed = mixerSpeed(t)
    const rate = (mixerTravel(t + h) - mixerTravel(t - h)) / (2 * h)
    assert.ok(speed >= 0 && speed <= 1)
    assert.ok(Math.abs(rate - speed) < 1e-6)
    assert.ok(stripPower(t, 0) >= 0 && stripPower(t, 0) <= 1)
  }
  assert.ok(Math.abs(mixerTravel(timing.release) - mixerTravel(timing.reveal)) < 1e-10)
  assert.ok(timing.landing < timing.rest && timing.rest < timing.lift)
  assert.ok(timing.lift < timing.closeUp && timing.closeUp < timing.open)
})
