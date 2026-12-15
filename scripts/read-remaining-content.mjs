import { readdirSync } from 'node:fs'

const aliases = {
  'G05-M02-002': 'KN179', 'G05-M02-003': 'KN180', 'G05-M04-002': 'KN190',
  'G05-M07-006': 'KN212', 'G05-M07-007': 'KN213', 'G05-M08-006': 'KN220',
  'G06-M04-002': 'KN248', 'G06-M06-008': 'KN262', 'G07-M02-002': 'KN279',
}
const supplements = {
  'G05-M02-004': 'KN181', 'G05-M03-007': 'KN188', 'G05-M08-015': 'KN228',
  'G05-M08-016': 'KN229', 'G07-M02-008': 'KN285', 'G07-M04-007': 'KN297',
}
const redirects = { 'G04-M06-008': 'KN163', 'G06-M07-008': 'KN260', 'G02-M01-006': 'KN033' }
const articleHeading = /^## (G\d{2}-M\d{2}-\d{3}) ([^\n]+)\n([\s\S]+?)(?=^#{1,2} |$(?![\s\S]))/gm
const citation = /\[((?:G\d{2}-M\d{2}-)?R\d+[a-z]?)\]/g
const nodeReference = /(G\d{2}-M\d{2}-)(\d{3})(?:[—–～-](\d{3})|((?:[、/]\d{3})*))?/g

function compact(value) {
  return value.replace(/\\$/gm, '').replace(/\s+/g, ' ').trim()
}

function metadata(text, field) {
  const header = text.split(/^### /m)[0]
  const pattern = new RegExp('^[ \\t]*(?:-\\s+)?\\*\\*' + field + '：\\*\\*[ \\t]*([\\s\\S]+?)(?=\\n[ \\t]*(?:-\\s+)?\\*\\*|\\n\\s*\\n|$(?![\\s\\S]))', 'm')
  return compact(header.match(pattern)?.[1] ?? '')
}

function citationUrl(value) {
  return value.match(/https?:\/\/[^\s<>)|；，。]+/)?.[0]
}

function manuscriptBlocks(text, readText, blocks) {
  const lines = text.split('\n')
  const result = []
  const columnRule = /^ {2,}-{2,}(?: +-+)+ *$/
  const tableEnd = /^ {2,}-{3,} *$/
  let start = 0
  for (let index = 1; index < lines.length; index++) {
    if (!columnRule.test(lines[index]) || !/^ {2}\S/.test(lines[index - 1])) continue
    const headers = lines[index - 1].trim().split(/ {2,}/)
    const columnStarts = [...lines[index].matchAll(/-+/g)].map((match) => match.index)
    if (headers.length !== columnStarts.length) continue
    const rows = []
    let next = index + 1
    while (next < lines.length && !tableEnd.test(lines[next])) {
      const line = lines[next]
      if (line && !/^ {2,}\S/.test(line)) break
      if (!line && !/^ {2,}\S/.test(lines[next + 1] ?? '')) break
      if (line) {
        const cells = [...line.matchAll(/\S(?:.*?\S)?(?= {2,}|$)/g)]
        if (cells.length === headers.length && /^ {2}\S/.test(line)) rows.push(cells.map((match) => match[0]))
        else if (rows.length && !/^ {2}\S/.test(line)) {
          for (const match of cells) {
            const column = columnStarts.findLastIndex((offset) => offset <= match.index)
            if (column >= 0) rows.at(-1)[column] += ' ' + match[0]
          }
        } else break
      }
      next++
    }
    if (!rows.length) continue
    result.push(...blocks(readText(lines.slice(start, index - 1).join('\n'))))
    result.push({ kind: 'table', headers: headers.map(readText), rows: rows.map((row) => row.map(readText)) })
    start = tableEnd.test(lines[next] ?? '') ? next + 1 : next
    index = start
  }
  result.push(...blocks(readText(lines.slice(start).join('\n'))))
  return result
}

