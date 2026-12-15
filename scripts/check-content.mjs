import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'

const content = new URL('../src/content/', import.meta.url)
const figures = JSON.parse(readFileSync(new URL('figures/frameworks.json', content), 'utf8'))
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
    if (block.kind === 'figure') {
      assert(Object.hasOwn(figures, block.figure), `${owner} has an unknown figure ${block.figure}`)
      const { alt, caption, width, height } = figures[block.figure]
      assert(alt && caption && width > 0 && height > 0, `${block.figure} has incomplete figure metadata`)
      const png = readFileSync(new URL(`../public/learning-figures/${block.figure}.png`, import.meta.url))
      assert.equal(png.toString('ascii', 1, 4), 'PNG', `${block.figure} is not a PNG`)
      assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [width, height], `${block.figure} has incorrect dimensions`)
    }
  }
  const body = JSON.stringify(blocks)
  assert(!/G\d{2}-M\d{2}-\d{3}/.test(body), `${owner} exposes a manuscript ID`)
  for (const [full, id] of body.matchAll(/\[\[((?:KN|C)\d+(?:-L\d+)?)\]\]/g)) {
    assert(nodeById.has(id) || lessonById.has(id), `${owner} has an unresolved inline link ${full}`)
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

console.log(`Checked ${nodes.length} knowledge articles, ${new Set(nodes.map(({ module }) => module)).size} modules, ${lessons.length} lessons, and ${sources.size} references.`)
