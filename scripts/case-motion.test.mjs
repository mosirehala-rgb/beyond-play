import assert from 'node:assert/strict'
import test from 'node:test'
import { CaseMotion, offset, wrap } from '../src/scene/content/caseMotion.ts'

function settle(motion, fps = 60) {
  for (let i = 1; i <= fps * 2; i++) {
    if (!motion.step(1 / fps, i * 1000 / fps)) return motion.position
  }
  assert.fail('未停止吸附')
}

test('案例列表首尾相接，越过接缝只移动一张', () => {
  assert.equal(wrap(-1, 90), 89)
  assert.equal(wrap(90, 90), 0)
  assert.equal(offset(89, 90), -1)
  assert.equal(offset(-89, 90), 1)
  assert.equal(offset(0 - 89.5, 90), 0.5)
  assert.equal(offset(0 - 179.5, 90), 0.5)
})

test('滚轮每格切换一张，触控板小幅输入累积后吸附', () => {
  const motion = new CaseMotion(2)
  motion.wheel(120, 0, false)
  assert.equal(settle(motion), 3)
  for (let i = 0; i < 10; i++) motion.wheel(-9, i * 12, false)
  assert.equal(settle(motion), 2)
  motion.wheel(-16, 0, false)
  assert.equal(settle(motion), 2)
})

test('快速拖拽带惯性，松手后在不同刷新率下落到同一张卡', () => {
  for (const fps of [30, 60, 120, 144]) {
    const motion = new CaseMotion(1.25)
    motion.release(7, false)
    assert.equal(settle(motion, fps), 3)
    motion.release(-6, false)
    assert.equal(settle(motion, fps), 1)
  }
})

test('减少动效不产生惯性，滚轮和键盘仍能切换', () => {
  const motion = new CaseMotion(5.1)
  motion.release(8, true)
  assert.equal(motion.position, 5)
  motion.wheel(-100, 0, true)
  assert.equal(motion.position, 4)
  motion.snap(0, true)
  assert.equal(motion.position, 0)
})
