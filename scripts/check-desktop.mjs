// Local desktop audit. Run with the same Playwright environment as check-layout.mjs.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import fs from 'node:fs'

const { chromium } = createRequire(import.meta.url)('playwright')
const base = new URL(process.argv[2] || 'http://127.0.0.1:4173/beyond-play/')
assert.ok(['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname))
const files = fs.readdirSync('src/content').filter(file => file.endsWith('.json'))
  .map(file => JSON.parse(fs.readFileSync('src/content/' + file, 'utf8')))
const knowledge = files.flatMap(file => file.nodes ?? []).map(node => node.id)
const lessons = files.flatMap(file => file.lessons ?? []).map(lesson => lesson.id)
const publications = JSON.parse(fs.readFileSync('src/generated/library-publications.json', 'utf8')).map(item => item.id)
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH })
const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' })
const errors = []
page.on('pageerror', error => errors.push(error.message))
const button = name => page.getByRole('button', { name, exact: true })
async function visit(route, selector) {
  await page.goto(new URL(route, base).href)
  await page.locator('.focus-content[data-visible=true] ' + selector).first().waitFor()
  await page.evaluate(() => document.fonts.ready)
}

// Use the same route subscriptions without adding a browser history entry for every record.
async function sweep(route, ids, selector) {
  await visit(route + '/#' + ids[0], selector)
  const failures = await page.evaluate(async ({ ids, selector }) => {
    const issues = []
    let detailOrigin
    for (const id of ids) {
      history.replaceState(null, '', '#' + id)
      window.dispatchEvent(new PopStateEvent('popstate'))
      await new Promise(resolve => requestAnimationFrame(resolve))
      const surface = document.querySelector('.focus-content[data-visible=true] .focus-surface')
      const root = surface?.querySelector(selector)
      if (!root || (root.id && root.id !== id) || (selector === '.graph-reading' && !root.querySelector('article#' + id))) {
        issues.push(id + ' missing')
        continue
      }
      for (const section of root.querySelectorAll('.related-section')) {
        if (section.open || section.querySelector('.related-count').textContent !== String(section.querySelectorAll('.study-card').length)) {
          issues.push(id + ' unexpected initial related section state or count')
        }
      }
      for (const details of root.querySelectorAll('details')) details.open = true
      for (const card of root.querySelectorAll('.library-related-list > li')) {
        const primary = card.querySelector(':scope > a[href]')
        const graph = card.querySelector('.lesson-knowledge-graph')
        if (!primary || getComputedStyle(primary, '::after').position !== 'absolute' ||
          (graph && Number(getComputedStyle(graph).zIndex) <= Number(getComputedStyle(primary, '::after').zIndex))) {
          issues.push(id + ' invalid related card link')
        }
        if (primary?.href.includes('/learning#') && !card.querySelector('.learning-status')) {
          issues.push(id + ' missing related course status')
        }
      }
      const parts = root.querySelectorAll('header, section, article, .reading-paragraph, .case-story, .graph-layout, .graph-card, .lesson-guide, li, .reading-options, button, legend, summary, table')
      for (const el of [surface, root, ...parts]) {
        if (!el.clientWidth || el.scrollWidth <= el.clientWidth + 2 || el.closest('svg,.content-table')) continue
        if (el !== surface && el !== root && ['auto', 'scroll'].includes(getComputedStyle(el).overflowX)) continue
        // Diagram connectors intentionally span the space between steps. Check text bounds separately.
        if (el.matches('.feature-trail[data-illustrated] li, .knowledge-diagram li')) {
          const row = el.parentElement.getBoundingClientRect()
          const outside = [...el.children].some(child => {
            const box = child.getBoundingClientRect()
            return box.left < row.left - 1 || box.right > row.right + 1
          })
          if (!outside && el.parentElement.scrollWidth <= el.parentElement.clientWidth + 2) continue
        }
        issues.push(id + ' overflow in ' + el.tagName + '.' + el.className)
      }
      if (selector === '.graph-reading') {
        const box = root.querySelector('.graph-detail').getBoundingClientRect()
        detailOrigin ??= box
        if (box.x !== detailOrigin.x || box.y !== detailOrigin.y || box.width !== detailOrigin.width) {
          issues.push(id + ' changed the graph detail position')
        }
      }
      const cards = [...root.querySelectorAll('.graph-card')].map(card => card.getBoundingClientRect())
      if (cards.some((a, i) => cards.slice(i + 1).some(b =>
        a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1))) {
        issues.push(id + ' overlapping graph cards')
      }
    }
    return issues
  }, { ids, selector })
  errors.push(...failures)
  console.log(selector, ids.length, 'checked, issues:', failures.length)
}

