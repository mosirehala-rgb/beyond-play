import { useId, type CSSProperties, type Ref } from 'react'
import { knowledgeHref, type KnowledgeId, type KnowledgeNode } from '../../content/knowledge'
import { knowledgeNeighbors, type Relation } from '../../content/knowledgeGraph'
import { knowledgeStatus, type Archive } from '../../content/learningArchive'
import { FavoriteIcon } from './ArchiveControls'
import { FocusLink } from './FocusLinks'

export const graphPageSize = 6
export const graphTiming = { closing: 460, opening: 430 }
type Point = { x: number; y: number }
type Placement = { node: KnowledgeNode; kind?: Relation["kind"]; desktop: Point; compact: Point }
type Layout = 'desktop' | 'compact'

const center = { desktop: { x: 50, y: 37 }, compact: { x: 50, y: 4 } }
const desktopPins = [
  { x: 17, y: 9 }, { x: 82, y: 12 },
  { x: 19, y: 37 }, { x: 80, y: 40 },
  { x: 16, y: 66 }, { x: 84, y: 69 },
]

const parents = [{ x: 20, y: 8 }, { x: 80, y: 8 }, { x: 50, y: 8 }]
const children = [{ x: 20, y: 69 }, { x: 80, y: 69 }, { x: 50, y: 69 }]
const peers = [{ x: 16, y: 39 }, { x: 84, y: 39 }]
const labels = { parent: '上级', child: '下级' }

function placeNodes(relations: Relation[]): Placement[] {
  const hierarchy = relations.some(({ kind }) => kind !== 'related')
  const rowCount = Math.ceil(relations.length / 2)
  const order = (kind: Relation['kind'], pins: Point[]) =>
    relations.filter(item => item.kind === kind).length === 1 ? [pins[2], ...pins.slice(0, 2)] : pins
  const top = order('parent', parents)
  const bottom = order('child', children)
  const positions = {
    parent: [...top, ...peers, ...bottom],
    child: [...bottom, ...peers, ...top],
    related: [...peers, ...top, ...bottom],
  }
  const used = new Set<Point>()
  return relations.map((item, index) => {
    const pin = hierarchy ? positions[item.kind].find(point => !used.has(point)) ?? desktopPins[index] : desktopPins[index]
    used.add(pin)
    const row = Math.floor(index / 2)
    return {
      ...item,
      desktop: hierarchy || rowCount === 3 ? pin : { x: pin.x, y: rowCount === 1 ? center.desktop.y : 21 + row * 34 },
      compact: { x: index % 2 ? 75 : 25, y: 28 + row * 23 },
    }
  })
}

function RelationLines({ root, nodes, mode }: { root: Placement; nodes: Placement[]; mode: Layout }) {
  const markerId = useId()
  const secondary = nodes.flatMap((source, index) => {
    const related = knowledgeNeighbors(source.node.id)
    return nodes.slice(index + 1).filter((target) => related.includes(target.node.id))
      .map((target) => ({ source, target }))
  })
  return <svg className={`graph-connections graph-connections--${mode}`} viewBox="0 0 100 100"
    preserveAspectRatio="none" aria-hidden="true">
    <defs>
      {(['parent', 'child'] as const).map(kind => <marker key={kind} id={markerId + '-' + kind}
        data-relation={kind} markerWidth="1.4" markerHeight="2.45" markerUnits="userSpaceOnUse"
        refX="7" refY="4" orient="auto" viewBox="0 0 8 8">
        <polygon className="graph-arrowhead" points="0,0 8,4 0,8" />
      </marker>)}
    </defs>
    {secondary.map(({ source, target }) => <Thread key={source.node.id + target.node.id}
      origin={source[mode]} destination={target[mode]} secondary />)}
    {nodes.map(item => <Thread key={item.node.id}
      origin={item.kind === 'parent' ? item[mode] : root[mode]}
      destination={item.kind === 'parent' ? root[mode] : item[mode]}
      kind={item.kind} marker={item.kind === 'related' ? undefined : markerId + '-' + item.kind} />)}
  </svg>
}

