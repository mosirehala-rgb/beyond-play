import type { LessonVisual } from './types'
import { camp } from './designCamp'

type State = { index: number }
const vasePattern = 'M-35 4l9-8 12 8-12 8Zm24 0L0-4l11 8-11 8Zm25 0 12-8 9 8-9 8Z'

function Label({ x, y, text, size = 15, color = '#293c35' }: {
  x: number; y: number; text: string; size?: number; color?: string
}) {
  return <text x={x} y={y} fontWeight={700} fontSize={size} textAnchor="middle" fill={color} stroke="none">{text}</text>
}

function Vase({ x, y, scale = 1, paint = '#b96648' }: { x: number; y: number; scale?: number; paint?: string }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M-19-41h38q-9 16 9 24Q58-2 21 40l1 5h-44l1-5Q-58-2-28-17q18-8 9-24Z" fill={paint} />
    <path d="M-19-41h38q-9 16 9 24Q58-2 21 40l1 5H6q52-42 15-60Q6-25 11-41Z" fill="#493d3040" stroke="none" />
    <path d="M-37-7h74q3 7-2 22h-70q-5-10-2-22Z" fill="#f3dfa9" />
    <path d={vasePattern} fill="#417969" strokeWidth="1.7" />
    <path d="M-22-46h44v7h-44ZM-22 39h44v6h-44Z" fill="#efbd70" />
    <path d="M-28-13q8-5 11-9m-9 44 6 9" stroke="#ffeece" strokeWidth="3.5" />
  </g>
}