async function checkKnowledgeFilters(scope, label) {
  const types = scope.getByRole('group', { name: label, exact: true })
  const modules = scope.getByRole('group', { name: '知识模块', exact: true })
  assert.equal(await modules.count(), 0)
  const nodes = files.flatMap(file => file.nodes ?? []).sort((a, b) => a.id.localeCompare(b.id))
  const domains = [...new Set(nodes.map(node => node.domain))]
  for (const domain of domains) {
    await types.getByRole('button', { name: domain, exact: true }).click()
    const expected = [...new Set(nodes.filter(node => node.domain === domain).map(node => node.module))]
    const options = modules.getByRole('button')
    assert.equal(await options.count(), expected.length + 1)
    assert.equal(await options.first().getAttribute('aria-pressed'), 'true')
    assert.deepEqual(await modules.locator('.filter-number').allTextContents(), expected.map((_, i) => String(i + 1)))
    assert.ok(await modules.locator('.filter-options').evaluate(n => n.scrollWidth <= n.clientWidth))
    for (const name of expected) assert.equal(await modules.getByRole('button', { name, exact: true }).count(), 1)
    await options.first().press('End')
    assert.equal(await options.last().getAttribute('aria-pressed'), 'true')
  }
  await types.getByRole('button', { name: '全部', exact: true }).click()
  assert.equal(await modules.count(), 0)
  console.log(label, domains.length, 'groups, module numbers and resets checked')
}

async function checkMultiChoice() {
  const status = page.getByRole('group', { name: '学习状态', exact: true })
  const learned = status.getByRole('button', { name: '已学', exact: true })
  const favorite = status.getByRole('button', { name: '已收藏', exact: true })
  const tokens = page.locator('.graph-result-heading .filter-slot[data-active=true]')
  await favorite.click()
  assert.equal(await tokens.count(), 1)
  assert.equal(await tokens.evaluateAll(nodes => nodes.flatMap(n => n.getAnimations({ subtree: true })).length), 0)
  await favorite.press('ArrowLeft')
  assert.equal(await learned.getAttribute('aria-pressed'), 'false')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.keyboard.press('Space')
  assert.equal(await tokens.count(), 2)
  const animations = el => el.getAnimations({ subtree: true }).map(a => a.animationName)
  assert.ok((await learned.evaluate(animations)).includes('picker-tick-pop'))
  assert.ok((await tokens.first().evaluate(animations)).includes('picker-token-land'))
  assert.deepEqual(await tokens.evaluateAll(nodes => nodes.map(n => n.style.transform)), ['translateX(20px)', 'translateX(0px)'])
  await favorite.click()
  assert.equal(await tokens.count(), 1)
  assert.equal(await tokens.evaluate(el => el.style.transform), 'translateX(0px)')
  await favorite.click()
  await status.getByRole('button', { name: '全部' }).click()
  assert.equal(await tokens.count(), 0)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const id of ['C03-L01', 'C03-L03', 'C03-L05', 'C04-L01']) {
    await visit('lab/#' + id, '.multi-choice')
    for (const group of await page.locator('.multi-choice').all()) {
      const options = group.locator('button[aria-pressed]')
      await options.first().click()
      await options.last().click()
      assert.equal(await group.locator('.filter-slot[data-active=true]').count(), 2)
      await options.first().click()
      assert.equal(await group.locator('[aria-pressed=true]').count(), 1)
      assert.equal(await options.last().getAttribute('aria-pressed'), 'true')
    }
  }
  console.log('Multi-select order, keyboard, motion preferences, resets and practice groups checked')
}

