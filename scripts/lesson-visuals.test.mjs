import assert from 'node:assert/strict'
import test from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

// Use the project's TSX transform without opening a port or starting file watchers.
const vite = await createServer({
  configFile: false, appType: 'custom', optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, hmr: false, watch: null },
})
async function loadModules() {
  try {
    const { lessons } = await vite.ssrLoadModule('/src/content/knowledge.ts')
    const guides = await vite.ssrLoadModule('/src/scene/content/lessonVisuals/LessonGuide.tsx')
    return { lessons, ...guides }
  } finally {
    await vite.close()
  }
}
const { lessons, visualEntries, lessonVisuals, LessonGuide } = await loadModules()

test('每关的图解都有唯一的课程 ID，选项能切换画面并指向有效的表格行', () => {
  assert.deepEqual(visualEntries.map(v => v.id).sort(), lessons.map(l => l.id).sort())
  for (const visual of visualEntries) {
    const { id, intro, options, Scene, rows, play } = visual
    const markup = renderToStaticMarkup(createElement(LessonGuide, { visual }))
    assert.ok(markup.includes(visual.question) && markup.includes(visual.takeaway), id)
    assert.equal(markup.match(/aria-current="true"/g)?.length, 1, id)
    assert.equal(new Set(options.map(o => o.label)).size, options.length, id)
    let state = { index: intro ? -1 : 0 }
    const scenes = new Set()
    for (const [index, option] of options.entries()) {
      if (option.target) {
        const [x, y, width, height] = option.target
        assert.ok(x >= 0 && y >= 0 && width > 0 && height > 0 && x + width <= 360 && y + height <= 180, id)
      }
      state = play?.(state, index) ?? { index }
      assert.equal(state.index, index, id)
      assert.ok(rows[option.row] && (state.feedback ?? option.feedback).trim(), id)
      const svg = renderToStaticMarkup(createElement('svg', null, createElement(Scene, state)))
      assert.doesNotMatch(svg, /NaN|undefined|Infinity/, id)
      scenes.add(svg)
    }
    assert.equal(scenes.size, options.length, id)
  }
})

test('书桌寻宝需要发现线索，图鉴需要先选中再收进背包', () => {
  const desk = lessonVisuals.get('C00-L01')
  const start = { index: -1 }
  assert.equal(desk.play(start, 2).index, -1)
  const leaf = desk.play(start, 0)
  assert.equal(desk.play(leaf, 2).index, 0)
  assert.equal(desk.play(desk.play(leaf, 1), 2).index, 2)
  const book = lessonVisuals.get('C04-L03')
  assert.equal(book.play(start, 2).index, -1)
  assert.equal(book.play(book.play(start, 1), 2).index, 2)
})

test('番茄种植不能跳步或重复出售，第二轮达到三枚金币', () => {
  const { play, Scene } = lessonVisuals.get('C02-L02')
  let state = play({ index: -1 }, 3)
  assert.equal(state.index, -1)
  for (const round of [1, 2]) {
    for (const choice of [0, 1, 2, 3]) state = play(state, choice)
    assert.equal(state.round, round)
    assert.ok(renderToStaticMarkup(createElement('svg', null, createElement(Scene, state))).includes(`${round + 1} 枚`))
    assert.equal(play(state, 3).round, round)
  }
  assert.match(state.feedback, /达成目标/)
})

test('稳定与随机得分符合规则，比较期望值不计入轮数', () => {
  const { play } = lessonVisuals.get('C03-L04')
  const fixed = play({ index: -1 }, 0)
  assert.equal(fixed.value, 5)
  const random = play(fixed, 1)
  assert.ok([0, 10].includes(random.value))
  assert.equal(play(random, 2).round, 2)
})
