import { BlockRange } from '../../../ui/BlockRange'
import { useEffect, useRef, useState } from 'react'
import type { Feature } from './config'
import { Illustration } from './Illustration'
import { Memory, shapeNames } from './illustrations/mind'

type Lab = Extract<Feature, { kind: 'lab' }>
const formats = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 3 })

function Range({ name, value, max, min = 0, step = 1, unit = '', set }: {
  name: string; value: number; max: number; min?: number; step?: number; unit?: string; set: (value: number) => void
}) {
  return <label className="lab-range">{name}<b>{value}{unit}</b>
    <BlockRange min={min} max={max} step={step} value={value}
      onChange={event => set(event.currentTarget.valueAsNumber)} />
  </label>
}

function Meter({ title, amount, max }: { title: string; amount: number; max: number }) {
  return <div className="lab-meter">
    <span>{title}</span><b>{formats.format(amount)}</b>
    <progress aria-label={title} max={max} value={amount} />
  </div>
}

function Level() {
  const [xp, set] = useState(0)
  const level = Math.min(4, Math.floor(xp / 10) + 1)
  return <div className="feature-split">
    <div className="lab-levels">{[1, 2, 3, 4].map(n => <div key={n} data-lit={n <= level}>
      <strong>{n} 级</strong><span>{(n - 1) * 10} 点</span>
    </div>)}</div>
    <div>
      <Meter title="累计经验" amount={xp} max={30} />
      <div className="reading-options">
        <button type="button" disabled={xp >= 30} onClick={() => set(xp + 3)}>练习一次 ＋3</button>
        <button type="button" onClick={() => set(0)}>重置</button>
      </div>
      <p role="status" className="feature-result">{level} 级。{level < 4 ? `还差 ${level * 10 - xp} 点升级。` : '已达到本例最高级。'}</p>
    </div>
  </div>
}

const curves = [
  { name: '等量增加', color: '#316b60', at: (n: number) => 10 + 5 * (n - 1) },
  { name: '等比增加', color: '#ac582f', at: (n: number) => 10 * 1.5 ** (n - 1) },
  { name: '逐渐饱和', color: '#6a5990', at: (n: number) => 40 - 30 * 0.5 ** (n - 1) },
]
function Growth() {
  const [level, set] = useState(3)
  const x = (n: number) => 30 + 77 * (n - 1)
  const y = (value: number) => 147 - value * 2.5
  return <div className="feature-split">
    <svg viewBox="0 0 360 180" className="feature-art" role="img" aria-label="横轴等级从 1 到 5，三条曲线都从数值 10 起步">
      {[0, 10, 20, 30, 40, 50].map(v => <g key={v}>
        <path d={`M30 ${y(v)}H338`} stroke="#826344" strokeOpacity=".25" />
        <text x="21" y={y(v) + 4} textAnchor="end" fontSize={12}>{v}</text></g>)}
      {[1, 2, 3, 4, 5].map(n => <text key={n} x={x(n)} y="169" textAnchor="middle" fontSize="14">{n}</text>)}
      <path d={`M${x(level)} 11V150`} stroke="#705638" strokeDasharray="4 4" />
      {curves.map(({ name, color, at }, i) => <g key={name} stroke={color} strokeWidth="3" fill="none">
        <polyline points={[1, 2, 3, 4, 5].map(n => x(n) + ',' + y(at(n))).join(' ')} strokeDasharray={['none', '8 3', '3 3'][i]} />
        <circle cx={x(level)} cy={y(at(level))} r={5} fill="#ffefca" />
      </g>)}
    </svg>
    <div>
      <Range name="等级" value={level} set={set} min={1} max={5} />
      <dl className="feature-review" aria-live="polite">{curves.map(({ name, color, at }) =>
        <div key={name} style={{ color }}><dt>{name}</dt><dd>{formats.format(at(level))}</dd></div>)}</dl>
    </div>
  </div>
}

function Draw() {
  const [counts, set] = useState([0, 0, 0])
  const scores = [1, 3, 8]
  const total = counts.reduce((a, b) => a + b)
  const points = counts.reduce((sum, count, i) => sum + count * scores[i], 0)
  function sample(n: number) {
    const next = counts.slice()
    for (let i = 0; i < n; i++) {
      const r = Math.random()
      next[r < 0.5 ? 0 : r < 0.9 ? 1 : 2]++
    }
    set(next)
  }
  return <div className="feature-split">
    <div>{counts.map((count, i) =>
      <Meter key={i} title={scores[i] + ' 分 · 概率 ' + [50, 40, 10][i] + '%'} amount={count} max={total || 1} />)}</div>
    <div>
      <div className="reading-options">
        {[1, 10, 100].map(n => <button type="button" key={n} onClick={() => sample(n)}>抽 {n} 次</button>)}
        <button type="button" onClick={() => set([0, 0, 0])}>重置</button>
      </div>
      <p className="feature-result" role="status">{total ? `共抽 ${total} 次，平均 ${formats.format(points / total)} 分。` : '试着抽几次，观察各分数出现的次数。'}理论期望为 2.5 分。</p>
    </div>
  </div>
}

function Effect() {
  const [base, setBase] = useState(40)
  const [rate, setRate] = useState(50)
  const raw = base * 1.5
  const effect = raw * (1 - rate / 100)
  const remaining = Math.max(0, 60 - effect)
  return <div className="feature-split">
    <div>
      <Range name="基础值" value={base} set={setBase} max={80} step={10} />
      <Range name="减伤率" value={rate} set={setRate} max={100} step={10} unit="%" />
    </div>
    <div>
      <Meter title="原始效果 · 基础值 × 1.5" amount={raw} max={120} />
      <Meter title="减伤后" amount={effect} max={120} />
      <p className="feature-result" role="status">初始生命 60，扣除后剩 {formats.format(remaining)}。{effect > 60 && '生命值最低为 0。'}</p>
    </div>
  </div>
}

