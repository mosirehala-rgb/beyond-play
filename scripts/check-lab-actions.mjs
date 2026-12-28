// Local production preview only. Writes practice data to a disposable Chrome profile.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'

const { chromium } = createRequire(import.meta.url)('playwright')
const base = new URL(process.argv[2] || 'http://127.0.0.1:4174/beyond-play/')
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname))
const source = readFileSync(new URL('../src/scene/content/Experiments.tsx', import.meta.url), 'utf8')
const ids = Array.from(source.matchAll(/^  '(C\d+-L\d+)':/gm), match => match[1])
assert.equal(ids.length, 33)
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH })
const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' })
const errors = []
page.on('pageerror', e => errors.push(e.message))
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
page.setDefaultTimeout(12000)
const root = page.locator('.lab-detail .reading-article')
const saved = page.locator('.lab-detail > header .lab-result-summary')
const check = () => root.locator('input[type=checkbox]').first().press('Space')
const state = () => root.evaluate(el => [el.innerText, ...Array.from(el.querySelectorAll('button,input,select'),
  n => [n.disabled, n.checked, n.value, n.getAttribute('aria-pressed')])])

async function click(...labels) {
  for (const hasText of labels) await root.locator('button:visible').filter({ hasText }).first().click()
}

async function worksheet(id) {
  if (['C06-L01', 'C06-L02', 'C06-L05', 'C06-L06'].includes(id)) await root.locator('button').first().click()
  if (id === 'C04-L07') await root.locator('select').first().selectOption({ index: 1 })
  for (const field of await root.locator('textarea').all()) await field.fill('本地验收 ' + id + ' 观察操作次数并记录体验')
  for (const box of await root.locator('input[type=checkbox]').all()) await box.press('Space')
  await root.locator('button[type=submit]').click()
  if (id === 'C04-L07') {
    const [download] = await Promise.all([page.waitForEvent('download'), click('下载 Markdown')])
    assert.ok(readFileSync(await download.path(), 'utf8').includes('本地验收 ' + id))
  } else await saved.waitFor()
}

async function exercise(id) {
  switch (id) {
    case 'C02-L01':
      for (let i = 0; i < 6; i++) {
        await root.locator('.experiment-moves button').nth(i % 3).click()
        await root.locator('.experiment-actions button').first().click()
      }
      return
    case 'C02-L02': return click('购买种子', '种植', '收获', '出售')
    case 'C02-L03':
      await click('记录为 A 组')
      await root.locator('input[type=range]').first().press('ArrowRight')
      return click('记录为 B 组')
    case 'C02-L04':
      await click('操作 A')
      await check()
      return click('操作 B')
    case 'C02-L05': return root.locator('#resource-demand').press('End')
    case 'C02-L06':
      await click('开始 A 组')
      await root.locator('button[data-open=true]').first().click()
      await root.locator('#mda-fall-time').selectOption({ index: 1 })
      await click('开始 B 组')
      return root.locator('button[data-open=false]').first().click()
    case 'C03-L01': return click('享受探索的过程', '自主性', '检查匹配')
    case 'C03-L02':
      for (const version of ['A 版', 'B 版']) {
        await click(version, '查看任务单', '领取空盒', '放入标本', '贴上标签', '扫描编号', '归还工具')
      }
      return
    case 'C03-L03':
      await click('紧张')
      return root.locator('button').filter({ hasText: '好奇' }).last().click()
    case 'C03-L04': return click('100% 得 5 分', '50% 得 10 分')
    case 'C03-L05': return click('按步骤查看提示', '核对需求')
    case 'C03-L06': return click('高难度', /^A$/, '下一题')
    case 'C04-L01': return click('门框灯随倒计时闪动', '甲在门前停了', '查看关联反馈')
    case 'C04-L02': return click(/^气象记录$/, '故障日志', /^残缺档案$/)
    case 'C04-L03':
      await click('展厅草图')
      return check()
    case 'C04-L04':
      await click('地标')
      return root.locator('[data-cell="2"]').click()
    case 'C04-L05':
      await click('打开详情')
      return check()
    case 'C04-L06':
      await check()
      return click('切换门状态', '尝试通过')
    case 'C05-L04': return click('采集', '建设')
    default: return worksheet(id)
  }
}

try {
  await page.goto(new URL('lab/#' + ids[0], base).href)
  await root.waitFor()
  for (const id of ids) {
    await page.goto(new URL('lab/#' + id, base).href)
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    const before = await state()
    await exercise(id)
    assert.notDeepEqual(await state(), before, id + ' did not respond')
    if (await root.locator('button:enabled').filter({ hasText: '保存本次结果' }).count()) {
      await click('保存本次结果')
      await saved.waitFor()
    }
    if (id === 'C02-L02') await click('重新排列')
    if (id === 'C05-L04') await click('重置')
    if (id === 'C04-L04') await click('恢复初始地图')
  }
  assert.deepEqual(errors, [])
  console.log('Lab interactions passed for ' + ids.length + ' exercises')
} catch (error) {
  console.error(page.url(), errors)
  throw error
} finally {
  await browser.close()
}
