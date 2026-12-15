import assert from 'node:assert/strict'
import test from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

async function load() {
  const server = await createServer({
    configFile: false, appType: 'custom', optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  })
  try {
    const shared = name => server.ssrLoadModule('/src/scene/content/presentation/' + name)
    const { knowledgeNodes } = await server.ssrLoadModule('/src/content/knowledge.ts')
    const { getPresentation } = await shared('config.ts')
    const { KnowledgePresentation } = await shared('KnowledgePresentation.tsx')
    const { Illustration, resolveArt } = await shared('Illustration.tsx')
    return { knowledgeNodes, getPresentation, KnowledgePresentation, Illustration, resolveArt }
  } finally {
    await server.close()
  }
}

const { knowledgeNodes, getPresentation, KnowledgePresentation, Illustration, resolveArt } = await load()

test('当前知识点都有简明讲解，完整正文可在深入阅读中打开', () => {
  for (const { id } of knowledgeNodes) {
    const config = getPresentation(id)
    assert.ok(config?.feature || config?.diagram || config?.experiment, id)
    assert.ok(config.takeaway?.trim(), id)
    const markup = renderToStaticMarkup(createElement(KnowledgePresentation, { config }, '原文占位'))
    assert.match(markup, /<details class="presentation-reading"><summary>深入阅读.*?<\/summary>原文占位<\/details>/, id)
    if (config.feature) assert.ok(markup.includes(`data-kind="${config.feature.kind}"`), id)
  }
  assert.equal(getPresentation('KN999'), undefined)
})

test('插图和互动后续画面均有可绘制的 SVG，内容不为空', () => {
  const drawings = new Set()
  for (const { id } of knowledgeNodes) {
    const feature = getPresentation(id)?.feature
    if (!feature) continue
    if (feature.art) drawings.add(feature.art)
    if (feature.kind === 'explore' || feature.kind === 'pair') feature.items.forEach(row => drawings.add(row[1]))
    for (const row of feature.options ?? feature.steps ?? []) if (row[2]) drawings.add(row[2])
  }
  for (const art of drawings) {
    assert.ok(resolveArt(art), art)
    const svg = renderToStaticMarkup(createElement(Illustration, { art }))
    assert.match(svg, /<(?:path|circle|rect|ellipse|polygon|line)\b/, art)
    assert.doesNotMatch(svg, /NaN|Infinity|undefined/, art)
  }
})