async function checkLibraryPages() {
  await visit('library/', '.library-results')
  const firstCard = page.locator('.library-result').first()
  const background = () => firstCard.evaluate(el => getComputedStyle(el).backgroundColor)
  await page.mouse.move(2, 2)
  const resting = await background()
  const { width, height } = await firstCard.boundingBox()
  const corner = { position: { x: width - 8, y: height - 8 } }
  await firstCard.hover(corner)
  assert.notEqual(await background(), resting, 'Hovering the padding must highlight the whole card')
  const destination = await firstCard.locator('.library-result-title a').getAttribute('href')
  await firstCard.click(corner)
  await page.waitForURL(new URL(destination, base).href)
  await page.getByRole('link', { name: '返回检索' }).click()
  const original = await page.locator('.library-resource-count').innerText()
  await checkKnowledgeFilters(page.locator('#library-filters'), '知识类型')
  assert.equal(await page.locator('.library-resource-count').innerText(), original)
  const filters = page.locator('#library-filters .filter-options')
  assert.ok(await filters.evaluateAll(rows => rows.length === 3 && rows.every(n => n.scrollWidth <= n.clientWidth)))
  assert.ok(await filters.last().evaluate(n => n.lastElementChild.offsetTop > n.firstElementChild.offsetTop))
  assert.equal(await page.locator('form[role=search] button[type=submit]').count(), 0)
  await button('游戏文化、社会与产业').click()
  const input = page.getByLabel('跳转到页码')
  await input.fill('6')
  await input.press('Enter')
  assert.equal(await page.locator('.library-result').count(), 8)
  assert.equal(await page.locator('.library-bookshelf').count(), 0)
  await input.fill('8')
  await input.press('Enter')
  assert.equal(await page.locator('.library-bookshelf .shelf-item').count(), 12)
  await button('清除筛选').click()
  // A type can end on a shorter page. Check every resource ID, not just page sizes.
  const count = parseInt(await page.locator('.library-resource-count').innerText(), 10)
  const ids = await page.evaluate(async count => {
    const next = document.querySelector('.library-catalog-heading button[aria-label="下一页"]')
    const ids = []
    const types = new Set()
    const limits = { knowledge: 10, book: 12, paper: 12, lesson: 8, reference: 8 }
    let previous
    for (let index = 0; index < count; index++) {
      const cards = document.querySelectorAll('.library-catalog [data-resource-id]')
      const type = document.querySelector('.library-catalog').dataset.resourceType
      if (!limits[type] || cards.length < 2 || cards.length > limits[type]) throw Error('Unexpected page size: ' + type)
      if (previous !== type && cards.length !== limits[type]) throw Error('Incomplete first page: ' + type)
      if (previous !== type && types.has(type)) throw Error('Split group: ' + type)
      previous = type
      types.add(type)
      const kinds = new Set(Array.from(cards, card => card.querySelector('.library-resource-type')?.textContent
        ?? (card.querySelector('.shelf-book-photo') ? 'book' : 'paper')))
      if (kinds.size !== 1) throw Error('Mixed types on a page')
      for (const card of cards) {
        card.scrollIntoView({ block: 'center', behavior: 'instant' })
        const primary = card.querySelector('a[href]')
        const related = card.querySelector('.library-result-detail a')
        const hit = (x, y) => document.elementFromPoint(x, y)?.closest('a')
        const { left, top, right, bottom } = card.getBoundingClientRect()
        for (const x of [left + 8, right - 8]) {
          for (const y of [top + 8, bottom - 8]) {
            if (!primary || hit(x, y) !== primary) throw Error('Inactive corner on ' + card.dataset.resourceId)
          }
        }
        if (related && related !== primary) {
          const box = related.getClientRects()[0]
          if (hit(box.x + box.width / 2, box.y + box.height / 2) !== related) {
            throw Error('Blocked knowledge link on ' + card.dataset.resourceId)
          }
        }
      }
      ids.push(...Array.from(cards, card => card.dataset.resourceId))
      if (next.disabled) break
      next.click()
      await new Promise(resolve => setTimeout(resolve, 0))
    }
    return ids
  }, count)
  assert.equal(ids.length, count)
  assert.equal(new Set(ids).size, count)
  assert.ok(await button('下一页').isDisabled())
  const jump = page.getByLabel('跳转到页码')
  await jump.fill('13')
  await jump.press('Enter')
  const first = page.locator('.library-result-title a').first()
  const href = await first.getAttribute('href')
  await first.click()
  await page.getByRole('link', { name: '返回检索' }).click()
  assert.equal(await jump.inputValue(), '13')
  assert.equal(await first.getAttribute('href'), href)
  await button('书籍').click()
  assert.ok(await button('上一页').isDisabled())
  await button('下一页').click()
  await button('出版时间').click()
  assert.ok(await button('上一页').isDisabled())
  await button('清除筛选').click()
  await page.locator('#library-query').fill('KN001')
  await page.locator('#library-query').press('Enter')
  await page.locator('article#KN001').waitFor()
  await page.getByRole('link', { name: '返回检索' }).click()
  await page.locator('#library-query').fill('no-matches-test-404')
  await page.locator('.search-empty').waitFor()
  assert.equal(await page.locator('.result-pager').count(), 0)
  console.log('Wrapped filters, navigation and', count, 'unique library entries checked')
}

