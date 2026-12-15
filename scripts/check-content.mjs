import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { resolve } from 'node:path'

const content = new URL('../src/content/', import.meta.url)
const files = readdirSync(content).filter((name) => name.endsWith('.json'))
const batches = files.map((name) => JSON.parse(readFileSync(new URL(name, content), 'utf8')))
const nodes = batches.flatMap((batch) => batch.nodes)
const lessons = batches.flatMap((batch) => batch.lessons)
const nodeById = new Map(nodes.map((node) => [node.id, node]))
const lessonById = new Map(lessons.map((lesson) => [lesson.id, lesson]))
const sources = new Map()

function checkIds(records, actual, format) {
  assert.equal(records.length, actual.size, 'Duplicate content ID')
  for (const id of actual.keys()) assert.match(id, format)
}

function checkLinks(owner, ids, target) {
  for (const id of ids) assert(target.has(id), `${owner} links to unavailable ${id}`)
}

function checkBlocks(owner, blocks) {
  assert(blocks.length, `${owner} needs body text`)
  for (const block of blocks) {
    if (block.kind === 'table') {
      assert(block.headers.length && block.rows.length, `${owner} has an empty table`)
      assert(block.rows.every((row) => row.length === block.headers.length), `${owner} has a misaligned table`)
    }
  }
  const body = JSON.stringify(blocks)
  assert(!/G\d{2}-M\d{2}-\d{3}/.test(body), `${owner} exposes a manuscript ID`)
  for (const [full, id] of body.matchAll(/\[\[((?:KN|C)\d+(?:-L\d+)?)\]\]/g)) {
    assert(nodeById.has(id) || lessonById.has(id), `${owner} has an unresolved inline link ${full}`)
  }
}

function checkFeature(id, feature) {
  const validText = value => typeof value === 'string' && value.trim().length > 0
  const art = key => assert(/^(?:C\d{2}-L\d{2}|[a-z][\w-]*):-?\d+$/.test(key), `${id} has a bad illustration key ${key}`)
  const index = (i, items) => assert(Number.isInteger(i) && i >= 0 && i < items.length, `${id} has an invalid answer`)
  const list = (items, min, max) => {
    assert(Array.isArray(items) && items.length >= min && items.length <= max, `${id} needs ${min}–${max} items`)
    return items
  }
  const strings = (items, min, max) => assert(list(items, min, max).every(validText), `${id} has empty text`)
  if (feature.art !== undefined) art(feature.art)
  switch (feature.kind) {
    case 'pair':
    case 'explore':
      for (const row of list(feature.items, 2, 4)) {
        strings(row, 3, 3)
        art(row[1])
      }
      break
    case 'choice':
    case 'trail': {
      const choice = feature.kind === 'choice'
      const rows = list(choice ? feature.options : feature.steps, 2, 5)
      if (feature.answer !== undefined) index(feature.answer, rows)
      for (const row of rows) {
        strings(row, 2, 3)
        if (row.length === 3) art(row[2])
      }
      if (!choice && rows.some(row => row[2])) {
        assert(!feature.art && rows.every(row => row[2]), `${id} needs a picture at every step or a single shared one`)
      }
      break
    }
    case 'sort':
      strings(feature.labels, 2, 4)
      for (const [prompt, answer, reason] of list(feature.rounds, 2, 6)) {
        assert(validText(prompt) && validText(reason), `${id} needs prompts and reasons`)
        index(answer, feature.labels)
      }
      break
    case 'table':
      strings(feature.headers, 2, 3)
      for (const row of list(feature.rows, 2, 6)) strings(row, feature.headers.length, feature.headers.length)
      break
    case 'reveal':
      for (const row of list(feature.items, 2, 5)) strings(row, 2, 2)
      break
    case 'bars':
      assert(validText(feature.caption) && validText(feature.unit), `${id} needs a chart caption and unit`)
      if (feature.max !== undefined) assert(Number.isFinite(feature.max) && feature.max > 0, `${id} has an invalid scale`)
      for (const [label, n] of list(feature.values, 2, 6)) {
        assert(validText(label) && Number.isFinite(n) && n >= 0 && n <= (feature.max ?? Infinity), `${id} has an invalid bar`)
      }
      break
    case 'lab':
      assert(['level', 'feedback', 'race', 'balance', 'stock', 'dice', 'growth', 'memory'].includes(feature.model), `${id} has an unknown model`)
      break
    default: assert.fail(`${id} has an unsupported feature`)
  }
}

