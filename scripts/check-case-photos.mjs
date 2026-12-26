import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const server = await createServer({ configFile: false, server: { middlewareMode: true, watch: null, hmr: false } })
const assetRoot = new URL('../public', import.meta.url)
try {
  const [{ designCases, reportImages, getCase, getCaseStudy }, { knowledgeNodes, lessons }, { CaseBlocks, CasePhoto }, { searchLibrary }] =
    await Promise.all([
      server.ssrLoadModule('/src/content/cases.ts'),
      server.ssrLoadModule('/src/content/knowledge.ts'),
      server.ssrLoadModule('/src/scene/content/CaseArt.tsx'),
      server.ssrLoadModule('/src/scene/content/libraryCatalog.ts'),
    ])
  const shots = JSON.parse(readFileSync(new URL('../src/generated/game-shots.json', import.meta.url), 'utf8'))
  for (const shot of Object.values(shots)) {
    assert.match(shot.src, /^\/game-shots\/verified\/[a-z0-9-]+\.webp$/i)
    const image = readFileSync(new URL('.' + shot.src, assetRoot.href + '/'))
    assert.equal(image.toString('ascii', 8, 12), 'WEBP')
    assert(shot.game && shot.alt && shot.credit)
    assert.match(shot.source, /^https:\/\//)
    assert.match(shot.url, /^https:\/\//)
  }

  const ids = new Set()
  let sameWork = 0
  for (const item of designCases) {
    assert(!ids.has(item.id), item.id)
    ids.add(item.id)
    assert(item.images.length && item.image, 'Missing case photo for ' + item.id)
    if (item.images.some(image => !image.reference)) sameWork += 1
    const html = renderToStaticMarkup(createElement(CaseBlocks, { blocks: item.blocks, study: item, analysis: true }))
    assert(html.includes(item.image.src), item.id)
    assert(html.includes(item.image.credit), 'Missing photo attribution for ' + item.id)
    if (item.id === 'KN279') assert(html.includes('/wukong-2.webp'))
  }
  for (const id of ['KN181', 'KN204', 'KN206', 'KN246', 'KN256', 'KN289', 'KN291', 'KN298']) {
    assert(getCase(id), 'Missing inline example for ' + id)
  }
  for (const [id, excludedHeading] of [
    ['KN181', '常见误区'], ['KN206', '6.'], ['KN246', '8. 元分析'],
  ]) {
    const item = getCaseStudy(id)
    assert(!item.blocks.some(block => block.kind === 'subheading' && block.text.startsWith(excludedHeading)), id)
  }
  for (const lesson of lessons) {
    const study = getCaseStudy(lesson.id)
    assert(study && lesson.body.includes(study.illustrationBlock), lesson.id)
    const html = renderToStaticMarkup(createElement(CaseBlocks, { blocks: lesson.body, study }))
    assert(html.includes(study.image.src), lesson.id)
  }
  for (const node of knowledgeNodes) {
    const study = getCaseStudy(node.id)
    if (!study) continue
    const html = node.sections.map(({ blocks }) => renderToStaticMarkup(createElement(CaseBlocks, { blocks, study }))).join('')
    assert(html.includes(study.image.src), node.id)
  }
  const library = searchLibrary({ query: '', type: '', domain: '', module: '', audience: '' })
  assert(library.results.every(({ resource }) => !['cases', 'lab'].includes(resource.route)),
    'The resource library should not list cases or experiments.')
  for (const image of Object.values(reportImages)) {
    const html = renderToStaticMarkup(createElement(CasePhoto, { image }))
    assert(image && html.includes(image.src))
  }
  console.log(`Checked ${Object.keys(shots).length} source assets, ${ids.size} case entries, ${lessons.length} lessons and 2 report exercises. ${sameWork} cases show a named work or documented subject.`)
} finally {
  await server.close()
}