async function checkChapters() {
  await visit('journal/#progress', '.journal-chapters')
  const resume = page.locator('.journal-resume')
  assert.ok(await resume.evaluate(el => {
    const heading = el.querySelector('h3').getBoundingClientRect()
    const link = el.querySelector('a').getBoundingClientRect()
    return link.left > heading.right && link.top < heading.bottom && !el.querySelector('p')
  }))
  const grid = page.locator('.journal-chapters')
  const cards = grid.locator('details')
  for (const card of await cards.all()) {
    await card.locator('summary').click()
    assert.equal(await grid.locator('[open]').count(), 1)
    assert.ok(await card.evaluate(el => el.open && el.clientWidth === el.parentElement.clientWidth))
    assert.ok(await card.evaluate(el => {
      const tags = Array.from(el.querySelectorAll('li .learning-status'), tag => tag.getBoundingClientRect())
      return tags.length && tags.every((a, i) => tags.slice(i + 1).every(b =>
        a.right <= b.left || b.right <= a.left || a.bottom + 7 <= b.top || b.bottom + 7 <= a.top))
    }))
    assert.equal(await card.evaluate(el => el.getAnimations().length), 0)
  }
  await cards.last().locator('summary').press('Enter')
  assert.equal(await grid.locator('[open]').count(), 0)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.waitForFunction(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))))
  const animation = await grid.evaluate(async grid => {
    const card = grid.children[3]
    const before = card.getBoundingClientRect()
    card.querySelector('summary').click()
    const moving = Array.from(grid.children).filter(n => n.getAnimations().length).length
    const heights = card.getAnimations().flatMap(a => a.effect.getKeyframes().map(k => parseFloat(k.height))).filter(Number.isFinite)
    await Promise.all(grid.getAnimations({ subtree: true }).map(a => a.finished))
    const expanded = card.getBoundingClientRect()
    card.querySelector('summary').click()
    await Promise.all(grid.getAnimations({ subtree: true }).map(a => a.finished))
    const after = card.getBoundingClientRect()
    return moving > 1 && Math.max(...heights) > expanded.height && expanded.width > before.width && expanded.height > before.height &&
      before.height === after.height && before.width === after.width
  })
  assert.ok(animation)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  console.log('Exclusive journal panels, layout, motion and lesson labels checked')
}