function readBibliography(text, moduleId) {
  const content = text.split(/^#{1,3} (?:[一二三四五六七八九十]+、)?参考(?:资料|资源|文献|来源)[^\n]*\n/m).at(-1)
  const sources = {}
  function add(id, label, row = label) {
    const key = id.startsWith('G') ? id : moduleId + '-' + id
    const clean = compact(label.replace(/\s*\[[^\]]+\]\(https?:\/\/[^)]+\)/g, '').replace(/<?https?:\/\/\S+>?/g, '').replaceAll('*', ''))
    if (clean) sources[key] ??= { label: clean, url: citationUrl(row) }
  }
  for (const line of content.split('\n')) {
    const match = line.match(/^\|\s*((?:G\d{2}-M\d{2}-)?R\d+[a-z]?)\s*\|(.+)/)
    if (!match) continue
    const [, id, details] = match
    const cells = details.split('|').map((cell) => cell.trim()).filter(Boolean)
    const label = cells.find((cell) => !/^(?:R\d+|新增|课程)/.test(cell) && cell.length >= 20) ?? cells[0]
    if (label) add(id, label, details)
  }
  const fixedRows = /^ {2}(R\d+[a-z]?) {2,}([^\n]+)((?:\n(?! {2}R\d| *-{3,}|#|\s*$) {4,}[^\n]+)*)/gm
  for (const [, id, row, continuation] of content.matchAll(fixedRows)) {
    const columns = row.trim().split(/ {2,}/)
    const label = columns.length > 1 ? columns[1] : columns[0]
    const wrapped = continuation.trim().split('\n').map((line) => line.trim().split(/ {2,}/)[0]).join(' ')
    add(id, label + ' ' + wrapped, row + ' ' + continuation)
  }
  for (const [, id, entry] of content.matchAll(/^\*\*(R\d+[a-z]?)\.\*\*[ \t]*([\s\S]+?)(?=\n\s*\n|^#|$(?![\s\S]))/gm)) add(id, entry)
  return sources
}

export function readRemainingContent({ root, read, registry, earlier, syllabus, availableLessons, blocks }) {
  const files = readdirSync(root + '/百科全文内容建设', { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /^G0[567]-M\d{2}_.+\.md$/.test(entry.name))
    .sort((a, b) => a.name.localeCompare(b.name))
  const published = earlier.flatMap((batch) => batch.nodes)
  const byId = new Map(registry.map((row) => [row.id, row]))
  const byTitle = new Map(registry.map((row) => [row.title.replace(/\s+/g, ''), row]))
  const byManuscript = new Map([...published.map(({ sourceId, id }) => [sourceId, id]), ...Object.entries(redirects), ...Object.entries(supplements)])
  const manuscripts = new Map()
  const moduleNames = new Map()
  const entries = []
  const sources = {}

  for (const file of files) {
    const moduleId = file.name.slice(0, 7)
    const text = read(file.parentPath.replaceAll('\\', '/') + '/' + file.name)
    manuscripts.set(moduleId, text)
    moduleNames.set(moduleId, file.name.slice(8, -3))
    Object.assign(sources, readBibliography(text, moduleId))
    for (const [, sourceId, title, prose] of text.matchAll(articleHeading)) {
      if (Object.hasOwn(redirects, sourceId) || byManuscript.has(sourceId)) continue
      const record = byId.get(aliases[sourceId]) ?? byTitle.get(title.trim().replace(/\s+/g, ''))
      if (!record) throw new Error('Unregistered manuscript title ' + sourceId + ' ' + title)
      entries.push({ sourceId, record, prose })
      byManuscript.set(sourceId, record.id)
    }
  }

  function references(text) {
    return [...text.matchAll(nodeReference)].flatMap(([, prefix, start, end, extra]) => {
      const numbers = end
        ? Array.from({ length: Number(end) - Number(start) + 1 }, (_, i) => String(Number(start) + i).padStart(3, '0'))
        : [start, ...(extra ?? '').split(/[、/]/).filter(Boolean)]
      return numbers.map((number) => byManuscript.get(prefix + number)).filter(Boolean)
    })
  }

  function readerText(text, moduleId) {
    return text.replace(/\\([\[\]_*])/g, '$1')
      .replace(citation, (match, id) => id.startsWith('G') ? match : '[' + moduleId + '-' + id + ']')
      .replace(nodeReference, (match) => {
        const ids = references(match)
        if (!ids.length) return '相关条目'
        return ids.map((id) => '[[' + id + ']]').join('、')
      })
      .replace(/\bG\d{2}-M\d{2}\b(?!-)/g, (id) => moduleNames.get(id) ?? ({
        'G01-M01': '游戏本质与定义', 'G02-M01': '规则设计', 'G02-M05': '成长系统',
        'G03-M01': '动机心理', 'G03-M06': '玩家差异与玩家模型', 'G04-M02': '视听感官与美术',
        'G04-M04': '交互设计', 'G04-M06': '玩家体验结果', 'G04-M07': '无障碍与多模态体验',
      })[id] ?? '相关主题')
      .replace(/^ {0,3}>{1} ?/gm, '')
      .replace(/^\s*``` *mermaid[^\n]*\n[\s\S]*?^ *``` *$/gm, '')
      .replace(/^ *-{3,} *$/gm, '')
      .replace(/\b(C\d{2}-L\d{2})\b/g, '[[$1]]')
  }

  function publicSections(prose, moduleId) {
    return [...prose.matchAll(/^### ([^\n]+)\n([\s\S]+?)(?=^#{1,3} |$(?![\s\S]))/gm)]
      .filter(([, title]) => !/^(?:\d+\. )?(?:知识卡片|关联知识|关联资源|关联实验|子知识检索)/.test(title))
      .map(([, title, body]) => ({
        title,
        blocks: manuscriptBlocks(body.split(/^\*{2}关联/m)[0], (text) => readerText(text, moduleId), blocks),
      }))
      .filter((section) => section.blocks.length)
  }

  function node(record, sourceId, english, summary, sections, relatedIds, sourceIds, keywords = []) {
    const { course, cross, ...meta } = record
    return { ...meta, sourceId, english, summary, sections, keywords,
      relatedIds: [...new Set([...relatedIds, ...(cross?.match(/KN\d{3}/g) ?? [])])].filter((id) => id !== record.id),
      courseIds: [...new Set(course.match(/C\d+-L\d+/g) ?? [])].filter((id) => availableLessons.has(id)),
      sourceIds: [...new Set(sourceIds)] }
  }
  const nodes = entries.map(({ sourceId, record, prose }) => {
    const moduleId = sourceId.slice(0, 7)
    const sections = publicSections(prose, moduleId)
    const firstParagraph = sections[0]?.blocks.find((block) => block.kind === 'paragraph')?.text
    const summary = metadata(prose, '一句话解释') || firstParagraph?.match(/^[^。]+。?/)?.[0]
    const english = metadata(prose, '英文名称')
    if (!summary || !english || !sections.length) throw new Error('Incomplete article ' + sourceId + ': ' + JSON.stringify({ summary, english, sections: sections.length }))
    const linked = prose.match(/(?:^\*\*关联知识：\*\*|^### (?:\d+\. )?关联知识\s*$)([\s\S]*?)(?=^\*\*关联|^### |$(?![\s\S]))/m)?.[1] ?? ''
    const sourceText = readerText(prose, moduleId)
    const sourceIds = [...sourceText.matchAll(citation)].map(([, id]) => id)
    if (record.id === 'KN247') sourceIds.push('R36')
    if (record.id === 'KN248') sourceIds.push('R33')
    const keywords = metadata(prose, '检索关键词').split(/[、；]/).filter(Boolean)
    return node(record, sourceId, english, readerText(summary, moduleId), sections, references(linked), sourceIds, keywords)
  })

  function cut(text, heading, depth = 3) {
    const start = text.indexOf(heading)
    if (start < 0) throw new Error('Missing source section: ' + heading)
    const body = text.slice(text.indexOf('\n', start) + 1)
    return body.split(new RegExp('^#{1,' + depth + '} ', 'm'))[0]
  }
  const combined = readdirSync(root + '/百科全文内容建设').find((file) => /^G05_.*合集\.md$/.test(file))
  const framework = cut(read('百科全文内容建设/' + combined), '### G05-M02-004 框架的选择与组合')
  const pillars = cut(manuscripts.get('G05-M03'), '#### 4. 设计支柱（Design Pillars）', 4)
  const flow = cut(syllabus, '## 3.6 心流体验（C03-L06）', 2).split('\n').find((line) => line.startsWith('GameFlow'))
  const representation = cut(manuscripts.get('G07-M02'), '### 5. 角色表征的分析维度')
  const localization = cut(manuscripts.get('G07-M04'), '### 4. 本地化与国际化如何配合')
  const supplementary = [
    ['G05-M02-004', 'Framework Selection and Combination', metadata(framework, '一句话解释'),
      [['比较和组合框架', framework.replace(/^\*\*(?:英文名称|一句话解释)：\*\*.*\n/gm, '')]], ['KN178', 'KN179', 'KN180'], ['R07']],
    ['G05-M03-007', 'Design Pillars', '设计支柱是用于指导取舍和评审的核心体验承诺。每条支柱应连接可观察的玩家行为和具体设计决策。',
      [['从概念提炼设计支柱', pillars]], ['KN172', 'KN177', 'KN183'], ['G05-M03-R01']],
    ['G05-M08-015', 'Game Analysis', '质性游戏分析围绕一个设计问题，记录游戏规则、玩家行为和体验证据，并提出可复查的解释。',
      [['记录、解释和验证', '先确定任务、游戏版本、玩家经验与使用情境。记录实际动作、系统反馈、玩家原话以及事件先后关系。\n\n将观察与解释分别记录。遇到多个可能原因时，利用访谈、对比例子或测试收集能区分这些原因的证据。']], ['KN220', 'KN221', 'KN222', 'KN227'], ['R07', 'R25']],
    ['G05-M08-016', 'GameFlow', 'GameFlow 是 Sweetser 与 Wyeth 提出的游戏愉悦体验评价框架，可用于组织游戏体验观察。',
      [['评价维度与适用范围', flow]], ['KN119', 'KN159', 'KN227'], ['R10']],
    ['G07-M02-008', 'Cultural and Gender Representation', '文化表征与性别表征关注游戏如何呈现群体、人物身份和社会角色，以及这些安排如何影响对群体的理解。',
      [['分析角色如何被呈现', representation]], ['KN126', 'KN164', 'KN171', 'KN283', 'KN284', 'KN295'], ['G07-M02-R06']],
    ['G07-M04-007', 'Internationalization (i18n)', '游戏国际化是在代码、资源和界面中预留多语言、多地区与多书写方向的支持，为后续本地化做好技术准备。',
      [['国际化与本地化的配合', localization]], ['KN203', 'KN293', 'KN294', 'KN295'], []],
  ]
  for (const [sourceId, english, summary, sections, related, cited] of supplementary) {
    const moduleId = sourceId.slice(0, 7)
    const formatted = sections.map(([title, text]) => ({
      title, blocks: manuscriptBlocks(text, (part) => readerText(part, moduleId), blocks),
    }))
    const citedInText = [...JSON.stringify(formatted).matchAll(citation)].map(([, id]) => id)
    nodes.push(node(byId.get(supplements[sourceId]), sourceId, english, summary, formatted, related, [...cited, ...citedInText]))
  }

  const all = new Set(published.map(({ id }) => id))
  for (const { id } of nodes) {
    if (all.has(id)) throw new Error('Duplicate node ' + id)
    all.add(id)
  }
  const missing = registry.filter(({ id }) => !all.has(id))
  if (missing.length) throw new Error('Missing official IDs: ' + missing.map(({ id, title }) => id + ' ' + title).join(', '))
  const internal = sources['G07-M07-R13']
  if (internal) {
    internal.nodeIds = references(internal.label)
    internal.label = '站内关联知识'
  }
  return { nodes, sources }
}
