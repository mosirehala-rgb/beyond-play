import { knowledgeNodes, lessons, type ContentBlock, type KnowledgeId, type LessonId } from './knowledge'

type Case = {
  id: string
  title: string
  topic: string
  blocks: ContentBlock[]
  nodeIds: KnowledgeId[]
  lesson?: LessonId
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
    return match ? [{ title: match[1]?.replace(/[：:]$/, '') || lesson.title, text: match[2] }] : []
  })
  if (!examples.length) return []
  return [{ id: lesson.id, title: examples[0].title, topic: lesson.title, blocks: examples.map(({ text }) => paragraph(text)),
    nodeIds: lesson.nodeIds, lesson: lesson.id }]
})

const encyclopediaCases = knowledgeNodes.flatMap((node): Case[] => {
  const examples = node.sections.filter(({ title }) => /^(?:\d+\.\s*)?(?:经典|典型|代表)?案例|^(?:\d+\.\s*)?应用示例/.test(title))
  if (!examples.length) return []
  const namedExample = examples[0].title.match(/[：:]\s*(.+)/)?.[1]
  return [{ id: node.id, title: namedExample ?? node.title, topic: node.module,
    blocks: examples.flatMap(({ title, blocks }) => [{ kind: 'subheading', text: title }, ...blocks]),
    nodeIds: [node.id] }]
})

export const designCases = [...classicCases, ...courseCases, ...encyclopediaCases]
const casesById = new Map(designCases.map((item) => [item.id, item]))
export const getCase = (id: string) => casesById.get(id)
export const caseHref = (id: string) => `/cases#${id}`