async function checkJournalOverview() {
  const meters = () => page.locator('.journal-overview .block-range').evaluateAll(items => items.map(el => [el.valueAsNumber, Number(el.max)]))
  await visit('journal/#practice', '.journal-overview')
  assert.deepEqual(await meters(), [[lessons.length, lessons.length], [0, knowledge.length], [0, lessons.length]])
  await visit('journal/?sample=practice#practice', '.journal-filters .filter-number')
  const attempts = page.locator('.journal-attempt')
  const summaries = page.locator('.journal-attempt > summary')
  await summaries.first().click()
  assert.equal(await attempts.first().evaluate(el => el.getAnimations().length), 0)
  await summaries.nth(1).press('Enter')
  assert.deepEqual(await attempts.evaluateAll(items => items.map(el => el.open)), [false, true, false, false])
  await summaries.nth(1).press('Space')
  assert.equal(await page.locator('.journal-attempt[open]').count(), 0)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))))
  const rebound = await attempts.first().evaluate(async card => {
    card.querySelector('summary').click()
    const animations = card.getAnimations()
    const heights = animations.flatMap(a => a.effect.getKeyframes().map(k => parseFloat(k.height))).filter(Number.isFinite)
    await Promise.all(animations.map(a => a.finished))
    return Math.max(...heights) > card.getBoundingClientRect().height
  })
  assert.ok(rebound)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const courses = page.getByRole('group', { name: '课程', exact: true })
  const icons = courses.locator('.filter-number')
  assert.deepEqual(await icons.allTextContents(), ['0', '0', '1'])
  await icons.first().click()
  assert.equal(await courses.locator('[aria-pressed=true] .filter-number').innerText(), '0')
  assert.equal(await page.locator('.journal-filters .filter-slot[data-active=true] .filter-number').innerText(), '0')
  assert.equal(await page.locator('.journal-attempt').count(), 2)
  await page.keyboard.press('End')
  assert.equal(await courses.locator('[aria-pressed=true] .filter-number').innerText(), '1')
  assert.equal(await page.locator('.journal-attempt').count(), 1)
  assert.equal(await page.locator('.journal-overview > div:last-child dd').first().innerText(), '4 条')
  assert.deepEqual(await meters(), [[lessons.length, lessons.length], [0, knowledge.length], [3, lessons.length]])
  const sliders = page.locator('.journal-meter .block-range')
  const saved = () => page.evaluate(() => localStorage.getItem('knowledge-room:knowledge-archive'))
  const before = await saved()
  const counts = await meters()
  for (const [i, [value, max]] of counts.entries()) {
    const slider = sliders.nth(i)
    const rect = await slider.boundingBox()
    const end = value === max ? 0 : max
    await page.mouse.move(rect.x + (end ? rect.width - 1 : 1), rect.y + rect.height / 2)
    await page.mouse.down()
    assert.equal(await slider.inputValue(), String(end))
    await page.mouse.move(rect.x + rect.width + 16, rect.y - 16)
    await page.mouse.up()
    assert.deepEqual(await meters(), counts)
    assert.equal(await slider.evaluate(el => Number(el.parentElement.style.getPropertyValue('--position'))), value / max)
    await slider.press(end ? 'End' : 'Home')
    assert.deepEqual(await meters(), counts)
  }
  assert.equal(await saved(), before)
  console.log('Journal chapter numbers, filters, practice coverage and slider return checked')
}

