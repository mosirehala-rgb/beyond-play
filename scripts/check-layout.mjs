// Run against a local preview with Playwright available to Node.
// node scripts/check-layout.mjs http://127.0.0.1:4173/beyond-play/
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const { chromium } = createRequire(import.meta.url)('playwright')
const base = new URL(process.argv[2] || 'http://127.0.0.1:4173/beyond-play/')
assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname))
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH })
const screens = [[1679, 901], [1366, 768], [1920, 1080]]
const views = [
  ['learning/', '.course-map'],
  ['learning/#C01-L01', '.course-reading', '.course-reading > header', '.lesson-conclusion',
    '#lesson-reading > summary', '.lesson-prose', '.lesson-completion'],
  ['library/', '.library-search'],
  ['library/#KN005', '.library-article', '.library-article > header', '.presentation-reading'],
  ['library/#L027', '.library-publication', '.shelf-publication-header'],
  ['graph/', '.graph-reading', '.graph-toolbar', '.graph-board', '.graph-detail'],
  ['lab/', '.lab-reading', '.lab-catalog'],
  ['lab/#C02-L01', '.lab-reading', '.lab-detail > header'],
  ['cases/', '.case-browser', '.case-home-header', '.case-browser-footer'],
  ['cases/#C01-L02', '.case-detail'],
  ['journal/', '.journal-reading', '.journal-book', '.journal-tabs'],
]

function measure([body, ...parts]) {
  const surface = document.querySelector('.focus-content[data-visible="true"] .focus-surface')
  const get = selector => surface.querySelector(selector)
  const rect = selector => get(selector).getBoundingClientRect()
  const page = get(body)
  const style = getComputedStyle(page)
  const left = rect(body).left + parseFloat(style.paddingLeft)
  const right = rect(body).right - parseFloat(style.paddingRight)
  const errors = []
  const equal = (label, value, expected) => {
    if (Math.abs(value - expected) > 1) errors.push(label + ': ' + value + ' vs ' + expected)
  }
  if (get('.study-screen-header')) {
    equal('brand', rect('.study-screen-brand').left, left)
    equal('navigation', rect('.study-screen-nav').right, right)
  }
  for (const selector of parts) {
    equal(selector + ' left', rect(selector).left, left)
    equal(selector + ' right', rect(selector).right, right)
  }
  if (page.matches('.case-detail')) {
    // Desktop cases use a split dialog with a navigation rail on each side.
    const overlay = rect('.case-overlay')
    const heading = rect('.case-detail-heading')
    const analysis = rect('.case-analysis')
    equal('previous rail', left - overlay.left, 64)
    equal('next rail', overlay.right - right, 64)
    equal('heading left', heading.left, left)
    equal('heading width', heading.width, (right - left) * 0.4)
    equal('panel seam', analysis.left, heading.right)
    equal('analysis right', analysis.right, right)
    for (const panel of ['.case-detail-heading', '.case-analysis']) {
      const box = rect(panel)
      equal(panel + ' top', box.top, overlay.top + 24)
      equal(panel + ' bottom', box.bottom, overlay.bottom - 24)
      if (get(panel).scrollWidth > get(panel).clientWidth + 1) errors.push('overflow in ' + panel)
    }
  }
  if (page.matches('.course-reading, .library-article, .library-publication')) {
    const available = page.clientWidth - 2 * parseFloat(style.getPropertyValue('--page-gutter'))
    equal('reading width', right - left, Math.min(1024, available))
  }
  for (const el of [surface, page, document.querySelector('.room-header')]) {
    if (el.scrollWidth > el.clientWidth + 1) errors.push('overflow in ' + el.className)
  }
  if (page.matches('.case-browser')) {
    const dock = rect('.case-home-dock')
    for (const control of ['.case-controls', '.case-open']) {
      const box = rect(control)
      equal(control + ' center', box.top + box.height / 2, dock.top + dock.height / 2)
    }
  }
  if (page.matches('.graph-reading, .library-article')) {
    for (const selector of ['.archive-actions > .learning-status', '.archive-actions > button']) {
      const css = getComputedStyle(get(selector))
      equal(selector + ' font', parseFloat(css.fontSize), 16)
      equal(selector + ' top', rect(selector).top, rect('.archive-actions').top)
      equal(selector + ' height', rect(selector).height, 42)
    }
  }
  return errors
}

try {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  const frames = new Map()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  // Seed only the isolated test context, so the third lesson is available.
  await page.addInitScript(() => {
    const progress = Object.fromEntries(['C00-L01', 'C00-L02', 'C01-L01'].map(id => [id, { completedAt: Date.now() }]))
    localStorage.setItem('knowledge-room:knowledge-archive', JSON.stringify({ progress }))
  })
  for (const [route, ...selectors] of views) {
    await page.goto(new URL(route, base).href)
    await page.locator('.focus-content[data-visible="true"] ' + selectors[0]).waitFor()
    if (route.includes('C01-L01')) await page.locator('#lesson-reading > summary').click()
    for (const [width, height] of screens) {
      await page.setViewportSize({ width, height })
      await page.evaluate(async () => {
        await document.fonts.ready
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      })
      const check = async () => {
        for (const error of await page.evaluate(measure, selectors)) errors.push(route + ' ' + width + ' ' + error)
      }
      await check()
      if (route === 'learning/#C01-L01' || route === 'library/#KN005') {
        const frame = await page.locator('.focus-content[data-visible="true"] .focus-surface').boundingBox()
        if (route.startsWith('learning')) frames.set(width, frame)
        else assert.deepEqual(frame, frames.get(width), 'library and course frame at ' + width)
      }
      if (route === 'graph/') {
        const field = page.locator('.graph-toolbar .site-search-field')
        const input = page.locator('#graph-search')
        const detail = page.locator('.graph-detail')
        const frame = () => detail.evaluate(el => {
          const { x, y, width } = el.getBoundingClientRect()
          return [x, y, width]
        })
        assert.equal((await field.boundingBox()).width, 280)
        await input.focus()
        assert.equal((await field.boundingBox()).width, 384)
        await input.blur()
        const action = page.locator('.graph-detail .archive-actions button')
        await action.click()
        await check()
        await action.click()
        await page.goto(new URL('graph/#KN029', base).href)
        await page.locator('#KN029 .graph-pages').waitFor()
        const before = await frame()
        await page.locator('.graph-card:has(a[href$="#KN033"]) .graph-paper-target').click()
        await page.locator('#KN033').waitFor()
        assert.equal(await page.locator('.graph-pages').count(), 0)
        assert.deepEqual(await frame(), before, 'Node detail must not jump when pagination disappears')
        await page.goto(new URL('graph/', base).href)
        await page.locator('#KN005').waitFor()
      }
    }
    console.log(route, 'checked')
  }
  assert.deepEqual(errors, [])
  console.log(views.length * screens.length, 'desktop layouts passed')
} finally {
  await browser.close()
}