function checkPresentation(entry) {
  const { id, diagram, experiment, collapseBody } = entry
  function checkText(value, field) {
    assert(typeof value === 'string' && value.trim(), `${id} needs non-empty ${field}`)
  }
  for (const field of ['question', 'explanation', 'takeaway']) {
    if (field in entry) {
      checkText(entry[field], field)
      checkBlocks(`${id} ${field}`, [{ kind: 'paragraph', text: entry[field] }])
    }
  }
  if (collapseBody !== undefined) assert.equal(typeof collapseBody, 'boolean', `${id} needs a boolean collapseBody`)
  if (entry.feature) checkFeature(id, entry.feature)
  if (diagram !== undefined) {
    assert(['loop', 'sequence', 'comparison'].includes(diagram?.layout), `${id} has an invalid diagram layout`)
    checkText(diagram.label, 'diagram label')
    const { steps } = diagram
    assert(Array.isArray(steps) && steps.length >= 2 && steps.length <= 4, `${id} needs 2–4 diagram steps`)
    const keys = new Set()
    for (const step of steps) {
      for (const field of ['key', 'title', 'alt']) checkText(step?.[field], `step ${field}`)
      if ('caption' in step) checkText(step.caption, 'step caption')
      assert(!keys.has(step.key), `${id} repeats step ${step.key}`)
      keys.add(step.key)
      assert.match(step.image, /^(?:[\w-]+\/)*[\w-]+\.svg$/, `${id} has an invalid SVG path: ${step.image}`)
      const svg = new URL(`../public/knowledge/${step.image}`, import.meta.url)
      assert(statSync(svg, { throwIfNoEntry: false })?.isFile(), `${id} is missing ${step.image}`)
    }
  }
  if (experiment !== undefined) {
    assert.equal(experiment?.type, 'mining', `${id} has an unsupported experiment`)
    const { costPerLevel, maxLevel, maxOre } = experiment
    assert([costPerLevel, maxLevel, maxOre].every((n) => Number.isSafeInteger(n) && n > 0), `${id} needs positive integer mining limits`)
    assert(maxLevel > 1 && costPerLevel * (maxLevel - 1) <= maxOre, `${id} cannot reach its final upgrade`)
    if (diagram) assert.deepEqual(diagram.steps.map((step) => step.key), ['mine', 'ore', 'upgrade', 'explore'],
      `${id} diagram steps do not match the mining experiment`)
  }
}

checkIds(nodes, nodeById, /^KN\d{3}$/)
checkIds(lessons, lessonById, /^C\d{2}-L\d{2}$/)
for (const batch of batches) {
  for (const [id, source] of Object.entries(batch.sources)) {
    if (sources.has(id)) assert.deepEqual(sources.get(id), source, `Conflicting reference ${id}`)
    assert(source.label.trim(), `Missing reference label for ${id}`)
    if (source.url) assert(/^https?:$/.test(new URL(source.url).protocol), `Invalid reference URL for ${id}`)
    checkLinks(id, source.nodeIds ?? [], nodeById)
    sources.set(id, source)
  }
}
for (const node of nodes) {
  assert(node.summary && node.sections.length, `Incomplete knowledge article ${node.id}`)
  assert(!node.relatedIds.includes(node.id), `Self-link in ${node.id}`)
  checkLinks(node.id, node.relatedIds, nodeById)
  checkLinks(node.id, node.courseIds, lessonById)
  checkLinks(node.id, node.sourceIds, sources)
  for (const { title, blocks } of node.sections) checkBlocks(`${node.id} ${title}`, blocks)
}
for (const lesson of lessons) {
  checkLinks(lesson.id, lesson.nodeIds, nodeById)
  checkLinks(lesson.id, lesson.sourceIds, sources)
  checkBlocks(lesson.id, lesson.body)
  assert(lesson.nodeIds.length, `Missing knowledge links in ${lesson.id}`)
  assert.equal(lesson.quiz.length, 2, `Incomplete quiz in ${lesson.id}`)
  for (const question of lesson.quiz) {
    assert(question.prompt && question.options[question.answer] && question.right && question.wrong, `Incomplete answer in ${lesson.id}`)
  }
  assert(lesson.practice.prompt && lesson.practice.reference && lesson.practice.feedback, `Incomplete application exercise in ${lesson.id}`)
}

const presentations = new URL('presentations/', content)
const presentationIds = new Set()
for (const file of readdirSync(presentations).filter((name) => name.endsWith('.json'))) {
  const entries = JSON.parse(readFileSync(new URL(file, presentations), 'utf8'))
  assert(Array.isArray(entries) && entries.length, `${file} needs a non-empty array of presentations`)
  for (const entry of entries) {
    assert(nodeById.has(entry?.id), `${file} links to unavailable ${entry?.id}`)
    assert(!presentationIds.has(entry.id), `Duplicate presentation for ${entry.id} in ${file}`)
    presentationIds.add(entry.id)
    checkPresentation(entry)
  }
}

const sourceRoot = process.argv[2]
if (sourceRoot) {
  const read = (filename) => readFileSync(resolve(sourceRoot, filename), 'utf8').replace(/\r\n/g, '\n')
  const registry = [...read('正式知识节点注册表_V1.0.csv').matchAll(/^(KN\d+),([^,]+),([^,]+),([^,]+),/gm)]
  const syllabus = [...read('基础课程教学脚本_V1.1.md').matchAll(/^## (\d+\.\d+) (.+?)（(C\d+-L\d+)）$/gm)]
  assert.equal(nodeById.size, registry.length, 'Registry count differs from the website')
  for (const [, id, title, domain, module] of registry) {
    const node = nodeById.get(id)
    assert.deepEqual([node?.title, node?.domain, node?.module], [title, domain, module], `Registry mismatch for ${id}`)
  }
  assert.equal(lessonById.size, syllabus.length, 'Syllabus count differs from the website')
  for (const [, number, title, id] of syllabus) {
    const lesson = lessonById.get(id)
    assert.deepEqual([lesson?.number, lesson?.title], [number, title], `Syllabus mismatch for ${id}`)
  }
}

console.log(`Checked ${nodes.length} knowledge articles, ${new Set(nodes.map(({ module }) => module)).size} modules, ${lessons.length} lessons, and ${sources.size} references. Configured presentations: ${presentationIds.size}.`)
