import { useRef, useState, type PointerEvent } from 'react'
import { ExperimentSave } from './ExperimentSave'

const gridSize = 4
type Tile = 'floor' | 'platform' | 'wall' | 'landmark'
type Tool = Tile | 'start' | 'goal'
type LevelLayout = { start: number; goal: number; tiles: Tile[] }

const pieces: Record<Tool, { label: string; symbol: string }> = {
  start: { label: '起点', symbol: '起' },
  platform: { label: '平台', symbol: '台' },
  wall: { label: '障碍', symbol: '障' },
  goal: { label: '目标', symbol: '终' },
  landmark: { label: '地标', symbol: '标' },
  floor: { label: '空地', symbol: '·' },
}
const tools: Tool[] = ['start', 'platform', 'wall', 'goal', 'landmark', 'floor']
const initialLayout: LevelLayout = {
  start: 0,
  goal: 15,
  tiles: Array.from({ length: gridSize ** 2 }, (_, index) => [5, 6, 10].includes(index) ? 'wall' : 'floor'),
}

function coordinate(index: number) {
  return [Math.floor(index / gridSize) + 1, index % gridSize + 1] as const
}

function shortestPath({ start, goal, tiles }: LevelLayout) {
  const queue = [start]
  const parents = new Map<number, number | null>([[start, null]])
  const directions = [[0, 1], [1, 0], [0, -1], [-1, 0]] as const

  for (let head = 0; head < queue.length; head += 1) {
    const current = queue[head]
    if (current === goal) break
    const [row, column] = coordinate(current)
    for (const [rowStep, columnStep] of directions) {
      const nextRow = row + rowStep
      const nextColumn = column + columnStep
      if (nextRow < 1 || nextRow > gridSize || nextColumn < 1 || nextColumn > gridSize) continue
      const next = (nextRow - 1) * gridSize + nextColumn - 1
      if (parents.has(next) || tiles[next] === 'wall') continue
      parents.set(next, current)
      queue.push(next)
    }
  }

  if (!parents.has(goal)) return []
  const path = []
  for (let cell: number | null = goal; cell !== null; cell = parents.get(cell) ?? null) path.push(cell)
  return path.reverse()
}

export function LevelLayoutExercise() {
  const [layout, setLayout] = useState(initialLayout)
  const [tool, setTool] = useState<Tool>('wall')
  const [feedback, setFeedback] = useState('')
  const [dropTarget, setDropTarget] = useState<number | null>(null)
  const grid = useRef<HTMLDivElement>(null)
  const dragOrigin = useRef<{ id: number; x: number; y: number } | null>(null)
  const path = shortestPath(layout)
  const onPath = new Set(path)

  function dropCell(event: PointerEvent<HTMLButtonElement>) {
    const origin = dragOrigin.current
    if (!origin || origin.id !== event.pointerId || Math.hypot(event.clientX - origin.x, event.clientY - origin.y) < 6) return null
    const cell = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLButtonElement>('button[data-cell]')
    return cell && grid.current?.contains(cell) ? Number(cell.dataset.cell) : null
  }

  function place(piece: Tool, index: number) {
    let next: LevelLayout
    if (piece === 'start' || piece === 'goal') {
      const otherEndpoint = piece === 'start' ? layout.goal : layout.start
      if (index === otherEndpoint || layout.tiles[index] === 'wall') {
        setFeedback('请选择可通行的格子，起点和目标需要分开。')
        return
      }
      next = { ...layout, [piece]: index }
    } else {
      if (index === layout.start || index === layout.goal) {
        setFeedback('请先移开这个格子里的起点或目标。')
        return
      }
      next = { ...layout, tiles: layout.tiles.map((tile, cell) => cell === index ? piece : tile) }
    }
    const [row, column] = coordinate(index)
    setLayout(next)
    setFeedback(`第 ${row} 行第 ${column} 列设为${pieces[piece].label}。`)
  }

  return (
    <fieldset className="reading-question course-exercise">
      <legend>搭建微型关卡</legend>
      <p>把物件拖到格子上，也可以先选工具再点格子。每次只能上下左右走一格。障碍会阻断路线，平台和地标格可通行。</p>
      <div className="reading-options course-level-tools" role="group" aria-label="关卡编辑工具">
        {tools.map((piece) => <button key={piece} data-grabbable type="button" aria-pressed={tool === piece} onClick={() => setTool(piece)}
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return
            dragOrigin.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
            event.currentTarget.setPointerCapture(event.pointerId)
          }}
          onPointerMove={(event) => {
            if (dragOrigin.current?.id === event.pointerId) setDropTarget(dropCell(event))
          }}
          onPointerUp={(event) => {
            if (dragOrigin.current?.id !== event.pointerId) return
            const target = dropCell(event)
            if (target !== null) {
              setTool(piece)
              place(piece, target)
            }
          }}
          onLostPointerCapture={() => {
            dragOrigin.current = null
            setDropTarget(null)
          }}>{piece === 'floor' ? '清除物件' : pieces[piece].label}</button>)}
      </div>
      <div className="course-level-workspace">
        <div ref={grid} className="course-level-grid" role="group" aria-label="四乘四关卡地图">
          {layout.tiles.map((tile, index) => {
            const [row, column] = coordinate(index)
            const piece: Tool = index === layout.start ? 'start' : index === layout.goal ? 'goal' : tile
            return <button key={index} type="button" data-cell={index} data-piece={piece} data-path={onPath.has(index)} data-drop={dropTarget === index}
              aria-label={`第 ${row} 行第 ${column} 列，${pieces[piece].label}`}
              onClick={() => place(tool, index)}>{pieces[piece].symbol}</button>
          })}
        </div>
        <div className="course-level-results">
          <p role="status">{feedback && <>{feedback} </>}
            {path.length > 0 ? `目标可达，最短 ${path.length - 1} 步。` : '当前布局下没有可通行的路径。'}
          </p>
          {path.length > 0 && <p>一条最短路线 {path.map((index) => `（${coordinate(index).join('，')}）`).join(' → ')}</p>}
          <div className="reading-options course-compare-actions">
            <button type="button" onClick={() => {
              setLayout(initialLayout)
              setTool('wall')
              setFeedback('已恢复初始地图。')
            }}>恢复初始地图</button>
          </div>
          {layout !== initialLayout && <ExperimentSave lesson="C04-L04" title={'搭建关卡路径'} fields={{ 最短路径: path.length ? `${path.length - 1} 步` : '无法到达',
            布局: Array.from({ length: gridSize }, (_, row) => layout.tiles.slice(row * gridSize, (row + 1) * gridSize)
              .map((tile, column) => {
                const index = row * gridSize + column
                return pieces[index === layout.start ? 'start' : index === layout.goal ? 'goal' : tile].label
              }).join(' / ')).join('\n') }} />}
        </div>
      </div>
    </fieldset>
  )
}
