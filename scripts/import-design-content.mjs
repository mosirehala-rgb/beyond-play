import { readFileSync, writeFileSync } from 'node:fs'
import { readRemainingContent } from './read-remaining-content.mjs'
import { resolve } from 'node:path'

const base = process.argv[2]
const targets = {
  design: {
    earlier: ['foundation'],
    files: [
      'G01_游戏基础认知/百科正文_G01-M02_游戏类型与形式.md',
      'G02_游戏机制与玩法/G02-M01_规则设计.md',
      'G02_游戏机制与玩法/G02-M02_玩法设计.md',
    ],
    lessons: ['C01-L03', 'C02-L02'],
  },
  'history-theory': {
    earlier: ['foundation', 'design'],
    files: [
      'G01_游戏基础认知/百科正文_G01-M03_游戏发展历史.md',
      'G01_游戏基础认知/百科正文_G01-M04_游戏理论与学科研究.md',
    ],
    lessons: ['C01-L04'],
  },
  'challenge-rewards': {
    earlier: ['foundation', 'design', 'history-theory'],
    files: [
      'G02_游戏机制与玩法/G02-M03_挑战与难度设计.md',
      'G02_游戏机制与玩法_九模块合集.md',
    ],
    lessons: ['C02-L03', 'C02-L04'],
  },
  'progression-economy': {
    earlier: ['foundation', 'design', 'history-theory', 'challenge-rewards'],
    files: [
      'G02_游戏机制与玩法/G02-M05_成长系统.md',
      'G02_游戏机制与玩法/G02-M06_数值与经济系统.md',
    ],
    lessons: ['C02-L05'],
  },
  'feedback-social': {
    earlier: ['foundation', 'design', 'history-theory', 'challenge-rewards', 'progression-economy'],
    files: [
      'G02_游戏机制与玩法/G02-M07_反馈机制.md',
      'G02_游戏机制与玩法/G02-M08_社交机制.md',
      'G05_游戏设计实践/G05-M02_设计框架.md',
    ],
    lessons: ['C02-L06'],
  },
  'balance-motivation': {
    earlier: ['foundation', 'design', 'history-theory', 'challenge-rewards', 'progression-economy', 'feedback-social'],
    files: [
      'G02_游戏机制与玩法/G02-M09_系统平衡与动态.md',
      'G03_玩家心理与行为/G03-M01_动机心理.md',
    ],
    lessons: ['C03-L01'],
  },
  'cognition-emotion': {
    earlier: ['foundation', 'design', 'history-theory', 'challenge-rewards', 'progression-economy', 'feedback-social', 'balance-motivation'],
    files: [
      'G03_玩家心理与行为/G03-M02_认知心理.md',
      'G03_玩家心理与行为/G03-M03_情绪心理.md',
    ],
    lessons: ['C03-L02', 'C03-L03'],
  },
  'behavior-social': {
    earlier: ['foundation', 'design', 'history-theory', 'challenge-rewards', 'progression-economy', 'feedback-social',
      'balance-motivation', 'cognition-emotion'],
    files: [
      'G03_玩家心理与行为/G03-M04_行为心理.md',
      'G03_玩家心理与行为/G03-M05_社会心理.md',
    ],
    lessons: ['C03-L04'],
  },
  'player-models-regulation': {
    earlier: ['foundation', 'design', 'history-theory', 'challenge-rewards', 'progression-economy', 'feedback-social',
      'balance-motivation', 'cognition-emotion', 'behavior-social'],
    files: [
      'G03_玩家心理与行为/G03-M06_玩家差异与玩家模型.md',
      'G03_玩家心理与行为/G03-M07_元认知与自我调节.md',
    ],
    lessons: ['C03-L05', 'C03-L06'],
  },
  'narrative-audiovisual': {
    earlier: ['foundation', 'design', 'history-theory', 'challenge-rewards', 'progression-economy', 'feedback-social',
      'balance-motivation', 'cognition-emotion', 'behavior-social', 'player-models-regulation'],
    files: [
      'G04_游戏体验设计/G04-M01_游戏叙事.md',
      'G04_游戏体验设计/G04-M02_视听感官与美术.md',
    ],
    lessons: ['C04-L01', 'C04-L02', 'C04-L03'],
  },
  'space-interaction': {
    earlier: ['foundation', 'design', 'history-theory', 'challenge-rewards', 'progression-economy', 'feedback-social',
      'balance-motivation', 'cognition-emotion', 'behavior-social', 'player-models-regulation', 'narrative-audiovisual'],
    files: [
      'G04_游戏体验设计/G04-M03_空间设计.md',
      'G04_游戏体验设计/G04-M04_交互设计.md',
    ],
    lessons: ['C04-L04', 'C04-L05'],
  },
  'haptics-experience': {
    earlier: ['foundation', 'design', 'history-theory', 'challenge-rewards', 'progression-economy', 'feedback-social',
      'balance-motivation', 'cognition-emotion', 'behavior-social', 'player-models-regulation', 'narrative-audiovisual', 'space-interaction'],
    files: [
      'G04_游戏体验设计/G04-M05_触觉与身体交互.md',
      'G04_游戏体验设计/G04-M06_玩家体验结果.md',
    ],
    lessons: ['C04-L06', 'C04-L07'],
  },
  'accessibility-design-thinking': {
    earlier: ['foundation', 'design', 'history-theory', 'challenge-rewards', 'progression-economy', 'feedback-social',
      'balance-motivation', 'cognition-emotion', 'behavior-social', 'player-models-regulation', 'narrative-audiovisual',
      'space-interaction', 'haptics-experience'],
    files: [
      'G04_游戏体验设计/G04-M07_无障碍与多模态体验.md',
      'G05_游戏设计实践/G05-M01_设计思维.md',
    ],
    lessons: ['C05-L01'],
  },
}
targets['remaining-content'] = {
  earlier: ['foundation', ...Object.keys(targets)],
  files: [],
  lessons: ['C00-L01', 'C00-L02', 'C05-L02', 'C05-L03', 'C05-L04', 'C05-L05', 'C05-L06',
    'C06-L01', 'C06-L02', 'C06-L03', 'C06-L04', 'C06-L05', 'C06-L06'],
}
const output = process.argv[3]?.replace(/^--/, '') ?? 'design'
if (!base || !Object.hasOwn(targets, output)) {
  throw new Error(`Usage: node scripts/import-design-content.mjs <source-directory> [${Object.keys(targets).map((name) => `--${name}`).join(' | ')}]`)
}
const target = targets[output]

