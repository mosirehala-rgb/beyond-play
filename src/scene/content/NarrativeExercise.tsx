import { useState } from 'react'
import { ExperimentSave } from './ExperimentSave'

const clues = {
  weather: { label: '气象记录', text: '6 月 12 日傍晚，暴雨冲断了通往旧研究站的道路。' },
  power: { label: '故障日志', text: '同一天 18:42，主电源进水。值班员先将一份档案移到干燥处。' },
  archive: { label: '残缺档案', text: '封面写着「迁出备份」。夹层还留着几页空白，后续观测没有记录。' },
} as const
const paths = {
  investigate: { label: '问：档案怎么保住的？', text: '值班员说，他先抢救了能搬走的纸本。这条路径先解释了档案为什么残缺。' },
  repair: { label: '问：电源什么时候坏的？', text: '值班员翻出手表，回忆起停电的时刻。这条路径先解释了观测为什么中断。' },
} as const
type Clue = keyof typeof clues
type Item = Clue | keyof typeof paths

const rooms = ['入口', '走廊', '资料室']
const layouts = [
  { name: 'A · 气象记录在入口', objects: ['weather', 'power', 'archive'] },
  { name: 'B · 残缺档案在入口', objects: ['archive', 'power', 'weather'] },
] as const

export function NarrativeExercise() {
  const [layout, setLayout] = useState(0)
  const [orders, setOrders] = useState<Item[][]>([[], []])
  const [active, setActive] = useState<Item | null>(null)
  const items = { ...clues, ...paths }

  function discover(item: Item) {
    setActive(item)
    setOrders((current) => current.map((list, index) =>
      index === layout && !list.includes(item) ? [...list, item] : list))
  }

  return (
    <fieldset className="reading-question course-exercise">
      <legend>探索旧研究站</legend>
      <p>按房间顺序查看物件，再选一个问题问值班员。换一套布置试试看，比较你先拿到哪些信息。</p>
      <div className="reading-options" role="group" aria-label="线索布局">
        {layouts.map(({ name }, index) =>
          <button type="button" key={name} aria-pressed={layout === index} onClick={() => {
            setLayout(index)
            setActive(null)
          }}>{name}</button>)}
      </div>
      <ol className="course-clue-map" aria-label="研究站物件">
        {layouts[layout].objects.map((item, index) => <li key={rooms[index]}>
          <span>{rooms[index]}</span>
          <button type="button" aria-pressed={active === item} onClick={() => discover(item)}>{clues[item].label}</button>
        </li>)}
      </ol>
      <div className="reading-options" role="group" aria-label="与值班员对话">
        {Object.entries(paths).map(([id, path]) =>
          <button type="button" key={id} aria-pressed={active === id} onClick={() => discover(id as keyof typeof paths)}>{path.label}</button>)}
      </div>
      <p role="status">{active && <><strong>{items[active].label}</strong> {items[active].text}</>}</p>
      {orders.some((order) => order.length > 0) && <>
        <h4>信息获取顺序</h4>
        <ul>{orders.map((order, index) => order.length > 0 && <li key={layouts[index].name}>
          <strong>{layouts[index].name}</strong> {order.map((item) => items[item].label).join(' → ')}
        </li>)}</ul>
      </>}
      {orders.some((order) => order.length) && <ExperimentSave lesson="C04-L02" title={'组织叙事线索'} fields={Object.fromEntries(orders.flatMap((order, index) => order.length
        ? [[layouts[index].name, order.map((item) => items[item].label).join(' → ')]] : []))} />}
    </fieldset>
  )
}
