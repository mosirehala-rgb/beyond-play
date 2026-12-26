import { knowledgeNodes, lessons, type ContentBlock, type KnowledgeId, type LessonId } from './knowledge'
import { caseImages, hasCasePhotoPlan } from './caseImages'

export const reportImages = { lab: caseImages('report-lab')[0], journal: caseImages('report-journal')[0] }

type Case = {
  id: string
  title: string
  topic: string
  blocks: ContentBlock[]
  nodeIds: KnowledgeId[]
  lesson?: LessonId
  illustrationBlock?: ContentBlock
}

const paragraph = (text: string): ContentBlock => ({ kind: 'paragraph', text })
const classicCases: Case[] = [
  { id: 'tic-tac-toe', title: '井字棋', topic: '目标与空间', lesson: 'C01-L02', nodeIds: ['KN005'], blocks: [
    paragraph('两名玩家轮流在空格落子。率先连成三子的一方获胜，棋盘填满且无人连线则平局。'),
    paragraph('一次落子既会占用对手能用的位置，也会形成自己的连线机会。下一步是否需要防守，取决于棋盘当前状态。'),
    paragraph('**观察问题** 假设每人最多放三枚棋子，之后只能移动已有棋子，哪些原本被占满的位置又可能变为空格？'),
  ] },
  { id: 'guess-scoring', title: '猜拳', topic: '规则与反馈', lesson: 'C02-L01', nodeIds: ['KN005'], blocks: [
    paragraph('两人同时出拳。石头克制剪刀，剪刀克制布，布克制石头。出拳相同则平局。'),
    paragraph('保留出拳方式和克制关系，将计分条件从胜利得分改为失败得分。以拿分为目标时，原先最有价值的出拳可能会失去优势。'),
    paragraph('**观察问题** 知道电脑会出石头时，想在两种计分条件下拿分，分别应该选什么？'),
  ] },
  { id: 'falling-blocks', title: '俄罗斯方块', topic: '空间与资源', lesson: 'C01-L02', nodeIds: ['KN004'], blocks: [
    paragraph('在典型玩法中，玩家移动和旋转下落方块，填满一行即可消除。棋盘边界、碰撞和方块能否继续生成，决定可用的放置位置和结束条件。'),
    paragraph('每次放置会留下新的地形。能马上消行的位置未必最便于放置后续方块，玩家要在即时收益与保留空间之间取舍。'),
    paragraph('**观察问题** 如果棋盘变窄，哪些方块更难放置？你会提前保留怎样的空隙？'),
  ] },
  { id: 'maze-pursuit', title: '吃豆人', topic: '对手行为', lesson: 'C02-L02', nodeIds: ['KN037'], blocks: [
    paragraph('玩家要在迷宫中吃掉豆子，同时躲避幽灵。交叉口提供多条可选路径，能量豆会暂时改变玩家和幽灵之间的攻守关系。'),
    paragraph('当幽灵分别从不同方向接近时，玩家需要提前评估出口。沿着最近的豆子移动可以更快推进目标，也可能减少绕行选择。'),
    paragraph('**观察问题** 观察同一个路口在安全和受追逐时的走法。什么情况下先绕一圈更有价值？'),
  ] },
  { id: 'invader-pressure', title: '太空侵略者', topic: '节奏与压力', lesson: 'C02-L03', nodeIds: ['KN042'], blocks: [
    paragraph('玩家在屏幕下方横向移动并射击成列敌人。敌阵左右移动，触边后向下推进。'),
    paragraph('清除敌人会减少目标数量，敌阵的移动也会加快。最后几个敌人要求更准确地预判射击位置，形成一局内逐步变化的节奏。'),
    paragraph('**观察问题** 对比前期和剩下少量敌人时的移动与开火。哪一种变化影响了你的瞄准？'),
  ] },
]

const courseCases = lessons.flatMap((lesson): Case[] => {
  const examples = lesson.body.flatMap((block) => {
    if (block.kind !== 'paragraph') return []
    const match = block.text.match(/^\*\*案例(?:｜([^*]+))?\*\*[：:\s]*(.+)/)
    return match ? [{ title: match[1]?.replace(/[：:]$/, '') || lesson.title, text: match[2], block }] : []
  })
  if (!examples.length) return []
  return [{ id: lesson.id, title: examples[0].title, topic: lesson.title, blocks: examples.map(({ text }) => paragraph(text)),
    illustrationBlock: examples[0].block, nodeIds: lesson.nodeIds, lesson: lesson.id }]
})

function caseSections(node: (typeof knowledgeNodes)[number]) {
  const primary = node.sections.filter(({ title }) => /^(?:\d+\.\s*)?(?:经典|典型|代表)?案例|^(?:\d+\.\s*)?应用示例/.test(title))
  if (primary.length || !hasCasePhotoPlan(node.id)) return primary
  const named = node.sections.filter(({ title }) => /案例|示例/.test(title) && !/证据与案例边界|案例分析方法/.test(title))
  if (named.length) return named
  return node.sections.flatMap(({ blocks }) => {
    const matches = blocks.flatMap((block, index) => 'text' in block
      && (/^(?:\d+\.\s*)?(?:(?:典型|模拟数据|综合分析)案例|(?:综合分析|数值表|交互流程)示例)/.test(block.text)
        || /^\*\*(?:知识博物馆案例|案例|填写示例|设计示例|示例[：:])/.test(block.text)) ? [index] : [])
    return matches.map((start, index) => {
      const nextHeading = blocks.findIndex((block, offset) => offset > start && block.kind === 'subheading')
      const end = Math.min(matches[index + 1] ?? blocks.length, nextHeading < 0 ? blocks.length : nextHeading)
      return { title: '案例与示例', blocks: blocks.slice(start, end) }
    })
  })
}