const read = (name) => readFileSync(resolve(base, name), 'utf8').replace(/^\uFEFF/, '').replaceAll('\r\n', '\n')
const earlier = target.earlier.map((name) =>
  JSON.parse(readFileSync(new URL(`../src/content/${name}.json`, import.meta.url), 'utf8')))
const syllabus = read('基础课程教学脚本_V1.1.md')
const registry = [...read('正式知识节点注册表_V1.0.csv').matchAll(/^(KN\d+),([^,]+),([^,]+),([^,]+),([^,]*),([^\n]*)/gm)]
  .map(([, id, title, domain, module, cross, course]) => ({ id, title, domain, module, cross, course }))
const books = target.files.map((name) => read(`百科全文内容建设/${name}`))
if (output === 'challenge-rewards') {
  books[1] = field(books[1], /^(## G02-M04 奖励设置\n[\s\S]+?)^(?:<a id="g02-m05">|## G02-M05 成长系统)/m)
}
if (output === 'cognition-emotion') {
  // The cognition manuscript's Rxx references are local and overlap the syllabus IDs.
  books[0] = books[0].replace(/(\[|\| )(R\d+)(?=\]|\s+\|)/g, '$1G03-M02-$2')
}
const newLessons = new Set(target.lessons)
const availableLessons = new Set([...earlier.flatMap((batch) => batch.lessons.map(({ id }) => id)), ...newLessons])
const publicSections = new Set(['核心正文', '理论溯源', '经典案例', '设计应用', '常见误区'])
const sourceIdPattern = String.raw`[SR]\d+[a-z]?|(?:G\d{2}-)?M\d{2}-R\d+`
const manuscriptReference = /(G\d{2}-M\d{2}-)(\d{3})(?:[–—～-](\d{3})|((?:[、/]\d{3})*))?/g

function field(text, expression) {
  const value = text.match(expression)?.[1]?.trim()
  if (!value) throw new Error(`Missing ${expression}`)
  return value
}

function blocks(text) {
  const clean = text.replace(/<a id="[^"\n]+"><\/a>/g, '').replace(/^#### (.+)\n/gm, '#### $1\n\n')
  return clean.split(/(^```[^\n]*\n[\s\S]*?^```[ \t]*$)/gm).flatMap((part) => {
    if (part.startsWith('```')) return [{ kind: 'formula', text: part.slice(part.indexOf('\n') + 1, part.lastIndexOf('```')).trim() }]
    return part.trim().split(/\n\s*\n/).filter(Boolean).map((paragraph) => {
      const lines = paragraph.split('\n').map((line) => line.trim())
      if (lines[0].startsWith('#### ')) return { kind: 'subheading', text: lines[0].slice(5) }
      if (lines.every((line) => line.startsWith('|'))) {
        const [headers, , ...rows] = lines.map((line) => line.slice(1, -1).split('|').map((cell) => cell.trim()))
        if (!rows.every((row) => row.length === headers.length)) throw new Error(`Invalid table ${headers.join(' / ')}`)
        return { kind: 'table', headers, rows }
      }
      if (lines.every((line) => line.startsWith('- '))) return { kind: 'list', items: lines.map((line) => line.slice(2)) }
      if (lines.every((line) => /^\d+\.\s+/.test(line))) {
        return { kind: 'list', ordered: true, items: lines.map((line) => line.replace(/^\d+\.\s+/, '')) }
      }
      return { kind: 'paragraph', text: lines.join(' ') }
    })
  })
}

function refs(text) {
  return [...new Set([...text.matchAll(new RegExp(String.raw`\[(${sourceIdPattern})\]`, 'g'))].map((match) => match[1]))]
}

function fromRegistry(title, links = []) {
  const aliases = {
    'MDA 框架': 'MDA框架',
    'Yee 玩家动机研究（MMORPG）': 'Yee玩家动机研究（MMORPG）',
    '示能（affordance）与意符（signifier）': '示能（Affordance）与意符（Signifier）',
  }
  const row = registry.find((item) => item.title === (aliases[title] ?? title))
  if (!row) throw new Error(`Unregistered title: ${title}`)
  const { course, cross, ...record } = row
  return { ...record, courseIds: [...new Set([...(course.match(/C\d+-L\d+/g) ?? []), ...links])].filter((id) => availableLessons.has(id)) }
}

const experiencePrefix = 'G04-M06-'
const accessibilityPrefix = 'G04-M07-'
const bilingualRecord = (sourceId) => sourceId.startsWith(experiencePrefix) || sourceId.startsWith(accessibilityPrefix)
const doubleDiamondSource = 'G05-M01-006'
const experienceReferences = {
  KN156: { related: ['KN084', 'KN131', 'KN135', 'KN152', 'KN153'], sources: [9] },
  KN157: { related: ['KN086', 'KN087', 'KN088', 'KN121', 'KN149'], sources: [7, 9] },
  KN158: { related: ['KN092', 'KN095', 'KN097', 'KN178'], sources: [7, 8, 9, 11, 12] },
  KN159: { related: ['KN119', 'KN156', 'KN160', 'KN161'], sources: [1, 2, 6, 7, 9, 10] },
  KN160: { related: ['KN133', 'KN138', 'KN159', 'KN162'], sources: [1, 3, 4] },
  KN161: { related: ['KN124', 'KN128', 'KN129', 'KN159', 'KN163'], sources: [5, 9, 16] },
  KN162: { related: ['KN069', 'KN106', 'KN107', 'KN108', 'KN110', 'KN160'], sources: [7, 13, 14] },
  KN163: { related: ['KN036', 'KN128', 'KN145', 'KN148', 'KN161'], sources: [9, 15, 16] },
  KN164: { related: ['KN092', 'KN110', 'KN126', 'KN158', 'KN161'], sources: [17, 18] },
}

function bilingualTitle(title) {
  const [, chinese, english] = title.match(/^(.+)（([^）]+)）$/)
  return { canonical: registry.some((row) => row.title === title) ? title : chinese, english }
}

const experienceSourceId = (number) => `G04-M06-R${String(number).padStart(2, '0')}`
const records = books.flatMap((text) => [...text.matchAll(/^## (G\d{2}-M\d{2}-\d{3}) (.+)\n([\s\S]+?)(?=^## |$(?![\s\S]))/gm)])
  .filter(([, sourceId]) => sourceId !== 'G04-M06-008')
  .filter(([, sourceId]) => output !== 'feedback-social' || !sourceId.startsWith('G05-M02-') || sourceId === 'G05-M02-001')
const byManuscript = new Map([...earlier.flatMap((batch) => batch.nodes.map(({ sourceId, id }) => [sourceId, id])),
  ...records.map(([, sourceId, title]) => [sourceId, fromRegistry(bilingualRecord(sourceId) ? bilingualTitle(title).canonical : title).id])])
if (output === 'accessibility-design-thinking') byManuscript.set(doubleDiamondSource, fromRegistry('双钻模型（Double Diamond）').id)
const ruleDistinction = byManuscript.get('G02-M01-002#input-rule-mechanic')
if (ruleDistinction) byManuscript.set('G02-M01-006', ruleDistinction)
const agency = byManuscript.get('G04-M06-009')
if (agency) byManuscript.set('G04-M06-008', agency)

function expandManuscriptReference(prefix, number, end, rest) {
  const suffixes = end ? Array.from({ length: Number(end) - Number(number) + 1 }, (_, offset) =>
    String(Number(number) + offset).padStart(3, '0')) : [number, ...(rest ?? '').split(/[、/]/).filter(Boolean)]
  return suffixes.map((suffix) => prefix + suffix)
}

function readerReferences(text) {
  return text.replace(/八要素的具体解释在 G05-M02-003 统一建设，五要素的入门总览见 G01-M01-005，MDA 的主正文归 G05-M02-001。/g,
    '八要素的具体解释见 Fullerton 的形式要素框架，五要素的入门总览见《G01-M01-005》。MDA 的出处见本条的理论溯源。')
    .replace(/\\\[G05-M02-R01\\\]/g, '[R07]')
    .replace(/\\\[([A-Z\d-]+)\\\]/g, '[$1]')
    .replace(/\\\[ Mechanics Dynamics Aesthetics \\\]/g, '机制（Mechanics） → 动态（Dynamics） → 体验（Aesthetics）')
    .replace(/\\\[ Aesthetics Dynamics Mechanics \\\]/g, '体验（Aesthetics） → 动态（Dynamics） → 机制（Mechanics）')
    .replace('；详细内容归 G03-M04-007 相关条目。', '。')
    .replace('G02-M03-005 失败机制与重试', 'G02-M03-005')
    .replace('完整场景干预设计及相关评价转介 G06-M02-006 与 G06-M07-009。', '完整的场景干预设计还需要结合具体情境和效果评价。')
    .replace('，完整讲解归 G05-M08-016。', '。')
    .replace('，完整正文在 G04-M06-001；', byManuscript.has('G04-M06-001') ? '，详见 G04-M06-001。' : '。')
    .replace('（G04-M03-004）', '')
    .replace('审美和感官体验的效果评价归 G04-M06-001（D10）。', '审美与感官体验的评价可结合玩家报告与实际表现。')
    .replace('实际测试的任务编写、参与者招募、数据分析及报告详见 G05-M08-002（E13）。', '实际测试涉及任务编写、参与者招募、数据分析及报告。')
    .replace('G04-M07-001 至 006', '[[KN165]]及其关联知识')
    .replace('G04-M07-007：关注', '包容性体验设计关注')
    .replace('G07-M02-007：关注文化多样性', '跨文化研究关注文化多样性')
    .replace('G07-M04：关注本地化', '文化适配研究关注本地化')
    .replace('相关玩家动机、能力差异和玩家模型见 G03-M06。', '相关研究见[[KN111]]、[[KN116]]及其关联的玩家模型。')
    .replace('无障碍设计的具体方法见 G04-M07。', '具体设计方法见[[KN165]]和[[KN170]]。')
    .replace(/（G05-M0[3468]）：\*\*/g, '：**')
    .replace('\\[ S\\_{t+1}=S_t+I_t-O_t \\]', '\n```text\nS(t + 1) = S(t) + I(t) − O(t)\n```\n')
    .replace('其中，(S_t) 是当前存量，(I_t) 是流入，(O_t) 是流出。', '其中，S(t) 是当前存量，I(t) 是流入，O(t) 是流出。')
    .replace(manuscriptReference, (_, prefix, number, end, rest) =>
      expandManuscriptReference(prefix, number, end, rest).map((key) => {
        const id = byManuscript.get(key)
        if (!id) throw new Error(`Unresolved inline manuscript reference ${key}`)
        return `[[${id}]]`
      }).join('、'))
}

function numberedSections(text) {
  const prose = text.split(/^### \d+\. 子知识检索入口/m)[0]
  return [...prose.matchAll(/^### (\d+\. .+)\n([\s\S]+?)(?=^#{1,3} |$(?![\s\S]))/gm)]
    .map(([, title, section]) => ({ title, blocks: blocks(readerReferences(section.split(/^-{3,}$/m)[0].replace(/\n[ \t]+(?=\S)/g, ' '))) }))
}

function readRelatedIds(text) {
  return [...text.matchAll(manuscriptReference)]
    .flatMap(([, prefix, number, end, rest]) => expandManuscriptReference(prefix, number, end, rest))
    .map((key) => byManuscript.get(key)).filter(Boolean)
}

function readExperience(sourceId, title, text) {
  const { canonical, english } = bilingualTitle(title)
  const metadata = fromRegistry(canonical, sourceId === 'G04-M06-005' ? ['C04-L01'] : [])
  const sections = numberedSections(text)
  if (sections.length !== 7) throw new Error(`Missing experience section in ${sourceId}`)
  const sectionsByTitle = text.split(/^### 8\. 子知识检索入口\n/m)
  const keywords = [...(sectionsByTitle[1] ?? '').matchAll(/^- G04-M06-\d{3}-[A-Z] (.+)$/gm)].map((match) => match[1].trim())
  if (metadata.id === 'KN163') keywords.push('能动性体验', '行动影响感', '玩家 agency')
  const { related, sources } = experienceReferences[metadata.id]
  return { ...metadata, sourceId, english, keywords, summary: field(text, /^### 1\. 概念定义\s*([\s\S]+?)\n\s*\n/m).replace(/\s+/g, ' '),
    sections, relatedIds: related, sourceIds: sources.map(experienceSourceId) }
}

function readAccessibility(sourceId, title, text) {
  const { canonical, english } = bilingualTitle(title)
  const metadata = fromRegistry(canonical)
  const sections = numberedSections(text)
  if (sections.length < 7) throw new Error(`Missing accessibility section in ${sourceId}`)
  const keywords = field(text, /^\*\*检索关键词：\*\*\s*([\s\S]+?)\n\s*\n/m).replace(/\s+/g, ' ').split('、').map((item) => item.trim())
  const related = field(text, /^\*\*关联知识：\*\*\s*([\s\S]+?)\n\s*\n/m)
  return { ...metadata, sourceId, english, keywords, summary: field(text, /^### 1\. 概念定义\s*([\s\S]+?)\n\s*\n/m).replace(/\s+/g, ' '),
    sections, relatedIds: [...new Set(readRelatedIds(related))], sourceIds: refs(JSON.stringify(sections)) }
}

const remaining = output === 'remaining-content'
  ? readRemainingContent({ root: base, read, registry, earlier, syllabus, availableLessons, blocks })
  : undefined
const nodes = remaining?.nodes ?? records.map(([, sourceId, title, text]) => {
  if (sourceId.startsWith(experiencePrefix)) return readExperience(sourceId, title, text)
  if (sourceId.startsWith(accessibilityPrefix)) return readAccessibility(sourceId, title, text)
  const manuscriptCourses = text.match(/^\*\*关联资源：\*\* (.+)/m)?.[1]?.match(/C\d+-L\d+/g) ?? []
  const extraCourses = []
  if (sourceId.startsWith('G01-M03-') || title.startsWith('虚实融合游戏')) extraCourses.push('C01-L03')
  if (sourceId.startsWith('G02-M04-')) extraCourses.push('C02-L04')
  if (sourceId.startsWith('G02-M05-') || sourceId.startsWith('G02-M06-')) extraCourses.push('C02-L05')
  if (sourceId === 'G03-M02-008') extraCourses.push('C03-L02')
  if (sourceId === 'G03-M04-001') extraCourses.push('C03-L04')
  if (sourceId === 'G03-M05-001') extraCourses.push('C03-L01')
  const metadata = fromRegistry(title, output === 'design' ? extraCourses : [...extraCourses, ...manuscriptCourses])
  const sections = [...text.matchAll(/^### (.+)\n([\s\S]+?)(?=^### |$(?![\s\S]))/gm)]
    .filter(([, name]) => publicSections.has(name.split('｜')[0]) || name === '案例分析')
    .map(([, title, section]) => {
      let body = section.split(/^\*\*关联/m)[0]
      if (sourceId === 'G05-M01-001') {
        body = body.replace(/^#### 4\. 双钻模型[^\n]*\n[\s\S]+?(?=^#### |$(?![\s\S]))/m,
          '#### 4. 双钻模型\n\n[[KN177]]组织问题探索与方案验证的过程。\n\n')
      }
      return { title, blocks: blocks(output === 'design' ? body : readerReferences(body)) }
    })
  const expectedSections = sourceId === 'G05-M02-001' ? publicSections.size - 1 : publicSections.size
  if (sections.length !== expectedSections) throw new Error(`Missing section in ${sourceId}`)
  const related = field(text, /^\*\*关联知识：\*\* (.+)/m)
  const relatedIds = readRelatedIds(related)
  if (sourceId === 'G05-M02-001') relatedIds.push('KN033', 'KN035', 'KN069', 'KN073')
  if (sourceId === 'G05-M01-001') relatedIds.push('KN177')
  return { ...metadata, sourceId, english: field(text, /\*\*英文名称：\*\* (.+)/),
    keywords: field(text, /\*\*检索关键词：\*\* (.+)/).split(/[、；;]/).map((term) => term.trim()),
    summary: field(text, /\*\*一句话解释：\*\* (.+)/), sections, relatedIds: [...new Set(relatedIds)],
    sourceIds: refs(JSON.stringify(sections)), ...(sourceId === 'G02-M01-002' ? { experiment: 'guess-scoring' } : {}) }
})

if (output === 'accessibility-design-thinking') {
  const section = field(books[1], /^#### 4\. 双钻模型[^\n]*\n([\s\S]+?)(?=^#### )/m)
  nodes.push({ ...fromRegistry('双钻模型（Double Diamond）'), sourceId: doubleDiamondSource, english: 'Double Diamond',
    keywords: ['双钻', '发散与收敛', '发现', '定义', '发展', '交付'],
    summary: '双钻模型用两轮发散与收敛组织设计过程，先理解和界定问题，再发展和验证方案。',
    sections: [{ title: '双钻的四个阶段', blocks: blocks(readerReferences(section)) }],
    relatedIds: ['KN172', 'KN173', 'KN174', 'KN176'], sourceIds: ['G05-M01-R03'] })
}

// KN033 has its own registered ID and uses the comparison subsection of the action-rules manuscript.
if (output === 'design') {
  const distinction = blocks(field(books[1], /#### 1\. 操作、机制、规则与状态\n([\s\S]+?)<a id="rule-condition-effect">/))
  nodes.push({ ...fromRegistry('规则、机制、输入操作与状态的区分'), sourceId: 'G02-M01-002#input-rule-mechanic',
    english: 'Rules, Mechanics, Inputs and Game State', keywords: ['规则与机制', '操作映射', '游戏机制', '输入操作', '游戏状态'],
    summary: '输入发出指令，机制给出可以执行的行动，规则规定行动条件与效果，状态记录系统当前的情况。',
    sections: [{ title: '用跳跃区分四个概念', blocks: distinction }],
    relatedIds: ['KN029', 'KN032', 'KN034'], sourceIds: ['S48'], experiment: 'guess-scoring' })
}

const lessons = [...syllabus.matchAll(/^## (\d+\.\d+) (.+?)（(C\d+-L\d+)）\n([\s\S]+?)(?=^#{1,2} |$(?![\s\S]))/gm)]
  .filter(([, , , id]) => newLessons.has(id)).map(([, number, title, id, text]) => {
    const quiz = [...text.matchAll(/^[12]\. (单选|判断)：(.+?)\s*\*\*答案[：:\s]*([A-D]|正确|错误)。\*\*\s*正确反馈：(.+?)错误反馈：(.+)$/gm)]
      .map(([, type, stem, answer, right, wrong]) => {
        const choices = type === '单选' ? [...stem.matchAll(/([A-D])\.(.*?)(?=\s+[A-D]\.|$)/g)] : []
        const options = choices.length ? choices.map(([, , option]) => option.trim().replace(/。$/, '')) : ['正确', '错误']
        const solution = choices.length ? choices.findIndex(([, key]) => key === answer) : options.indexOf(answer)
        if (!options[solution]) throw new Error(`Invalid answer in ${id}`)
        return { prompt: choices.length ? stem.slice(0, choices[0].index).trim() : stem, options, answer: solution, right: right.trim(), wrong: wrong.trim() }
      })
    const practice = text.match(/^3\. 应用：(.+?)\s*\*\*参考答案：\*\*\s*(.+?)\s*\*\*反馈：\*\*\s*(.+)$/m)
    if (quiz.length !== 2 || !practice) throw new Error(`Incomplete exercises in ${id}`)
    const registeredNodes = new Set(registry.filter(({ course }) => (course.match(/C\d+-L\d+/g) ?? []).includes(id)).map((node) => node.id))
    let body = field(text, /### 教学正文\s*([\s\S]+?)### 练习/).replace(/^\*\*知识卡入口：\*\*.*\n\n/m, '')
    if (id === 'C03-L02') {
      body = body.replace('格式塔知觉原则、游戏中的学习理论', '[[KN091]]、[[KN089]]理论')
    }
    if (id === 'C03-L04') {
      body = body.replace('经典条件作用的具体实验、理论发展及其在游戏中的应用，留待百科条目补充专门来源后展开。',
        '具体实验、理论发展及其在游戏中的应用见百科条目 [[KN098]]。')
    }
    if (id === 'C03-L05') {
      body = body.replace('社会比较、群体认同、归属感、合作与竞争心理、玩家社群', '[[KN105]]、[[KN106]]、[[KN107]]、[[KN108]]、玩家社群')
    }
    if (id === 'C04-L02') {
      body = body.replace('世界观构建、情节结构与情境化设计', '[[KN125]]、[[KN127]]与情境化设计')
    }
    if (id === 'C04-L03') {
      body = body.replace('借助格式塔原则', '借助[[KN091]]')
        .replace('角色与场景设计流程、动画与视觉特效、空间音频、动态音频、触觉反馈', '[[KN136]]流程、[[KN137]]、[[KN133]]、触觉反馈')
    }
    if (id === 'C04-L05') {
      body = body.replace('输入方式分类与选择、HUD结构与设计、示能与意符的深入辨析、交互可用性评价',
        '[[KN144]]、[[KN146]]、[[KN150]]、[[KN151]]')
    }
    if (id === 'C04-L06') {
      body = body.replace('等方式。网页课程', '等方式。涉及[[KN152]]或[[KN155]]时，也应提供能完成同一任务的替代方式。网页课程')
    }
    if (id === 'C04-L07') {
      body = body.replace('MDA帮助', '[[KN178]]帮助').replace('自我决定理论可以', '[[KN081]]可以')
        .replace('主观报告可以提供体验信息；', '主观报告可以提供体验信息，比如[[KN158]]和[[KN163]]；')
    }
    if (id === 'C05-L01') body = body.replace('双钻模型将', '[[KN177]]将')
    const inlineNodeIds = new Set([...body.matchAll(/\[\[(KN\d+)\]\]/g)].map((match) => match[1]))
    const linkedNodes = [...earlier.flatMap((batch) => batch.nodes), ...nodes]
      .filter((node) => node.courseIds.includes(id) || registeredNodes.has(node.id) || inlineNodeIds.has(node.id)).map((node) => node.id)
    return { id, number, title, objective: field(text, /\*\*目标：\*\* (.+)/), minutes: Number(field(text, /流程（(\d+)分钟/)),
      body: blocks(body),
      quiz, practice: { prompt: practice[1], reference: practice[2], feedback: practice[3] },
      nodeIds: linkedNodes,
      sourceIds: [...field(text, /\*\*来源：\*\* (.+)/).matchAll(/R\d+/g)].map((match) => match[0]) }
  })

const sources = { ...remaining?.sources }
if (output === 'haptics-experience') {
  const bibliography = field(books[1], /^# 八、参考资源\n([\s\S]+?)^# 九、术语索引/m)
  for (const [, number, entry] of bibliography.matchAll(/^(\d+)\.\s+([\s\S]+?)\s+用途：/gm)) {
    const label = entry.replace(/\s+/g, ' ').replaceAll('*', '').trim()
    const url = label.match(/https:\/\/\S+/)?.[0]
    sources[experienceSourceId(number)] = { label: (url ? label.slice(0, label.indexOf(url)) : label).trim(), url }
  }
}
for (const content of [...books, syllabus]) {
  for (const [, id, label, row] of content.matchAll(new RegExp(String.raw`^\| (${sourceIdPattern}) \| ([^|]+) \|([^\n]*)`, 'gm'))) {
    sources[id] ??= { label: label.split(' [')[0].trim().replaceAll('*', ''),
      url: (label + row).match(/https:\/\/[^\s)；|]+/)?.[0] }
  }
  for (const [, bracketedId, numberedId, label, url] of content.matchAll(/^- (?:\*\*\[(M\d{2}-R\d+)\]\*\*|(M\d{2}-R\d+)\.) (.+?)\s+\[[^\]\n]+\]\((https:\/\/[^)\n]+)\)/gm)) {
    sources[bracketedId ?? numberedId] ??= { label: label.trim().replaceAll('*', ''), url }
  }
}
const usedSources = new Set([...nodes, ...lessons].flatMap(({ sourceIds }) => sourceIds))
const priorSources = Object.assign({}, ...earlier.map((batch) => batch.sources))
for (const id of usedSources) {
  if (!sources[id] && !priorSources[id]) throw new Error(`Missing source ${id}`)
}
nodes.sort((a, b) => a.id.localeCompare(b.id))
writeFileSync(new URL(`../src/content/${output}.json`, import.meta.url), JSON.stringify({ nodes, lessons,
  sources: Object.fromEntries(Object.entries(sources).filter(([id]) => usedSources.has(id) && !priorSources[id])) }, null, 2) + '\n')
console.log(`Imported ${nodes.length} knowledge articles and ${lessons.length} lessons`)
