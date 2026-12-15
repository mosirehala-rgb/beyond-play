import type { CSSProperties } from 'react'
import { getKnowledge, knowledgeHref, type KnowledgeId, type KnowledgeNode } from '../../content/knowledge'
import { knowledgeStatus, type Archive } from '../../content/learningArchive'
import { FavoriteIcon } from './ArchiveControls'
import { FocusLink } from './FocusLinks'

export const graphPageSize = 6
type Point = { x: number; y: number }
type Placement = { node: KnowledgeNode; desktop: Point; compact: Point }

function placeNodes(ids: KnowledgeId[]) {
  return ids.flatMap((id, index): Placement[] => {
    const node = getKnowledge(id)
    if (!node) return []
    const side = index % 2
    const row = Math.floor(index / 2)
    const count = Math.ceil((ids.length - side) / 2)
    return [{
      node,
      desktop: { x: side ? 83 : 17, y: count === 1 ? 50 : 50 + (row - (count - 1) / 2) * (count === 2 ? 43 : 32) },
      compact: { x: side ? 74 : 26, y: 35 + row * 24 },
    }]
  })
}

const center = { desktop: { x: 50, y: 50 }, compact: { x: 50, y: 11 } }

function relationPath(origin: Point, destination: Point, compact: boolean) {
  const bend = compact ? (destination.y - origin.y) * 0.6 : (destination.x - origin.x) * 0.54
  return compact
    ? `M ${origin.x} ${origin.y} C ${origin.x} ${origin.y + bend}, ${destination.x} ${destination.y - bend}, ${destination.x} ${destination.y}`
    : `M ${origin.x} ${origin.y} C ${origin.x + bend} ${origin.y}, ${destination.x - bend} ${destination.y}, ${destination.x} ${destination.y}`
}

function RelationLines({ nodes, mode }: { nodes: Placement[]; mode: 'desktop' | 'compact' }) {
  return <svg className={`graph-connections graph-connections--${mode}`} viewBox="0 0 100 100"
    preserveAspectRatio="none" aria-hidden="true">
    {nodes.map((item) => <path key={item.node.id} d={relationPath(center[mode], item[mode], mode === 'compact')}
      vectorEffect="non-scaling-stroke" />)}
  </svg>
}

function GraphCard({ item, main, archive, onRecenter }: {
  item: Placement; main?: boolean; archive: Archive; onRecenter: (id: KnowledgeId) => void
}) {
  const { node, desktop, compact } = item
  const status = knowledgeStatus(archive, node.id)
  const favorite = archive.bookmarks.includes(node.id)
  const position = { '--graph-x': desktop.x + '%', '--graph-y': desktop.y + '%',
    '--graph-small-x': compact.x + '%', '--graph-small-y': compact.y + '%' } as CSSProperties
  return <div className="graph-card" data-center={Boolean(main)} data-learned={status === '已学'} style={position}>
    <FocusLink route="library" href={knowledgeHref(node.id)} anchor={node.id} className="graph-card-link">
      <span className="graph-card-meta">{status}</span>
      <span className="graph-card-title" title={node.title}>{node.title}</span>
      <span className="graph-card-foot">
        {favorite ? <span className="favorite-indicator"><FavoriteIcon filled />已收藏</span> : '打开正文'}
        <span aria-hidden="true">↗</span>
      </span>
    </FocusLink>
    {!main && <button type="button" className="graph-recenter" aria-label={`以 ${node.title} 为中心`} title="在图谱定位"
      onClick={() => onRecenter(node.id)}><span aria-hidden="true" /></button>}
  </div>
}

export function KnowledgeGraphBoard({ node, ids, archive, onRecenter }: {
  node: KnowledgeNode; ids: KnowledgeId[]; archive: Archive; onRecenter: (id: KnowledgeId) => void
}) {
  const nodes = placeNodes(ids)
  return <div className="graph-board-container">
    <section className="graph-board" aria-label={`${node.title}的关系图`}>
      <RelationLines nodes={nodes} mode="desktop" />
      <RelationLines nodes={nodes} mode="compact" />
      <GraphCard item={{ node, ...center }} main archive={archive} onRecenter={onRecenter} />
      {nodes.map((item) => <GraphCard key={item.node.id} item={item} archive={archive} onRecenter={onRecenter} />)}
    </section>
  </div>
}