function Thread({ origin, destination, secondary, kind, marker }: {
  origin: Point; destination: Point; secondary?: boolean; kind?: Relation['kind']; marker?: string
}) {
  const middleX = (origin.x + destination.x) / 2
  const endY = destination.y - (marker ? 2 : 0)
  return <path d={`M ${origin.x} ${origin.y} C ${middleX} ${origin.y - 4} ${middleX} ${endY - 4} ${destination.x} ${endY}`}
    data-secondary={secondary} data-hierarchy={Boolean(marker)} data-relation={marker && kind}
    markerEnd={marker && 'url(#' + marker + ')'} vectorEffect="non-scaling-stroke" />
}

function GraphCard({ item, index, paperRef, archive, selected, closing, onRecenter }: {
  item: Placement; index?: number; paperRef?: Ref<HTMLDivElement>; archive: Archive;
  selected?: boolean; closing?: boolean;
  onRecenter: (id: KnowledgeId) => void
}) {
  const { node, desktop, compact } = item
  const main = index === undefined
  const relation = item.kind && item.kind !== 'related' ? labels[item.kind] : undefined
  const status = knowledgeStatus(archive, node.id)
  const favorite = archive.bookmarks.includes(node.id)
  const position = {
    '--graph-x': desktop.x + '%', '--graph-y': desktop.y + '%',
    '--graph-small-x': compact.x + '%', '--graph-small-y': compact.y + '%',
  } as CSSProperties
  return <div ref={paperRef} className="graph-card" data-center={main} data-learned={status === '已学'}
    data-paper={index} data-relation={item.kind} data-selected={selected} style={position} tabIndex={main ? -1 : undefined}
    role={main ? 'group' : undefined} aria-label={main ? `中心知识点：${node.title}` : undefined}>
    <div className="graph-card-meta">
      {main && <span className="graph-center-mark">中心</span>}
      {relation && <span className="graph-relation-mark">{relation}</span>}
      <span>{status}</span>
      {favorite && <span className="favorite-indicator"><FavoriteIcon filled /><span className="graph-visually-hidden">已收藏</span></span>}
    </div>
    <p className="graph-card-title" title={node.title}>{node.title}</p>
    {!main && <button type="button" className="graph-paper-target" aria-label={`以「${node.title}」为中心${relation ? `（${relation}知识）` : ""}`}
      aria-disabled={closing || undefined} onClick={() => onRecenter(node.id)} />}
    <FocusLink route="library" href={knowledgeHref(node.id)} anchor={node.id} className="graph-card-link">
      打开正文<span aria-hidden="true">↗</span><span className="graph-visually-hidden"> · {node.title}</span>
    </FocusLink>
  </div>
}

export function KnowledgeGraphBoard({ node, relations, archive, centerPaper, closingTo, opening, onRecenter }: {
  node: KnowledgeNode; relations: Relation[]; archive: Archive; centerPaper: Ref<HTMLDivElement>;
  closingTo?: KnowledgeId; opening: boolean;
  onRecenter: (id: KnowledgeId) => void
}) {
  const nodes = placeNodes(relations)
  const root = { node, ...center }
  const selected = nodes.find((item) => item.node.id === closingTo)
  const target = selected ?? root
  const motion = {
    '--graph-center-x': center.desktop.x + '%', '--graph-center-y': center.desktop.y + '%',
    '--graph-center-small-x': center.compact.x + '%', '--graph-center-small-y': center.compact.y + '%',
    '--graph-target-x': target.desktop.x + '%', '--graph-target-y': target.desktop.y + '%',
    '--graph-target-small-x': target.compact.x + '%', '--graph-target-small-y': target.compact.y + '%',
    '--graph-close-time': graphTiming.closing + 'ms', '--graph-open-time': graphTiming.opening + 'ms',
  } as CSSProperties
  return <div className="graph-board-container">
    <section className="graph-board" data-hierarchy={relations.some(item => item.kind !== "related")} aria-label={`${node.title}的关系图`}>
      <div className="graph-layout" style={motion} data-closing={Boolean(selected)} data-opening={opening}>
        <RelationLines root={root} nodes={nodes} mode="desktop" />
        <RelationLines root={root} nodes={nodes} mode="compact" />
        <GraphCard item={root} paperRef={centerPaper} archive={archive} onRecenter={onRecenter} />
        {nodes.map((item, index) => <GraphCard key={item.node.id} item={item} index={index} archive={archive}
          selected={item === selected} closing={Boolean(selected)} onRecenter={onRecenter} />)}
      </div>
    </section>
  </div>
}