const genres = ['action', 'adventure', 'rpg', 'strategy', 'simulation', 'puzzle', 'sandbox', 'casual']
const groupedCases = new Set(['KN233', 'KN265', 'KN277'])
const examplesByBlock = new Map<ContentBlock, ReturnType<typeof caseImages>>()
for (const node of knowledgeNodes) {
  const sections = caseSections(node)
  sections.forEach((section, index) => {
    const photoKey = (node.id === 'KN279' || node.id === 'KN246') ? `${node.id}-${index + 1}` : node.id
    if (section.blocks[0]) {
      const photos = caseImages(photoKey)
      examplesByBlock.set(section.blocks[0], photos.length ? photos : caseImages(node.id))
    }
  })
  if (node.id === 'KN011') {
    const genreBlocks = node.sections.flatMap(section => section.blocks).filter(
      block => block.kind === 'paragraph' && /^\*\*案例[：:]/.test(block.text))
    genreBlocks.forEach((block, index) => examplesByBlock.set(block, caseImages('genre-' + genres[index])))
  }
  if (groupedCases.has(node.id) || node.id === 'KN289') {
    for (const block of node.sections.flatMap(section => section.blocks)) {
      if (block.kind !== 'paragraph' && block.kind !== 'subheading') continue
      const letter = block.text.match(/^(?:\*\*)?案例 ([A-C])[：:]/)?.[1]
      const group = node.id === 'KN289'
        ? (/^\*\*案例[：:].*星露谷物语/.test(block.text) ? 'buy'
          : /^\*\*案例[：:].*王者荣耀/.test(block.text) ? 'free'
          : /^\*\*案例与研究[：:]/.test(block.text) ? 'subscription' : undefined)
        : letter?.toLowerCase()
      if (group) examplesByBlock.set(block, caseImages('case-' + node.id + '-' + group))
    }
  }
}

export const imagesForBlock = (block: ContentBlock) => examplesByBlock.get(block)

const encyclopediaCases = knowledgeNodes.flatMap((node): Case[] => {
  const examples = caseSections(node)
  if (!examples.length) return []
  const namedExample = examples[0].title.match(/[：:]\s*(.+)/)?.[1]
  return [{ id: node.id, title: namedExample ?? node.title, topic: node.module,
    blocks: examples.flatMap(({ title, blocks }) => blocks[0]?.kind === 'subheading' && title === '案例与示例'
      ? blocks : [{ kind: 'subheading', text: title }, ...blocks]),
    illustrationBlock: examples[0].blocks[0], nodeIds: [node.id] }]
})

const studies = [...classicCases, ...courseCases, ...encyclopediaCases].map((entry) => ({
  ...entry, images: caseImages(entry.id),
})).map(entry => ({ ...entry, image: entry.images.at(0) }))
const originalStudies = new Map(studies.map(entry => [entry.id, entry]))
type Study = typeof studies[number]
const groups = new Map<string, Study[]>()
for (const study of studies) {
  const name = study.image?.game ?? study.title.trim()
  const group = groups.get(name)
  if (group) group.push(study)
  else groups.set(name, [study])
}

export const designCases = [...groups.values()].map(([first, ...others]) => {
  const blocks = [...first.blocks]
  const nodes = [...first.nodeIds]
  const lessons = first.lesson ? [first.lesson] : []
  const extraIllustrations: { block: ContentBlock; images: Study['images'] }[] = []
  const topics = new Map<string, Study[]>()
  for (const entry of others) {
    const topic = topics.get(entry.topic)
    if (topic) topic.push(entry)
    else topics.set(entry.topic, [entry])
  }
  for (const [text, items] of topics) {
    const heading: ContentBlock = { kind: 'subheading', text }
    blocks.push(heading)
    const seen = new Set<string>()
    for (const entry of items) {
      nodes.push(...entry.nodeIds)
      if (entry.lesson && !lessons.includes(entry.lesson)) lessons.push(entry.lesson)
      const start = entry.blocks[0]
      const repeated = start?.kind === 'subheading' && seen.has(start.text)
      if (start?.kind === 'subheading') seen.add(start.text)
      blocks.push(...(repeated ? entry.blocks.slice(1) : entry.blocks))
      if (entry.illustrationBlock) {
        const block = repeated && entry.illustrationBlock === start ? heading : entry.illustrationBlock
        const gallery = extraIllustrations.find(item => item.block === block)
        if (gallery) gallery.images.push(...entry.images)
        else extraIllustrations.push({ block, images: [...entry.images] })
      }
    }
  }
  return {
    ...first, title: first.image?.game ?? first.title, blocks, lessons, nodeIds: [...new Set(nodes)],
    sourceTitles: [...new Set([first, ...others].map(entry => entry.title))], extraIllustrations,
    aliases: others.map(entry => entry.id),
  }
})
const casesById = new Map(designCases.flatMap(item => [item.id, ...item.aliases].map(id => [id, item] as const)))
export const getCase = (id: string) => casesById.get(id)
export const getCaseStudy = (id: string) => originalStudies.get(id)
export const caseHref = (id: string) => `/cases#${id}`
