import { useEffect, useRef, type CSSProperties, type Ref } from 'react'
import { getKnowledge, knowledgeHref, type KnowledgeId, type KnowledgeNode } from '../../content/knowledge'
import { knowledgeNeighbors } from '../../content/knowledgeGraph'
import { knowledgeStatus, type Archive } from '../../content/learningArchive'
import { paintCork } from '../desk/textures'
import { FavoriteIcon } from './ArchiveControls'
import { FocusLink } from './FocusLinks'

export const graphPageSize = 6
export const graphTiming = { closing: 460, opening: 430 }
type Point = { x: number; y: number }
type Placement = { node: KnowledgeNode; desktop: Point; compact: Point }
type Layout = 'desktop' | 'compact'

const center = { desktop: { x: 50, y: 37 }, compact: { x: 50, y: 5 } }
const desktopPins = [
  { x: 17, y: 9 }, { x: 82, y: 12 },
  { x: 19, y: 37 }, { x: 80, y: 40 },
  { x: 16, y: 66 }, { x: 84, y: 69 },
]

function placeNodes(ids: KnowledgeId[]) {
  const rowCount = Math.ceil(ids.length / 2)
  return ids.flatMap((id, index): Placement[] => {
    const node = getKnowledge(id)
    if (!node) return []
    const pin = desktopPins[index]
    const row = Math.floor(index / 2)
    return [{
      node,
      desktop: rowCount === 3 ? pin : { x: pin.x, y: rowCount === 1 ? center.desktop.y : 21 + row * 34 },
      compact: { x: index % 2 ? 75 : 25, y: 27 + row * 23 },
    }]
  })
}

function CorkSurface() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const surface = canvas.current
    const ctx = surface?.getContext('2d')
    if (surface && ctx) paintCork(ctx, surface.width, surface.height)
  }, [])
  return <canvas ref={canvas} width={1280} height={650} className="graph-cork" aria-hidden="true" />
}

function RelationLines({ root, nodes, mode }: { root: Placement; nodes: Placement[]; mode: Layout }) {
  const secondary = nodes.flatMap((source, index) => {
    const related = knowledgeNeighbors(source.node.id)
    return nodes.slice(index + 1).filter((target) => related.includes(target.node.id))
      .map((target) => ({ source, target }))
  })
  return <svg className={`graph-connections graph-connections--${mode}`} viewBox="0 0 100 100"
    preserveAspectRatio="none" aria-hidden="true">
    {secondary.map(({ source, target }) => <Thread key={source.node.id + target.node.id}
      origin={source[mode]} destination={target[mode]} secondary />)}
    {nodes.map((item, index) => <Thread key={item.node.id} origin={root[mode]} destination={item[mode]} tone={index % 3} />)}
  </svg>
}

function Thread({ origin, destination, tone, secondary }: {
  origin: Point; destination: Point; tone?: number; secondary?: boolean
}) {
  const middleX = (origin.x + destination.x) / 2
  const middleY = (origin.y + destination.y) / 2 + (secondary ? 0.8 : 1.2)
  return <path d={`M ${origin.x} ${origin.y} Q ${middleX} ${middleY} ${destination.x} ${destination.y}`}
    data-tone={tone} data-secondary={secondary} vectorEffect="non-scaling-stroke" />
}

function GraphCard({ item, index, paperRef, archive, selected, closing, onRecenter }: {
  item: Placement; index?: number; paperRef?: Ref<HTMLDivElement>; archive: Archive;
  selected?: boolean; closing?: boolean;
  onRecenter: (id: KnowledgeId) => void
}) {
  const { node, desktop, compact } = item
  const main = index === undefined
  const status = knowledgeStatus(archive, node.id)
  const favorite = archive.bookmarks.includes(node.id)
  const position = {
    '--graph-x': desktop.x + '%', '--graph-y': desktop.y + '%',
    '--graph-small-x': compact.x + '%', '--graph-small-y': compact.y + '%',
  } as CSSProperties
  return <div ref={paperRef} className="graph-card" data-center={main} data-learned={status === '已学'}
    data-paper={index} data-selected={selected} style={position} tabIndex={main ? -1 : undefined}
    role={main ? 'group' : undefined} aria-label={main ? `中心知识点：${node.title}` : undefined}>
    <div className="graph-card-meta">
      {main && <span className="graph-center-mark">中心</span>}
      <span>{status}</span>
      {favorite && <span className="favorite-indicator"><FavoriteIcon filled /><span className="graph-visually-hidden">已收藏</span></span>}
    </div>
    <p className="graph-card-title" title={node.title}>{node.title}</p>
    {!main && <button type="button" className="graph-paper-target" aria-label={`以「${node.title}」为中心`}
      aria-disabled={closing || undefined} onClick={() => onRecenter(node.id)} />}
    <FocusLink route="library" href={knowledgeHref(node.id)} anchor={node.id} className="graph-card-link">
      打开正文<span aria-hidden="true">↗</span><span className="graph-visually-hidden"> · {node.title}</span>
    </FocusLink>
  </div>
}

export function KnowledgeGraphBoard({ node, ids, archive, centerPaper, closingTo, opening, onRecenter }: {
  node: KnowledgeNode; ids: KnowledgeId[]; archive: Archive; centerPaper: Ref<HTMLDivElement>;
  closingTo?: KnowledgeId; opening: boolean;
  onRecenter: (id: KnowledgeId) => void
}) {
  const nodes = placeNodes(ids)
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
    <section className="graph-board" aria-label={`${node.title}的关系图`}>
      <CorkSurface />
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