function Race() {
  const [turn, set] = useState(0)
  const amplify = 4 * 1.5 ** turn
  const catchUp = 4 * 0.5 ** turn
  return <div className="feature-split">
    <div>
      <Meter title="领先者拿奖励 · 分差" amount={amplify} max={32} />
      <Meter title="落后者获补助 · 分差" amount={catchUp} max={32} />
    </div>
    <div>
      <div className="reading-options">
        <button type="button" onClick={() => set(turn + 1)} disabled={turn === 5}>结算一轮</button>
        <button type="button" onClick={() => set(0)}>重置</button>
      </div>
      <p className="feature-result" role="status">第 {turn} 轮。每轮把当前分差的一半加给指定一方，分差分别为 {formats.format(amplify)} 和 {formats.format(catchUp)}。</p>
    </div>
  </div>
}

function Stock() {
  const [income, setIncome] = useState(4)
  const [expense, setExpense] = useState(3)
  const [stock, set] = useState(10)
  const net = income - expense
  return <div className="feature-split">
    <div>
      <Range name="每轮收获" value={income} set={setIncome} max={8} unit=" 袋" />
      <Range name="每轮消耗" value={expense} set={setExpense} max={8} unit=" 袋" />
    </div>
    <div>
      <Meter title="库存 · 最多 30 袋" amount={stock} max={30} />
      <div className="reading-options">
        <button type="button" onClick={() => set(Math.max(0, Math.min(30, stock + net)))}>结算一轮</button>
        <button type="button" onClick={() => { set(10); setIncome(4); setExpense(3) }}>重置</button>
      </div>
      <p className="feature-result" role="status">现有 {stock} 袋。{stock + net < 0 ? '下轮不够用，会耗尽库存。'
        : stock + net > 30 ? '下轮仓满，多余的粮食放不下。' : net === 0 ? '收支相抵。' : `下轮净${net > 0 ? '增' : '减'} ${Math.abs(net)} 袋。`}</p>
    </div>
  </div>
}

function ResponseTime() {
  const [open, setOpen] = useState(false)
  const [delay, setDelay] = useState(0)
  const [pending, wait] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  function activate(ms: number) {
    setDelay(ms)
    wait(true)
    setOpen(false)
    timer.current = window.setTimeout(() => { setOpen(true); wait(false) }, ms)
  }
  return <div className="feature-split">
    <Illustration art={open ? 'C03-L02:2' : 'C03-L02:1'} />
    <div>
      <div className="reading-options">
        <button type="button" disabled={pending} onClick={() => activate(0)}>立即开门</button>
        <button type="button" disabled={pending} onClick={() => activate(1200)}>延迟开门</button>
        <button type="button" onClick={() => { window.clearTimeout(timer.current); wait(false); setOpen(false) }}>重置</button>
      </div>
      <p className="feature-result" role="status">{pending ? '已收到指令，等待开门。' : open
        ? delay ? '等了约 1.2 秒，门开了。你刚才想再按一次吗？' : '门立刻打开了。' : '比较两种响应速度。'}</p>
    </div>
  </div>
}

function ReverseCards() {
  const [order, reorder] = useState([0, 1, 2, 3])
  const [picks, pick] = useState<number[]>([])
  const [covered, cover] = useState(false)
  const done = picks.length === order.length
  const expected = [...order].reverse()
  const describe = (cards: number[]) => cards.map(i => shapeNames[i]).join('、')
  const correct = done && expected.every((n, i) => n === picks[i])
  function restart(shuffle: boolean) {
    if (shuffle) {
      const next = order.slice()
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        const temp = next[i]
        next[i] = next[j]
        next[j] = temp
      }
      if (next.every((n, i) => n === order[i])) next.reverse()
      reorder(next)
    }
    pick([])
    cover(false)
  }
  return <div className="feature-split">
    <svg className="feature-art" viewBox="0 0 360 180" fill="none" stroke="#493d30" strokeWidth="2.2"
      strokeLinejoin="round" strokeLinecap="round" role="img"
      aria-label={done ? '倒序为' + describe(expected) : covered ? '四张牌已盖住' : '从左到右是' + describe(order)}>
      <Memory index={done ? 2 : covered ? 1 : 0} order={order} />
    </svg>
    <div>
      <div className="reading-options">
        {!covered && <button type="button" onClick={() => cover(true)}>记好了，盖住</button>}
        {covered && !done && ['圆', '三角', '菱形', '星'].map(name => {
          const id = shapeNames.indexOf(name)
          return <button type="button" key={name} disabled={picks.includes(id)} onClick={() => pick([...picks, id])}>{name}</button>
        })}
        {done && <button type="button" onClick={() => restart(true)}>换一组</button>}
      </div>
      <p role="status" className="feature-result">{!covered ? '从左到右记住四张牌，盖住后按相反的顺序选。'
        : !picks.length ? '从最后一张开始选。' : (done ? correct ? '倒序正确！' : '对照翻开的牌，再核对一次。' : '') + '已选 ' + describe(picks)}</p>
      {covered && !done && <button type="button" className="feature-reset" disabled={!picks.length} onClick={() => pick(picks.slice(0, -1))}>撤回一步</button>}
      {covered && <button type="button" className="feature-reset" onClick={() => restart(false)}>重看原图</button>}
    </div>
  </div>
}

const models = { dice: Draw, feedback: ResponseTime, balance: Effect, growth: Growth, level: Level, stock: Stock, race: Race, memory: ReverseCards }

export function MechanicsLab({ model }: Omit<Lab, 'kind'>) {
  const LabView = models[model]
  return <LabView />
}
