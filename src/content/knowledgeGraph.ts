import { getKnowledge, knowledgeNodes, type KnowledgeId } from './knowledge'

const incoming = new Map<KnowledgeId, KnowledgeId[]>()
for (const { id, relatedIds } of knowledgeNodes) {
  for (const target of relatedIds) {
    const neighbors = incoming.get(target)
    if (neighbors) neighbors.push(id)
    else incoming.set(target, [id])
  }
}

export function knowledgeNeighbors(id: KnowledgeId) {
  const node = getKnowledge(id)
  if (!node) return []
  return [...new Set([...node.relatedIds, ...(incoming.get(id) ?? [])])]
    .filter((neighbor) => neighbor !== id && getKnowledge(neighbor))
}
