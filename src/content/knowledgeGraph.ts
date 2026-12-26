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

const children: Record<string, KnowledgeId[]> = {
  KN001:['KN002','KN003','KN004','KN005','KN006'],
  KN004:['KN005'],
  KN005:['KN028','KN029','KN031'],
  KN008:['KN009'],
  KN010:['KN011','KN012','KN013','KN014'],
  KN016:['KN017','KN018','KN019'],
  KN027:['KN022','KN025','KN026'],
  KN033:['KN029','KN032','KN034'],
  KN039:['KN034','KN035'],
  KN081:['KN079','KN080'],
  KN084:['KN091'],
  KN092:['KN093','KN094','KN095','KN096'],
  KN099:['KN100','KN101'],
  KN111:['KN117','KN118','KN120'],
  KN121:['KN122'],
  KN124:['KN125','KN126','KN127','KN128','KN129','KN130'],
  KN131:['KN132','KN133'],
  KN134:['KN135','KN136','KN137'],
  KN141:['KN138','KN139','KN140'],
  KN159:['KN161'],
  KN165:['KN166','KN167','KN168','KN169','KN170'],
  KN171:['KN165'],
  KN184:['KN189','KN190','KN191','KN192','KN193','KN194'],
  KN202:['KN203','KN204','KN205','KN206'],
  KN220:['KN224'],
  KN227:['KN215','KN216','KN217','KN218','KN219','KN226'],
  KN230:['KN232'],
  KN249:['KN250','KN251','KN252','KN253','KN254'],
  KN255:['KN256','KN258','KN259','KN260'],
  KN273:['KN274','KN275'],
  KN291:['KN292','KN293','KN297'],
  KN293:['KN294','KN295'],
  KN298:['KN300','KN301'],
  KN302:['KN303'],
  KN305:['KN306','KN307'],
  KN310:['KN316'],
  KN316:['KN317']
}

export type Relation = { node: NonNullable<ReturnType<typeof getKnowledge>>; kind: 'parent' | 'child' | 'related' }

export function knowledgeRelations(id: KnowledgeId): Relation[] {
  const parents = knowledgeNodes.filter(node => children[node.id]?.includes(id)).map(node => node.id)
  const descendants = children[id] ?? []
  return [...new Set([...parents, ...descendants, ...knowledgeNeighbors(id)])].flatMap((key): Relation[] => {
    const node = getKnowledge(key)
    return node ? [{ node, kind: parents.includes(key) ? 'parent' : descendants.includes(key) ? 'child' : 'related' }] : []
  })
}