function Plinth({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d="M-48 4h96v31h-96Z" fill="#bba783" />
    <path d="M-56 0H56v9H-56Zm0 31H56v7H-56Z" fill="#f1d7a4" />
    <path d="M-17 14h34v12h-34Z" fill="#f4cb75" />
  </g>
}

function Star({ x, y }: { x: number; y: number }) {
  return <path d={`M${x} ${y - 13}l4 9 9 4-9 4-4 9-4-9-9-4 9-4Z`} fill="#f6c55f" stroke="#996530" />
}

function MuseumScene({ index }: State) {
  return <g>
    <path d="M12 159h336" stroke="#b49266" />
    <path d="M42 158V77a62 62 0 0 1 124 0v81Z" fill="#d9e6d4" stroke="#bfad87" />
    <path d="M206 158V77a54 54 0 0 1 108 0v81Z" fill="#eddec1" stroke="#bfad87" />
    <Plinth x={104} y={121} />
    <Vase x={104} y={80} scale={0.9} />
    {index === 0 ? <>
      <Plinth x={260} y={121} />
      <Vase x={260} y={87} scale={0.74} paint="#5c9689" />
      <Star x={41} y={63} /><Star x={165} y={93} /><Star x={311} y={61} />
      <path d="M92 66h1m22 0h1m-18 4q6 6 11 0" strokeWidth="3" />
    </> : index === 1 ? <g transform="rotate(6 249 87)">
      <path d="M188 25h125v115H188Z" fill="#fff9e3" />
      <Label x={250} y={49} text="找出相同纹样" />
      {[0, 1, 2].map(n => <g key={n} transform={`translate(210 ${68 + n * 27})`}>
        <rect x="-8" y="-8" width="16" height="16" rx="3" fill={n ? '#f8ecd0' : '#3f846f'} />
        {n === 0 && <path d="M-4 0l3 4 6-8" stroke="#fff8e4" />}
        <path d="M20 0h55" stroke="#a89878" strokeDasharray={n === 0 ? '0' : '4 5'} />
      </g>)}
    </g> : <>
      <path d="M183 27H330V147H183Z" fill="#d4ddd1" />
      <path d="M199 65h115m-115 39h115M238 37v100m39-100v100" stroke="#91ab98" strokeDasharray="4 5" />
      <path d="m208 36 42 2-6 27-31 1-7-23Zm53 51 22-15 26 22-14 34-29-8Z" fill="#c5724f" />
      <path d="M205 92h40l-8 27-33-4Z" strokeDasharray="4 4" fill="#fff8db" />
      <path d="M159 84Q180 71 211 98l-10-1m10 1-2-11" stroke="#294e45" strokeWidth="3" />
    </>}
  </g>
}

function JourneyScene({ index }: State) {
  return <g>
    <path d="M31 28Q71 14 113 34T218 30Q265 13 327 30l12 117q-56-13-110 4t-117 0q-49-14-89 2Z" fill="#f7eac7" />
    <path d="M115 43l-1 96M219 39l7 102" stroke="#d5bb8d" strokeDasharray="6 5" />
    <path d="M74 112Q88 145 141 122T183 64Q232 39 246 80T282 109" stroke="#b49873" strokeDasharray="4 6" strokeWidth="3" />
    {index >= 1 && <path d="M74 112Q88 145 141 122T183 64" stroke="#408673" strokeWidth="4" />}
    {index >= 2 && <path d="M183 64Q232 39 246 80T282 109" stroke="#408673" strokeWidth="4" />}
    {[[71, 97], [177, 61], [285, 94]].map(([x, y], i) => <g key={x} transform={`translate(${x} ${y})`}>
      <circle r={i === index ? 40 : 30} fill={i === index ? '#ffe29b' : '#fff8dd'} stroke={index === i ? '#a55329' : '#908562'} strokeWidth={index === i ? 3.5 : 2} />
      <g transform={i === index ? 'scale(1.18)' : 'scale(.83)'}>
        {i === 0 ? <Vase x={0} y={0} scale={0.55} /> : i === 1 ? <>
          <circle r="16" cx="-4" cy="-5" fill="#d2e3d9" />
          <path d="m9 8 13 13" strokeWidth="7" />
          <path d="M-16-4-4-12 8-4-4 4Z" fill="#3b7e73" />
        </> : <>
          <path d="M-22-18h44v37h-44Z" fill="#fffbea" />
          <path d="M-16-8h15m-15 9h8m-8 9H2" stroke="#b69466" />
          <path d="M2 3l6 6 13-16" stroke="#408673" strokeWidth="4" />
        </>}
      </g>
      {i < index && <path d="M8-23l8 8 13-17" stroke="#27584f" strokeWidth="5" />}
    </g>)}
  </g>
}

const patterns = [
  'M-20 0a7 7 0 1 1 14 0 7 7 0 1 1-14 0M6 0a7 7 0 1 1 14 0 7 7 0 1 1-14 0',
  'M-24 0l11-8 11 8-11 8ZM2 0l11-8 11 8-11 8Z',
  'M-23 7l11-14L-1 7ZM1 7 12-7 23 7Z',
]

function ShardScene({ index }: State) {
  return <g>
    <ellipse cx="111" cy="154" rx="89" ry="10" fill="#9878442b" stroke="none" />
    <Vase x={111} y={84} scale={1.54} />
    <path d="M68 63 131 59 148 77 143 115 97 127 71 116 79 91Z"
      fill={index < 0 ? '#fff5db' : '#be7351'} strokeDasharray={index < 0 ? '4 4' : undefined} />
    {index < 0 ? <Label x={112} y={100} text="？" size={28} /> : <>
      <path d="m74 73 70 0 4 4-4 30H76l3-16Z" fill="#f3dfa9" stroke="none" />
      {index === 1
        ? <path d={vasePattern}
          transform="translate(111 84) scale(1.54)" fill="#417969" strokeWidth="1.7" />
        : <path d={patterns[index]} transform="translate(111 90) scale(1.25)" fill="#417969" />}
      <path d={index === 1 ? 'M169 44l9 10 17-23' : 'M174 37l17 17m0-17-17 17'} stroke={index === 1 ? '#327553' : '#b25239'} strokeWidth="5" />
    </>}
    {patterns.map((d, i) => <g key={i} transform={`translate(282 ${34 + i * 56})`}>
      <path d="M-42-21 36-18 45-6 35 20-14 22-40 17-37 1Z" fill={index === i ? '#efb35c' : '#c27552'} />
      <path d="M-39-12H41l4 6-7 17H-39l2-10Z" fill="#f3dfa9" strokeWidth="1.7" />
      <path d={d} fill="#417969" />
    </g>)}
  </g>
}

function SixDScene({ index }: State) {
  const stops = [[51, 57], [131, 57], [211, 57], [295, 57], [211, 132], [131, 132]]
  return <g>
    <path d="M22 39v113H335V39L177 8Z" fill="#f1e4c7" stroke="#b69367" />
    <path d="M35 44h288m-288 0v95h40m247-95v95" stroke="#cfb590" />
    <path d="M51 57H295V132H131" stroke="#b59368" strokeWidth="3" strokeDasharray="4 5" />
    <path d={['M51 57H131', 'M211 57H295', 'M211 132H131'][index]} stroke="#357658" strokeWidth="6" />
    <path d="M87 51l8 6-8 6m83-12 8 6-8 6m82-12 8 6-8 6M301 113l-6 8-6-8m-32 13-8 6 8 6m-83-12-8 6 8 6" />
    {stops.map(([x, y], i) => {
      const active = Math.floor(i / 2) === index
      return <g key={i} transform={`translate(${x} ${y})`}>
        <circle r={active ? 27 : 22} fill={active ? '#f4c265' : '#fff9ec'} />
        {[
          <g key="goal"><circle r="15" /><circle r="8" fill="#be6549" /><path d="M0 0l17-17m-1 6 1-6-6 1" /></g>,
          <path key="act" d="M-14 2l9 10 20-24" stroke="#357658" strokeWidth="5" />,
          <g key="people"><circle r="8" cy="-6" fill="#de9169" /><path d="M-13 13Q0-6 13 13Z" fill="#408673" /></g>,
          <path key="loop" d="M-14-2a14 14 0 0 1 27-3l-7-3m7 3 2-8m-1 15a14 14 0 0 1-27 3l7 3m-7-3-2 8" />,
          <path key="joy" d="M-8-6v2m16-2v2M-11 4Q0 18 11 4" strokeWidth="3.5" />,
          <g key="tool"><path d="M-12-11H12v22h-24Z" fill="#98b99e" /><path d="M-6-4H6M-6 3H2" /></g>,
        ][i]}
        {i === 3 && <rect x="-23" y="30" width="46" height="17" fill="#f1e4c7" stroke="none" />}
        <Label x={0} y={i > 3 ? 42 : 43} text={['1 目标', '2 行为', '3 玩家', '4 循环', '5 趣味', '6 工具'][i]} size={14} />
      </g>
    })}
    <Vase x={64} y={132} scale={0.4} />
  </g>
}

function ScoresScene({ index }: State) {
  const isRate = index === 0
  const values = [[80, 95], [75, 78], [15, 18]][index]
  const max = index === 2 ? 20 : 100
  const width = 205
  return <g>
    <Label x={180} y={19} size={14} text={`模拟数据 · 每组 20 人 · ${['完成率', '后测成绩', '成绩增量'][index]}`} />
    {[0, 0.5, 1].map(t => <g key={t}>
      <path d={`M${70 + width * t} 37v103`} stroke="#b59262" strokeWidth={t === 0 ? 2 : 1} strokeDasharray={t === 0 ? '0' : '4 5'} />
      <Label x={70 + width * t} y={160} text={String(max * t) + (isRate ? '%' : ' 分')} size={14} />
    </g>)}
    {values.map((n, i) => <g key={i} transform={`translate(70 ${64 + i * 49})`}>
      <Label x={-31} y={6} text={i === 0 ? 'A 组' : 'B 组'} />
      <rect y="-15" width={width * n / max} height="30" rx="4" fill={i ? '#609f89' : '#e6af5a'} />
      {index === 1 && <g>
        <path d="M1-14h122v28H1Z" fill="#ebdcc2" stroke="none" />
        <path d="M123-14v28" strokeDasharray="3 4" />
        <Label x={60} y={5} text="前测 60" size={14} />
      </g>}
      <Label x={width * n / max + 30} y={6} text={`${index === 2 ? '+' : ''}${n}${isRate ? '%' : ''}`} size={18} />
    </g>)}
  </g>
}

function PauseScene({ index }: State) {
  return <g>
    <rect x="21" y="29" width="166" height="122" rx="10" fill="#d5b585" />
    <rect x="21" y="23" width="166" height="122" rx="10" fill="#fff9e7" />
    <path d="M21 55V33q0-10 10-10h146q10 0 10 10v22Z" fill={index ? '#82ad8b' : '#ce7d59'} />
    {[49, 104, 159].map(x => <rect key={x} x={x - 5} y="14" width="10" height="22" rx="4" fill="#f9cf7d" />)}
    {Array.from({ length: 8 }, (_, i) => <g key={i} transform={`translate(${46 + i % 4 * 38} ${80 + Math.floor(i / 4) * 38})`}>
      <rect x="-13" y="-13" width="26" height="26" rx="5" fill={i > 5 ? '#f2e6cd' : '#dcebd2'} strokeWidth="1.6" />
      {i < 6 ? <path d="M-7 0l5 6L7-6" strokeWidth="3" stroke="#39715d" /> :
        i === 6 && <path d={index ? 'M-4-6V6M4-6V6' : 'M-6-6 6 6M6-6-6 6'} strokeWidth="3.4" stroke={index ? '#305f4d' : '#b34f37'} />}
    </g>)}
    {index === 0 ? <>
      <path d="M227 27h70v56h28l-62 59-63-59h27Z" fill="#d47c58" />
      <Label x={262} y={73} text="降级" size={20} color="#fff9df" />
      <path d="M45 123 164 73" stroke="#a7492f" strokeWidth="5" />
    </> : index === 1 ? <>
      <path d="M222 66V48h36l12 13h50v76h-98Z" fill="#c08b50" />
      <path d="M235 43h69v68h-69Z" fill="#fff9e8" />
      <path d="M248 69l10 9 26-25" stroke="#3a805b" strokeWidth="5" />
      <path d="M219 137 207 83h126l-13 54Z" fill="#efbd61" />
      <Label x={270} y={116} text="保留 6 天" size={16} />
    </> : <>
      <path d="M236 87V59a32 32 0 0 1 64 0v28h-15V59a17 17 0 0 0-34 0v28Z" fill="#95aea4" />
      <rect x="224" y="72" width="88" height="68" rx="10" fill="#efbd61" />
      <path d="M261 104a11 11 0 1 1 14 0l4 19h-22Z" fill="#406454" />
    </>}
  </g>
}

export const design: LessonVisual[] = [
  ...camp,
  {
    id: 'C06-L01', question: '给陶罐画个笑脸，参观就游戏化了吗？',
    headers: ['概念', '在博物馆里'],
    rows: [['趣味装饰', '换外观，参观方式照旧'], ['游戏化', '参观时加挑战和进度'], ['严肃游戏', '以学习为目的的完整游戏'], ['游戏式学习', '用游戏教学，也可用娱乐游戏']],
    options: [
      { label: '换装饰', row: 0, feedback: '陶罐多了表情，参观者依然只是看展。' },
      { label: '加任务', row: 1, feedback: '寻找同类纹样并记录进度，主活动仍是参观。' },
      { label: '做成游戏', row: 2, feedback: '按纹样反复拼合碎片，完成修复才能过关。' },
    ],
    takeaway: '看原活动是否保留、游戏为何设计、教师怎样使用，就能区分这些概念。', Scene: MuseumScene,
  },
  {
    id: 'C06-L02', question: '新手进展厅后，下一步该做什么？',
    headers: ['设计元素', '它能帮上什么忙'],
    rows: [['选择', '自选感兴趣的展品'], ['挑战与反馈', '找纹样，核对匹配依据'], ['进度', '记录已经会做的任务'], ['奖励', '效果取决于目标和情境']],
    options: [
      { label: '选展品', row: 0, feedback: '从喜欢的陶罐开始，自选路线给新手一个起点。', target: [31, 57, 80, 80] },
      { label: '找纹样', row: 1, feedback: '放大菱形纹，试着在另一件展品上找同类。', target: [137, 21, 80, 80] },
      { label: '存成果', row: 2, feedback: '把比对理由存入手账，回顾时能看到自己会什么。', target: [245, 54, 80, 80] },
    ],
    takeaway: '让进度跟着实际能力走。登录次数只能记录来过几次。', Scene: JourneyScene,
  },
  {
    id: 'C06-L03', question: '哪块碎片能接上陶罐的纹样？',
    headers: ['设计层次', '陶罐修复游戏'],
    rows: [['现实目标', '学会辨认纹样'], ['游戏目标', '找对缺片，复原陶罐'], ['核心行动', '沿边缘比较相邻图案'], ['迁移任务', '换件器物，再解释判断依据']],
    intro: { row: 1, feedback: '挑一块碎片补上缺口，观察图案能否延续。' },
    options: [
      { label: '圆点纹', row: 2, feedback: '圆点和左右两侧的尖角对不上，再试试。', target: [235, 8, 94, 52] },
      { label: '菱形纹', row: 3, feedback: '纹样接上了！换只新罐也能说明理由吗？', target: [235, 64, 94, 52] },
      { label: '三角纹', row: 2, feedback: '上半部分相似，下面还少一个尖角。', target: [235, 120, 94, 52] },
    ],
    takeaway: '让玩家用目标知识完成任务，再用新情境检查能否举一反三。', Scene: ShardScene,
  },
  {
    id: 'C06-L04', question: '想让人看懂展品，先挑工具还是定目标？',
    headers: ['6D 顺序', '策划一次纹样探索'],
    rows: [['目标与行为', '能认纹样，指出相似处'], ['玩家与循环', '新手找图、核对、再试'], ['趣味与工具', '像寻宝一样用放大镜找线索']],
    options: [
      { label: '定方向', row: 0, feedback: '先把“理解展品”变成可观察的比较行为。' },
      { label: '设计过程', row: 1, feedback: '新手可以按提示寻找，每次核对都得到新线索。' },
      { label: '选工具', row: 2, feedback: '想保留寻宝的乐趣，再决定配放大镜和线索册。' },
    ],
    takeaway: '6D 帮助安排设计步骤。行业框架可以启发构思，效果还要实测。', Scene: SixDScene,
  },
  {
    id: 'C06-L05', question: '完成率高了，成绩也会提高那么多吗？',
    headers: ['指标', '能回答的问题'],
    rows: [['行为', '有多少人完成任务'], ['学习', '前后测 A 组 60 → 75，B 组 60 → 78'], ['组间比较', '两组各提高了多少分'], ['体验', '参与者怎样评价任务']],
    options: [
      { label: '完成率', row: 0, feedback: 'B 组高 15 个百分点，说明完成任务的人更多。' },
      { label: '看成绩', row: 1, feedback: '两组前测都为 60 分，后测分别为 75、78 分。' },
      { label: '比增量', row: 2, feedback: 'B 组提高 18 分，A 组提高 15 分，相差 3 分。' },
    ],
    takeaway: '完成率反映参与。缺少分组方式和个体差异信息，不能据此认定因果。', Scene: ScoresScene,
  },
  {
    id: 'C06-L06', question: '连续学习六天后，休息一天会失去什么？',
    headers: ['审查角度', '改写签到规则'],
    rows: [['公平', '给时间有限的人留出余地'], ['自主', '允许暂停，保留学习成果'], ['隐私', '只记必要数据，分享由本人选'], ['透明', '提前说明记录用途和后果']],
    options: [
      { label: '断签降级', row: 0, feedback: '休息就扣掉已有进度，时间不固定的人更吃亏。' },
      { label: '允许暂停', row: 1, feedback: '已完成的六天仍保留，回来可以接着学。' },
      { label: '自主分享', row: 2, feedback: '记录默认私密，是否参加公开比较由本人决定。' },
    ],
    takeaway: '同一种排名或签到，参与方式、公开范围和中断后果都会改变风险。', Scene: PauseScene,
  },
]
