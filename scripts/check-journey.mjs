// Exercise the local production build with an empty, disposable browser profile.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
const { chromium } = createRequire(import.meta.url)('playwright')
const base = new URL(process.argv[2] ?? 'http://127.0.0.1:4174/beyond-play/')
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname))
const out = process.argv[3]
if (out) await mkdir(out, { recursive: true })
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH })
const page = await browser.newPage({ viewport: { width: 1659, height: 901 }, reducedMotion: 'reduce' })
const errors = []
page.on('pageerror', e => errors.push(e.message))
page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text().slice(0, 200)) })
page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
page.setDefaultTimeout(18000)
const loc = selector => page.locator(selector).first()
const btn = name => page.getByRole('button', { name, exact: true }).first()
const click = selector => loc(selector).click()
const ready = selector => loc(selector).waitFor()
const shot = async name => {
  if (!out) return
  await page.mouse.move(2, 680)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(350)
  await page.screenshot({ path: join(out, name + '.png') })
}
const nav = '.desk-navigation[aria-hidden=false]'
async function enter(route, selector) {
  await loc(nav + ' a[href*="/' + route + '"]').press('Enter')
  await ready('.focus-content[data-visible=true] ' + selector)
}
async function back() {
  await page.getByText('返回全景', { exact: true }).first().click()
  await loc(nav).waitFor({ state: 'attached' })
  assert.equal(await loc('.scene').getAttribute('data-fallback'), 'false')
}
async function search(id, query) {
  await loc(id).fill(query)
  await loc(id).press('Enter')
}
async function pressed(button, state) {
  await button.click()
  assert.equal(await button.getAttribute('aria-pressed'), String(state))
}
async function start() {
  await page.goto(base.href)
  await click('.power-switch__target')
  await click('button.begin')
  await ready('.desk-guide')
  await shot('guide')
  await btn('知道了').click()
  await btn('桌面导览').click()
  await page.keyboard.press('Escape')
  await loc('.desk-guide').waitFor({ state: 'hidden' })
  for (const name of ['背景音乐', '交互音效']) {
    await pressed(btn(name), false)
    await pressed(btn(name), true)
  }
  await shot('desktop')
  assert.equal(await page.locator('.desk-tag').count(), 7)
  assert.ok(!await page.evaluate(() => performance.getEntriesByType('resource')
    .some(r => /\/(FocusContent|LearningGrowth|rapier.es)-.*\.js/.test(r.name))))
  console.log('Opening, guide, sound controls and startup requests passed')
}
async function learn() {
  await enter('learning', '.course-map')
  await shot('learning')
  await click('.course-map-next a')
  await ready('#C00-L01')
  await pressed(loc('.favorite-heart-button'), true)
  await btn('前往过关测验').click()
  const questions = page.locator('.lesson-completion fieldset')
  await questions.first().locator('button').nth(1).click()
  assert.ok(await btn('完成本关').isDisabled())
  await ready('.lesson-completion [data-correct=false] strong')
  for (const q of await questions.all()) await q.locator('button').first().click()
  await btn('完成本关').click()
  await ready('.lesson-completion .focus-action')
  await shot('quiz')
  await click('.lesson-completion .focus-action')
  await ready('#C00-L02')
  await page.reload()
  await ready('#C00-L02')
  await back()
  console.log('Course map, incorrect answer, retry, completion, unlock and reload passed')
}
async function library() {
  await enter('library', '.library-search')
  await shot('library')
  for (const type of ['书籍', '论文']) {
    await btn(type).click()
    await ready('.shelf-item')
    assert.equal(await page.locator('.shelf-item').count(), 12)
    for (const sort of ['作者', '题名', '出版时间', '默认']) await pressed(btn(sort), true)
    await btn('清除筛选').click()
  }
  await search('#library-query', 'KN005')
  await ready('#KN005.library-article')
  await pressed(loc('.favorite-heart-button'), true)
  await btn('标记为已学').click()
  await ready('.growth-feedback')
  await shot('knowledge')
  await back()
  console.log('Book and paper sorting, exact search, favorites and learned status passed')
}
async function graph() {
  await enter('graph', '.graph-reading')
  await search('#graph-search', 'KN029')
  await ready('#KN029 .graph-pages')
  await btn('下一组').click()
  await btn('上一组').click()
  await shot('graph')
  await click('.graph-card:has(a[href$="#KN033"]) .graph-paper-target')
  await ready('#KN033')
  await btn('恢复默认').click()
  await ready('#KN005')
  await back()
  console.log('Graph search, groups, recenter and reset passed')
}
async function lab() {
  await enter('lab', '.lab-results')
  await shot('lab')
  await search('#lab-search', '资源流动模拟')
  await click('.lab-result-link')
  await loc('#resource-demand').press('End')
  await btn('保存本次结果').click()
  await ready('.experiment-save button:disabled')
  await shot('experiment')
  await back()
  console.log('Lab search, parameter input and save passed')
}
async function journal() {
  await enter('journal', '.journal-page')
  await click('.knowledge-card > button')
  await ready('.knowledge-card[data-open=true]')
  await shot('journal')
  await click('.knowledge-card > button')
  await click('.journal-tab--achievements')
  await ready('.journal-award')
  await shot('achievements')
  await click('.journal-tab--favorites')
  await ready('.journal-page a[href$="#KN005"]')
  await btn('课程').click()
  await ready('.journal-page a[href$="#C00-L01"]')
  await shot('favorites')
  await btn('参考来源').click()
  await ready('.journal-empty')
  await click('.journal-tab--practice')
  await ready('.journal-attempt')
  await click('.journal-attempt summary')
  await shot('practice')
  await page.locator('.journal-attempt > summary').nth(1).click()
  assert.equal(await page.locator('.journal-attempt[open]').count(), 1)
  await back()
  console.log('All journal tabs, card flip, saved progress and exclusive details passed')
}
async function cases() {
  await enter('cases', '.case-cards')
  const active = '.case-card[data-featured=true] a'
  const id = () => loc(active).getAttribute('href')
  const initial = await id()
  assert.equal(await page.locator('.case-card a').count(), 90)
  assert.ok(await page.locator('.case-card img').count() <= 11)
  await loc(active).press('End')
  await btn('下一个案例').click()
  assert.equal(await id(), await loc('.case-card a').getAttribute('href'))
  await btn('上一个案例').click()
  await loc(active).press('Home')
  await loc(active).hover()
  await page.mouse.wheel(0, 150)
  await page.waitForFunction(first => document.querySelector('.case-card[data-featured=true] a').href !== first, await loc('.case-card a').evaluate(a => a.href))
  const afterWheel = await id()
  const { x, y, width, height } = await loc(active).boundingBox()
  await page.mouse.move(x + width / 2, y + height / 2)
  await page.mouse.down()
  await page.mouse.move(x - width, y + height / 2, { steps: 12 })
  await page.mouse.up()
  assert.notEqual(await id(), afterWheel)
  await shot('cases')
  await click('.case-open')
  await ready('.case-detail')
  const detail = await page.locator('#case-title').innerText()
  await click('.case-next')
  assert.notEqual(await page.locator('#case-title').innerText(), detail)
  await click('.case-prev')
  await click('.case-back')
  await search('#case-search', '蔚蓝')
  await loc(active + ' img').evaluate(img => img.decode())
  await click(active)
  await ready('.case-detail')
  assert.ok(initial)
  await shot('case-detail')
  await page.keyboard.press('Escape')
  await ready('.site-search-clear')
  await click('.site-search-clear')
  assert.equal(await page.locator('.case-card a').count(), 90)
  await back()
  console.log('Carousel seam, wheel, drag, detail navigation, search and escape passed')
}
async function gacha() {
  await loc(nav + ' button').press('Enter')
  await ready('.gacha-knob')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await click('.gacha-knob')
  await page.waitForTimeout(1400)
  await shot('gacha')
  await ready('#gacha-slip-title')
  const first = await loc('#gacha-slip-title').innerText()
  await shot('slip')
  await btn('再玩一次').click()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await click('.gacha-knob')
  await ready('#gacha-slip-title')
  assert.notEqual(await loc('#gacha-slip-title').innerText(), first)
  await btn('收下').click()
  await loc(nav).waitFor({ state: 'attached' })
  console.log('Normal and reduced draws, replay and collect passed')
}
try {
  await start()
  for (const step of [learn, library, graph, lab, journal, cases, gacha]) {
    await step()
  }
  assert.deepEqual(errors, [])
} catch (error) {
  console.log(page.url(), errors, (await loc('body').innerText()).slice(0, 380))
  await shot('failure')
  throw error
} finally {
  await browser.close()
}