async function checkDisclosures() {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  for (const [route, selectors] of [
    ['learning/#C02-L03', ['#lesson-reading', '#lesson-practice', '#lesson-links', '.course-reading > .reading-sources']],
    ['library/#KN003', ['.feature-reveal', '.presentation-reading']],
    ['library/#KN005', ['.reading-links [data-related="lessons"]', '.reading-links [data-related="knowledge"]']],
    ['graph/#KN005', ['.graph-detail .related-section']],
    ['cases/#C02-L03', ['.case-related .related-section']],
    ['lab/#C04-L05', ['.course-interface-preview']],
    ['lab/#C04-L06', ['.lab-detail details']],
    ['journal/#achievements', ['.journal-growth-rules']],
    ['journal/?sample=learned#progress', ['.knowledge-card']],
  ]) {
    await visit(route, selectors[0])
    for (const selector of selectors) {
      const result = await page.locator(selector).first().evaluate(async card => {
        const trigger = card.querySelector('summary, button[aria-expanded]')
        const sounds = []
        const play = HTMLMediaElement.prototype.play
        HTMLMediaElement.prototype.play = function () {
          if (this.src.includes('switch-click')) sounds.push(this.playbackRate)
          return play.call(this)
        }
        try {
          const heights = [card.offsetHeight]
          const overshoots = []
          for (const opening of [true, false]) {
            trigger.click()
            const motion = card.getAnimations().find(a => a.id === 'disclosure-height')
            if (!motion) return null
            const frames = motion.effect.getKeyframes().map(f => parseFloat(f.height))
            await motion.finished
            heights.push(card.offsetHeight)
            if (Math.abs(card.offsetHeight - frames.at(-1)) > 1) return 'height changed after animation'
            overshoots.push(opening ? Math.max(...frames) > frames.at(-1) : Math.min(...frames) < frames.at(-1))
          }
          return { sounds, overshoots, restored: heights[1] > heights[0] && heights[2] === heights[0] }
        } finally { HTMLMediaElement.prototype.play = play }
      })
      assert.deepEqual(result, { sounds: [1.28, .98], overshoots: [true, true], restored: true }, selector)
    }
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await visit('learning/#C02-L03', '#lesson-practice')
  await page.locator('#lesson-reading > summary').press('Enter')
  await page.locator('.lesson-actions [aria-controls="lesson-practice"]').click()
  await page.locator('#lesson-practice details > summary').first().press('Space')
  assert.equal(await page.locator('#lesson-reading[open], #lesson-practice[open], #lesson-practice details[open]').count(), 3)
  assert.equal(await page.locator('details').evaluateAll(cards => cards.flatMap(c => c.getAnimations()).length), 0)
  console.log('Disclosure springs, per-action cues, nested panels, keyboard and reduced motion checked')
}

async function checkCursors() {
  await page.addInitScript(() => {
    window.addEventListener('pointermove', e => {
      window.cursorPoint = [e.clientX, e.clientY]
    }, true)
  })
  const expect = async kind => {
    assert.equal(await page.locator('.site-cursor-layer, .site-cursor-position').count(), 0)
    await page.waitForFunction(k => {
      const hit = document.elementFromPoint(...window.cursorPoint)
      const cursor = getComputedStyle(hit).cursor
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
      return cursor.includes('/cursors/' + k + '.svg') && cursor.includes('blob:') === !reduced
    }, kind, { timeout: 4000 })
  }
  await visit('cases/', '.case-cards')
  await page.locator('.site-search-trigger').hover()
  await expect('text')
  await page.locator('.case-open').hover()
  await expect('link')
  const card = page.locator('.case-card[data-featured=true] img')
  await card.hover()
  await expect('grab')
  await page.mouse.down()
  await expect('grabbing')
  const search = page.locator('.case-home-header input')
  const box = await search.boundingBox()
  await page.mouse.move(box.x, box.y + box.height / 2, { steps: 8 })
  await expect('grabbing')
  await page.mouse.up()
  await search.hover()
  await expect('text')

  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await visit('lab/#C04-L04', '.course-level-tools')
  await page.mouse.move(4, 4)
  await expect('arrow')
  const first = await page.evaluate(() => getComputedStyle(document.elementFromPoint(4, 4)).cursor)
  await page.waitForFunction(previous => getComputedStyle(document.elementFromPoint(4, 4)).cursor !== previous, first)
  await page.mouse.move(-20, -20)
  await page.waitForFunction(() => !document.querySelector('[style*="cursor:"]'))
  await page.mouse.move(4, 4)
  await expect('arrow')
  await page.locator('.course-level-tools button').nth(1).hover()
  await expect('grab')
  await page.mouse.down()
  const cell = page.locator('.course-level-grid [data-cell="2"]')
  const target = await cell.boundingBox()
  await page.mouse.move(target.x + 16, target.y + 16, { steps: 4 })
  await expect('grabbing')
  await page.mouse.up()
  await expect('link')
  assert.equal(await cell.getAttribute('data-piece'), 'platform')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  console.log('Cursor states, cat motion preferences and drag across controls checked')
}

async function checkStates() {
  await visit('journal/#practice', '.journal-filters')
  const selected = button('实验')
  await selected.click()
  await page.mouse.move(1, 1)
  const colors = () => selected.evaluate(el => [getComputedStyle(el).color, getComputedStyle(el).backgroundColor])
  const normal = await colors()
  assert.notEqual(normal[0], normal[1])
  await selected.hover()
  assert.deepEqual(await colors(), normal)
  assert.equal(await selected.getAttribute('aria-pressed'), 'true')
  await selected.press('Home')
  assert.equal(await button('全部').getAttribute('aria-pressed'), 'true')
  assert.ok(await button('全部').evaluate(el => el.matches(':focus-visible') && getComputedStyle(el).outlineStyle !== 'none'))

  await visit('lab/', '.lab-results')
  await button('下一页').click()
  assert.equal(await page.locator('.lab-results').evaluate(el => el.getAnimations().length), 0)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.evaluate(() => {
    window.pageEntered = false
    document.addEventListener('animationstart', e => {
      if (e.animationName === 'page-enter' && e.target.matches('.lab-results')) window.pageEntered = true
    })
  })
  await button('上一页').click()
  await page.waitForFunction(() => window.pageEntered)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await button('互动实验').click()
  await button('学习导入').click()
  await page.locator('.search-empty').waitFor()
  assert.equal(await page.locator('.lab-pages').count(), 0)
  await button('清除筛选').click()
  const links = []
  for (;;) {
    links.push(...await page.locator('.lab-result-link').evaluateAll(items => items.map(el => el.href)))
    if (await button('下一页').isDisabled()) break
    assert.ok(links.length < lessons.length)
    await button('下一页').click()
  }
  assert.equal(new Set(links).size, 33)
  assert.equal(links.length, 33)
  console.log('Hover, keyboard, motion preferences and pagination checked')
}

try {
  // This archive exists only in this disposable context.
  await page.addInitScript(ids => {
    const progress = Object.fromEntries(ids.map(id => [id, { completedAt: Date.now() }]))
    const practice = location.search === '?sample=practice'
      ? ['C00-L01', 'C00-L01', 'C00-L02', 'C01-L01'].map((lessonId, i) => ({
        id: String(i), lessonId, title: '练习', kind: 'quiz', at: Date.now(), from: 'learning', fields: { 答案: '示例' },
      })) : []
    const learned = location.search === '?sample=learned' ? ['KN001'] : []
    localStorage.setItem('knowledge-room:knowledge-archive', JSON.stringify({ progress, practice, learned }))
  }, lessons)
  await checkCursors()
  await checkStates()
  await checkDisclosures()
  await checkJournalOverview()
  await checkChapters()
  await checkLibraryPages()
  await visit('graph/', '.graph-toolbar')
  await button('浏览知识点').click()
  await checkKnowledgeFilters(page.locator('.graph-scope'), '知识领域')
  await checkMultiChoice()
  await visit('cases/', '.case-card')
  const cases = await page.locator('.case-card a').evaluateAll(items => items.map(el => el.hash.slice(1)))
  assert.equal(cases.length, 90)
  await sweep('cases', cases, '.case-detail')
  await sweep('learning', lessons, '.course-reading')
  await sweep('library', knowledge, '.library-article')
  await sweep('library', publications, '.library-publication')
  await sweep('graph', knowledge, '.graph-reading')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
