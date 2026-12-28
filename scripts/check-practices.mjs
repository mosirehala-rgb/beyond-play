// Run from the project root with a local preview and Playwright, like check-layout.mjs.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createRequire } from 'node:module'

const { chromium } = createRequire(import.meta.url)('playwright')
const base = new URL(process.argv[2] || 'http://127.0.0.1:4173/beyond-play/')
assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname))
const ids = fs.readdirSync('src/content').filter(file => file.endsWith('.json'))
  .flatMap(file => JSON.parse(fs.readFileSync('src/content/' + file, 'utf8')).lessons || [])
  .map(lesson => lesson.id).sort()
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH })
const page = await browser.newPage({ viewport: { width: 1679, height: 901 }, reducedMotion: 'reduce' })
const errors = []
page.on('pageerror', error => errors.push(error.message))
const loc = selector => page.locator(selector)
const click = selector => loc(selector).first().click()
const btn = name => page.getByRole('button', { name, exact: true })
async function ready(selector) {
  await loc('.focus-content[data-visible=true] ' + selector).first().waitFor()
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))))
}
async function practice(id) {
  await page.goto(base + 'learning/#' + id)
  await ready('#' + id)
  if (!await loc('#lesson-practice').evaluate(el => el.open)) await click('#lesson-practice summary')
}

async function checkReturn() {
  await practice('C02-L02')
  assert.equal(await loc('.page-return').count(), 0)
  const mining = loc('a[href$="#KN035"]').filter({ hasText: '挖矿' }).first()
  await mining.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const before = (await mining.boundingBox()).y
  await mining.click()
  await ready('#KN035')
  await click('.page-return')
  await ready('#C02-L02')
  await page.waitForFunction(() => document.activeElement.matches('a[href$="#KN035"]'))
  assert.ok(Math.abs(before - (await mining.boundingBox()).y) < 2)
  assert.equal(await loc('.page-return').count(), 0)
  assert.ok(await loc('#lesson-practice').evaluate(el => el.open))
  await page.goto(base + 'library/')
  await ready('.library-search')
  await btn('书籍').click()
  await click('.shelf-item')
  await ready('.library-publication')
  await click('.reading-links [data-related="lessons"] > summary')
  await click('.reading-links a[href*="learning"]')
  await ready('.course-reading')
  await click('.page-return')
  await ready('.library-publication')
  assert.equal(await loc('.reading-links [data-related="lessons"][open]').count(), 1)
  await click('.page-return')
  await ready('.shelf-grid')
  assert.equal(await btn('书籍').getAttribute('aria-pressed'), 'true')
}

async function checkControls() {
  await practice('C02-L03')
  const speed = loc('.block-range').first()
  const hits = () => page.evaluate(() => window.clicks)
  const before = await hits()
  await speed.press('ArrowRight')
  assert.equal(await hits(), before + 1)
  assert.equal(await speed.inputValue(), '4.25')
  await speed.press('End')
  await loc('.block-full').first().waitFor()
  await btn('交互音效').click()
  const muted = await hits()
  await speed.press('Home')
  assert.equal(await hits(), muted)
  assert.equal(await loc('.block-slider').first().evaluate(el => el.style.getPropertyValue('--position')), '0')
  await btn('交互音效').click()
  await practice('C02-L04')
  await btn('操作 A').click()
  await btn('操作 B').click()
  assert.equal(await loc('[aria-label="B 版计数"]').innerText(), '1')
  await practice('C02-L05')
  await loc('#resource-demand').press('End')
  assert.match(await loc('.resource-flow-results + p').innerText(), /40/)
  await practice('C02-L06')
  await btn('开始 A 组').click()
  await click('.mda-columns button[data-open=true]')
  await btn('开始 B 组').click()
  await click('.mda-columns button[data-open=false]')
  assert.equal(await loc('table[aria-label="落点选择记录"] tbody tr').count(), 2)
}

function inspectInsets(root) {
  const issues = []
  if (root.scrollWidth > root.clientWidth + 1) issues.push('page overflow')
  const cards = root.querySelectorAll('fieldset.reading-question')
  for (const card of cards) {
    const box = card.getBoundingClientRect()
    if (!box.width) continue
    const legend = card.querySelector('legend')
    if (!legend || legend.getBoundingClientRect().top < box.top + 15) issues.push('title inset')
    if (card.scrollWidth > card.clientWidth + 1) issues.push('fieldset overflow')
    for (const el of card.children) {
      const rect = el.getBoundingClientRect()
      if (!rect.width || !rect.height) continue
      if (rect.left < box.left + 15 || rect.right > box.right - 15 || rect.bottom > box.bottom - 15)
        issues.push('inset ' + el.className)
    }
  }
  return { count: cards.length, issues }
}

try {
  // Use a disposable browser profile to unlock all lessons without changing user progress.
  await page.addInitScript(ids => {
    const key = 'knowledge-room:knowledge-archive'
    const progress = Object.fromEntries(ids.map(id => [id, { completedAt: Date.now() }]))
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ progress }))
    const play = HTMLMediaElement.prototype.play
    window.clicks = 0
    HTMLMediaElement.prototype.play = function () {
      if (this.src.includes('switch-click')) window.clicks++
      return play.call(this)
    }
  }, ids)
  await checkReturn()
  await checkControls()
  let pages = 0, questions = 0
  for (const route of ['learning', 'lab']) {
    for (const id of ids) {
      if (route === 'learning') await practice(id)
      else {
        if (id.startsWith('C01-')) continue
        await page.goto(base + 'lab/#' + id)
        await ready('.lab-detail')
      }
      const pane = loc(route === 'learning' ? '#lesson-practice' : '.lab-detail')
      const { count, issues } = await pane.evaluate(inspectInsets)
      assert.deepEqual(issues, [], route + '/' + id + ' ' + issues.join(', '))
      questions += count
      pages++
    }
  }
  assert.deepEqual(errors, [])
  assert.equal(pages, 70)
  console.log('Navigation, controls and layout passed:', pages, 'pages,', questions, 'fieldsets')
} finally {
  await browser.close()
}
