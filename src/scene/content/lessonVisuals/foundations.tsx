import type { LessonVisual } from './types'

export const foundations: LessonVisual[] = [
  {
    id: 'C00-L01', Scene: HiddenCard,
    question: '怎样让玩家自己找到藏起来的知识卡？',
    headers: ['设计环节', '这张书桌上发生了什么'],
    rows: [['体验目标', '让人想主动探索'], ['规则', '翻看物品，发现下一条线索'], ['开发协作', '美术画线索，程序响应点击'], ['游玩测试', '观察新手能否循着线索找到卡片']],
    intro: { row: 0, feedback: '点一点桌上的物品，找出第一条线索。' },
    play({ index }, choice) {
      if (index < 0 && choice !== 0) return { index, feedback: '还缺一条线索。翻翻那本闪光的书吧。' }
      if (index === 0 && choice === 2) return { index, feedback: '抽屉还打不开。桌上哪件物品也有叶子？' }
      return { index: choice }
    },
    options: [
      { label: '翻开书', target: [13, 67, 123, 69], row: 1, feedback: '书里夹着一片叶子。它指向哪件物品？' },
      { label: '挪花盆', target: [137, 9, 96, 128], row: 2, feedback: '花盆下压着一张小画。它画的是哪里？' },
      { label: '拉抽屉', target: [234, 39, 111, 111], row: 3, feedback: '找到了！请一位新手试试，看看线索是否够清楚。' },
    ],
    takeaway: '游戏设计是开发的一环，设计师围绕体验目标制定规则，再用试玩检验效果。',
  },
  {
    id: 'C00-L02', Scene: StudyMap,
    question: '同样学游戏设计，目标不同，先复习哪几章？',
    headers: ['目标', '建议重点回看的章节'],
    rows: [['做出原型', '基础、机制、设计实践'], ['分析体验', '基础、机制、心理、体验'], ['设计学习活动', '基础、机制、心理、游戏化']],
    options: [
      { label: '做原型', row: 0, feedback: '先说清玩家能做什么，再用纸片试跑规则。' },
      { label: '懂体验', row: 1, feedback: '先看规则怎样影响行为，再问玩家感受如何。' },
      { label: '设计学习活动', row: 2, feedback: '先了解学习动机，再决定用什么反馈。' },
    ],
    takeaway: '按目标找前置知识，用练习检验掌握程度。进度条只记录你走到了哪一步。',
  },
  {
    id: 'C01-L01', Scene: BlockPlay,
    question: '同一盒积木，什么时候变成了比赛？',
    headers: ['玩法', '什么发生了变化'],
    rows: [['自由搭建', '目标由自己定，可以没有输赢'], ['限时比高', '每人十块，三分钟后比高度'], ['合作搭桥', '一起搭通两岸，没人输也能玩']],
    options: [
      { label: '随心搭', row: 0, feedback: '可以搭小屋，也可以拆掉重来。' },
      { label: '比高度', row: 1, feedback: '积木数和时间固定，塔高就能用来比较。' },
      { label: '搭座桥', row: 2, feedback: '有共同目标，也有规则，却不用分胜负。' },
    ],
    takeaway: '规则给行动赋予特殊意义，胜负只是可能的结果。游戏里的合作和挫败也会影响现实。',
  },
  {
    id: 'C01-L02', Scene: LastMove,
    question: '轮到你下叉，哪一步既能挡住对手，又能赢？',
    headers: ['形式元素', '拆开看这一盘棋'],
    rows: [['玩家与目标', '两人都想让三枚棋子连成线'], ['程序与规则', '轮流落子，只能下在空格'], ['边界与资源', '棋盘限定范围，可用空格有限'], ['冲突与结果', '争夺关键格，可能胜、负或平局']],
    intro: { row: 1, feedback: '点棋盘上的一个空格，看看对手会怎么走。' },
    options: [
      { label: '右上', target: [204, 14, 49, 49], row: 3, feedback: '斜线连成了！你也堵住了对手的横线。' },
      { label: '左中', target: [105, 64, 49, 49], row: 2, feedback: '右上还空着，对手补上圆圈就赢了。' },
      { label: '右中', target: [204, 64, 49, 49], row: 3, feedback: '没能连成线，对手抢先占了右上角。' },
    ],
    takeaway: '拆解游戏时，先看谁想做什么，再看行动过程、限制和结果。这里的「程序」指行动步骤。',
  },
  {
    id: 'C01-L03', Scene: IslandPuzzle,
    question: '把寻路棋搬到手机上，玩法就变了吗？',
    headers: ['分类维度', '问一个具体问题'],
    rows: [['主导玩法', '玩家要解开路线谜题吗？'], ['媒介与平台', '用纸质棋盘还是手机？'], ['参与方式', '独自解题还是两人合作？']],
    options: [
      { label: '摆上棋盘', row: 0, feedback: '找出通往灯塔的路，核心是解谜。' },
      { label: '搬到手机', row: 1, feedback: '换成触屏操作，找路的目标没变。' },
      { label: '邀请同伴', row: 2, feedback: '两人分头探路，可以同时是合作和解谜游戏。' },
    ],
    takeaway: '一款游戏可以有多个标签。「手机端」说的是平台，「解谜」说的是玩家在做什么。',
  },
  {
    id: 'C01-L04', Scene: DoorStudy,
    question: '在门口停了 12 秒，就能说玩家迷路了吗？',
    headers: ['分析步骤', '门前的 12 秒'],
    rows: [['观察事实', '停留 12 秒，按了两次键'], ['可能解释', '没看见提示，或在想走哪条路'], ['检验假设', '加提示后，误按次数会减少吗？']],
    options: [
      { label: '回看记录', row: 0, feedback: '计时和按键可以核对，玩家的心情还不知道。' },
      { label: '猜原因', row: 1, feedback: '他也可能在看路牌。可以听听他怎么说。' },
      { label: '加提示', row: 2, feedback: '只改开门提示，比较两组新手的误按次数。' },
    ],
    takeaway: '先记录能看见的行为，再提出几种解释，最后用对比测试区分它们。',
  },
]

function Glint({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return <path transform={`translate(${x} ${y}) scale(${scale})`} fill="#ffc755" stroke="#b26a22" strokeWidth={1.4}
    d="M0-11 3-3 10 0 3 3 0 11-3 3-10 0-3-3Z" />
}

const lettering = { fill: '#293c35', stroke: 'none', fontSize: 14, fontWeight: 650 } as const
const paths = ['M112 86Q161 19 250 33', 'M112 86H183Q209 93 250 89', 'M112 86H183Q210 150 250 145']

function StudyMap({ index }: { index: number }) {
  const chapters = [[42, 87, 1], [112, 86, 2], [183, 86, 3], [250, 33, 5], [250, 89, 4], [250, 145, 6]]
  return <g>
    <path d="M10 25 110 12l94 8 130-11 13 149-112 12-115-9-97 7Z" fill="#f7e6bf" stroke="#ac8555" />
    <path d="m110 14 10 145 114 10L204 21Z" fill="#eed4a3" stroke="none" />
    <path d="M17 53q26 11 62-4 30-13 49-9M278 14q-29 37 43 52t3 47q-40 22-6 46" stroke="#93c2b5" strokeWidth={9} />
    <path d="m41 137 15-25 16 25m-7-14 17-23 26 37H41" fill="#adbf87" stroke="#64805a" />
    <path d="m73 114 9-14 12 17-12-4Z" fill="#fff9e6" stroke="none" />
    <g transform="translate(55 42)" strokeWidth={1.6}>
      <circle r="16" fill="#ffedc6" />
      <path d="m6-21-2 22-9 18L-4-1Z" fill="#bd6544" />
      <path d="M-5 19-4-1l8 2Z" fill="#548879" />
    </g>
    <path d="m138 119 6-8 6 8m-3 17 7-10 7 10m9-17 6-9 6 9" stroke="#8e9c6d" strokeWidth={4}/>
    {paths.map(path => <path d={path} key={path} stroke="#ad9469" strokeDasharray="3 6" strokeWidth={3}/>)}
    <path d={`M42 87H112 ${paths[index]}`} stroke="#2a6d5d" strokeWidth={6}/>
    <path d={`M42 87H112 ${paths[index]}`} stroke="#b9dd9d" strokeWidth={2} strokeDasharray="6 6" />
    {chapters.map(([x, y, chapter], i) => {
      const active = i < 2 || (i === 2 && index > 0) || i === index + 3
      return <g key={chapter} transform={`translate(${x} ${y})`}>
        <circle r="16" cy="3" fill={active ? '#2a6557' : '#b4976b'} stroke="none" />
        <circle r="16" fill={active ? '#ffce6e' : '#fff2d2'} stroke={active ? '#384d3c' : '#b4976b'} />
        <text {...lettering} fontSize="17" y="6" textAnchor="middle">{chapter}</text>
        {i === index + 3 && <Glint x={-18} y={-13} scale={0.85} />}
      </g>
    })}
    {['做原型', '懂体验', '游戏化'].map((text, i) => <g key={text} transform={`translate(272 ${19 + i * 56})`}>
      <rect width="59" height="28" rx="4" fill={i === index ? '#346754' : '#fbf0cf'} stroke="#947147" strokeWidth={1.5}/>
      <text {...lettering} x="30" y="19" textAnchor="middle" fill={i === index ? '#fff9db' : '#775f3e'}>{text}</text>
    </g>)}
  </g>
}

function Block({ x, y, color, width = 38 }: { x: number; y: number; color: string; width?: number }) {
  return <g transform={`translate(${x} ${y})`} strokeWidth={1.8}>
    <path d={`M0 0l9-6h${width}v22l-9 6H0Z`} fill={color}/>
    <path d={`M0 0h${width}l9-6H9Z`} fill="#fffae0" fillOpacity={0.45}/>
    <path d={`M${width} 0v22l9-6V-6Z`} fill="#533922" fillOpacity={0.24}/>
    <path d={`M4 4h${width - 13}`} stroke="#fff2cc" strokeOpacity={0.55}/>
  </g>
}

function BlockPlay({ index }: { index: number }) {
  const paints = ['#559989', '#e9ae52', '#c76e54', '#90b46c']
  return <g>
    <ellipse fill="#b4824a" opacity=".18" stroke="none" cx="180" cy="149" rx="157" ry="12" />
    {index === 0 && <>
      <Block x={97} y={121} width={132} color={paints[1]}/>
      <Block x={105} y={99} color={paints[2]}/><Block x={184} y={99} color={paints[3]}/>
      <Block x={105} y={77} color={paints[0]}/><Block x={184} y={77} color={paints[1]}/>
      <Block x={96} y={55} width={136} color={paints[0]}/>
      <path d="m105 55 56-39 10-6 65 39-10 6Z" fill="#bc573d"/>
      <path d="m162 16 9-6 65 39-10 6Z" fill="#94412c" />
      <circle cx="165" cy="38" r="8" fill="#fcd66b"/>
      <Block x={32} y={124} color={paints[3]}/><Block x={268} y={127} color={paints[0]}/>
      <circle cx="265" cy="96" r="22" fill="#e9ae52" /><path d="M250 92q3-9 13-11" stroke="#fff3b2" strokeWidth={4}/>
    </>}
    {index === 1 && <>
      {[4, 6].map((height, j) => <g key={j}>
        {Array.from({ length: height }, (_, i) => <Block key={i} x={82 + 125 * j + i % 2 * 6}
          y={125 - 22 * i} color={paints[(i + j) % 4]} width={50} />)}
        <path d={`M${66 + j * 125} 147v-${height * 22 + 5}h11`} strokeDasharray="3 4"/>
        {Array.from({ length: height }, (_, i) => <path key={i} d={`M${60 + j * 125} ${145 - 22 * i}h7`} />)}
      </g>)}
      <circle cx="111" cy="29" r="24" fill="#ffefca" /><path d="M111 11v18l11 5" stroke="#b34d2e" strokeWidth={3}/>
      <text {...lettering} x="144" y="35">3 分钟</text>
      <Glint x={287} y={34}/><Glint x={304} y={22} scale={0.55}/>
    </>}
    {index === 2 && <>
      <path d="M77 148q80-42 209 0-74 33-209 0Z" fill="#81bfb6" stroke="none" />
      <path d="M129 147h32m18 8h25m-24-15h34" stroke="#fff8d0"/>
      {[39, 244].map(x => <g key={x}>
        <Block x={x} y={122} color={paints[0]} width={70}/><Block x={x + 10} y={100} color={paints[1]} width={54}/>
        <Block x={x + 16} y={78} color={paints[2]}/>
      </g>)}
      <Block x={48} y={56} width={244} color={paints[3]} />
      <path d="M94 39q76-49 165 0m-5-14 6 15-17 2" strokeWidth={3} strokeDasharray="5 5" stroke="#557760"/>
      <circle cx="79" cy="37" r="18" fill="#edb352" />
      <path d="M66 35q3-8 10-9" stroke="#fff3cf" strokeWidth={4}/>
    </>}
  </g>
}

function LastMove({ index }: { index: number }) {
  const move = [2, 3, 5][index]
  const cells = ['o', 'o', '', '', 'x', '', 'x', 'x', 'o']
  if (index >= 0) cells[move] = 'x'
  if (index > 0) cells[2] = 'o'
  return <g>
    <rect x="97" y="9" width="166" height="166" rx="11" fill="#b98146" />
    <rect x="97" y="4" width="166" height="165" rx="11" fill="#ebcb8e" />
    <rect x="105" y="12" width="150" height="150" rx="5" fill="#fff1cd" />
    <path d="M155 12v150m50-150v150M105 62h150m-150 50h150" stroke="#ac895c" />
    {cells.map((cell, i) => <g key={i} transform={`translate(${130 + (i % 3) * 50} ${37 + Math.floor(i / 3) * 50})`}>
      {i === move && <rect x="-23" y="-23" width="46" height="46" rx="5" stroke="none" fill="#f7cc60" />}
      {cell === 'x' ? <path d="m-13-13 26 26m-26 0 26-26" stroke="#297561" strokeWidth={8}/> :
        cell === 'o' ? <circle r="15" strokeWidth={7} stroke="#ba523d" /> :
          <circle r="11" stroke="#998059" strokeDasharray="2 5" strokeWidth={2}/>}
    </g>)}
    {index >= 0 && <path d={index === 0 ? 'M112 155 248 19' : 'M111 37h138'} strokeWidth={4} stroke={index === 0 ? '#183f34' : '#793522'}/>}
    <path d="M38 65l28 28m-28 0 28-28" strokeWidth={9} stroke="#297561" />
    <circle cx="308" cy="79" strokeWidth={8} r="18" stroke="#ba523d" />
    <text {...lettering} x="52" y="123" textAnchor="middle">你</text>
    <text {...lettering} x="308" y="123" textAnchor="middle">对手</text>
    <Glint x={index <= 0 ? 54 : 308} y={36} />
  </g>
}

function IslandPuzzle({ index }: { index: number }) {
  return <g>
    <ellipse cx="181" cy="161" rx="157" ry="12" stroke="none" fill="#af794c" opacity=".17" />
    {index === 0
      ? <><path d="M51 16h260v138l-9 10H42V26Z" fill="#bd8047" />
        <rect x="51" y="16" width="260" height="138" fill="#f4cc83" /></>
      : <><rect x="32" y="10" width="296" height="154" rx="22" fill="#4d625b"/>
        <path d="M116 6h42m-77 0h22" strokeWidth={4} /><circle cx="312" cy="85" r="6" fill="#a9c4b6"/>
        <path d="M45 68v33" stroke="#98afa0" strokeWidth={4}/></>}
    <rect x="60" y="24" width="236" height="122" rx={index === 0 ? 0 : 9} fill="#a8d7ce" />
    <path d="M78 105Q68 71 101 64t56-20q23-17 57 1t49 14q39 1 9 40t-56 16q-22-17-53 11t-85-21Z" fill="#fae3a0" stroke="#7d9b74" />
    <path d="M99 96q25-19 47-14t26-15q5-21 34-7t49 21" stroke="#b26031" strokeDasharray="4 6" strokeWidth={4} />
    {index === 2 && <path d="M226 106q-28-26-54-19t-14-11" stroke="#33695a" strokeDasharray="4 5" strokeWidth={4}/>}
    <path d="m99 59 20-27 4 16 7-5 11 16Z" fill="#799863" />
    <path d="M204 77l13-20 12 20Zm-13 0 11-15 6 15Z" fill="#6f975b" />
    <path d="M83 44h10m44 83h11m93 4h13m12-88h11m-104-5h16" stroke="#fffae2" strokeWidth={3}/>
    <g transform="translate(253 75)">
      <path d="m-11 5 4-31H7l5 31Z" fill="#ffefc4" />
      <path d="M-9-9h18l-1-8H-8Z" fill="#cb674d" stroke="none"/>
      <path d="M-8-26v-13H8v13Zm-5 0h26" fill="#ffce5d" />
      <path d="M-12-39 0-47l12 8Z" fill="#c75d45" />
    </g>
    {[0, ...(index === 2 ? [1] : [])].map(player => <g key={player}
      transform={player ? 'translate(226 99)' : 'translate(100 90)'} fill={player ? '#438b79' : '#d06845'}>
      <ellipse cy="21" rx="15" ry="5" fill="#885f3d" stroke="none" opacity=".25"/>
      <path d="M-4 1q-6 5-9 19 14 6 26 0Q10 6 4 1Z"/>
      <circle cy="-5" r="10"/><path d="M-5-7q1-4 5-4" stroke="#fff1ba" strokeWidth={3}/>
    </g>)}
    {index === 0 ? <g transform="translate(16 92) rotate(-14)">
      <rect width="39" height="39" rx="6" fill="#fff1cd" />
      {[10, 29].map(x => [10, 29].map(y => <circle key={x + '-' + y} cx={x} cy={y} r="2.5" fill="#493d30"/>))}
    </g> : <g transform="translate(24 35)" fill="#ffe9b4">
      <circle r="18" fill="#3d7869" /><circle cy="-5" r="6"/><path d="M-10 10Q-6-3 0 0q8-3 11 10"/>
      {index === 2 && <g transform="translate(311 93)"><circle r="18" fill="#bc684a"/><circle cy="-5" r="6"/><path d="M-10 10Q-6-3 0 0q8-3 11 10"/></g>}
    </g>}
  </g>
}

function DoorStudy({ index }: { index: number }) {
  return <g>
    <ellipse cx="182" cy="153" rx="157" ry="12" fill="#b7814a" opacity=".15" stroke="none"/>
    <path d="M75 148V67Q75 11 133 11q57 0 57 56v81Z" fill="#c6b698" />
    <path d="M88 148V67Q88 24 133 24q44 0 44 43v81Z" fill="#a46a43" />
    <path d="M107 39v108m26-120v120m24-111v111" stroke="#694633" strokeWidth="1.6"/>
    <path d="M75 72h13M85 35l11 10m37-34v13m45 12-11 9m9 27h14M75 110h13m89 0h13" />
    <path d="M89 64h32l7 5-7 5H89Zm0 58h32l7 5-7 5H89Z" fill="#556d63" />
    <circle cx="159" cy="95" r="8" fill="#f3c950" />
    <path d="M48 148V85h8v63ZM20 70h56V92H20L9 81Z" fill="#de9b5d" />
    <path d="M27 80h30m-30 0 8-5m-8 5 8 5" strokeWidth={3}/>
    <g transform={index === 1 ? 'translate(6 0)' : undefined}>
      <path d="m210 123-2 26h13l5-16 6 16h12l-5-28Z" fill="#516c69" />
      <rect x="209" y="95" width="35" height="36" rx="10" fill="#dea144"/>
      <rect x="232" y="97" width="23" height="34" rx="6" fill="#9c5437" />
      <path d="M218 109q-2 11-21 6" strokeWidth={12}/><path d="M218 109q-2 11-21 6" stroke="#ffd495" strokeWidth={8}/>
      <circle cx="223" cy="78" r="20" fill="#f3c791"/>
      <circle cx="211" cy="81" r="1.5" fill="#493d30" />
      <path d="M199 74q0-20 24-20 23 0 23 25l-16-5-4 11-7-11Z" fill="#417d6c"/>
      <path d="M194 73h38" strokeWidth={5}/>
    </g>
    {index === 0 && <g transform="translate(296 61)">
      <circle r="36" fill="#fffae5" /><path d="M-8-44h16M0-44v8m0 8v5m26 21h-5m-47 0h5" />
      <path d="M0-19V0l16-10" stroke="#b95436" strokeWidth={4} />
      <text {...lettering} y="23" textAnchor="middle">12 秒</text>
      <rect x="-32" y="49" width="64" height="31" rx="6" fill="#ffe0a2"/>
      <text {...lettering} y="70" textAnchor="middle">按键 ×2</text>
    </g>}
    {index === 1 && <>
      <path d="M211 79 68 81m143-2-51 15" stroke="#913f1d" strokeDasharray="5 5"/>
      <path d="M268 25h53q23 1 23 24v13q0 23-23 23h-50l-18 14 2-21q-12-8-12-28 0-25 25-25Z" fill="#fff2ca"/>
      <text {...lettering} x="294" y="66" textAnchor="middle" fontSize="31">?</text>
    </>}
    {index === 2 && <>
      <path d="M109 23h74q7 0 7 6v31q0 6-7 6h-17l-9 15-9-15h-39q-7 0-7-6V29q0-6 7-6Z" fill="#fff4cd" />
      <rect x="111" y="32" width="25" height="25" rx="4" fill="#376855" />
      <text {...lettering} x="119" y="50" fill="#fff4cd">E</text><text {...lettering} x="145" y="50">开门</text>
      <Glint x={94} y={32}/><Glint x={189} y={13} scale={0.65}/>
      <g transform="rotate(7 300 91)">
        <rect x="268" y="48" width="65" height="87" rx="5" fill="#b57c43" />
        <rect x="273" y="55" width="55" height="74" fill="#ffefc4" />
        <rect x="286" y="43" width="30" height="16" rx="3" fill="#779f8e" />
        <path d="M280 77h42m-42 17h42m-42 17h42m-31-40v46" stroke="#a88857" strokeWidth={1.5}/>
      </g>
    </>}
  </g>
}

function HiddenCard({ index }: { index: number }) {
  return <g>
    <ellipse cx="179" cy="155" rx="159" ry="10" fill="#885328" opacity=".13" stroke="none" />
    {/* Wall notes and a two-plank desktop */}
    <g transform="translate(28 16) rotate(-6 34 23)">
      <path fill="#fff2d2" d="M0 0h65v42H0Z" stroke="#b5996d" strokeWidth={1.5} />
      <path fill="#a6c299" d="m6 34 16-18 10 9 8-7 18 16Z" stroke="none" />
      <circle cx="47" cy="11" r="5" fill="#edb658" stroke="none" />
      <path fill="#ead39b" d="M19-4h29v10H19Z" stroke="none" />
    </g>
    <path d="M28 83h301l21 54-5 12H15l-5-12Z" fill="#ac643a" />
    <path d="M28 83h301l21 54H10Z" fill="#e4ac68" />
    <path d="M25 94h303M18 118h324m-230 13h117m-87-23h16m52-18h26m-52 51h51m-207 2h49" stroke="#b47740" strokeWidth={1.5} />
    <path d="M18 134h318" stroke="#ffe0a0" strokeWidth={3} />
    <g fill="#764422" opacity=".23" stroke="none">
      <ellipse cx="77" cy="122" rx="60" ry="8" /><ellipse cx="181" cy="105" rx="42" ry="7" />
      <ellipse cx="286" cy="114" rx="53" ry="9" />
    </g>
    {/* Book with a pressed leaf */}
    {index === 0 ? <g>
      <path d="m19 76 48-5 11 5 12-6 38 1 8 49-46 6-12 5-12-4-47-1Z" fill="#487a65" />
      <path d="m23 69 37-2 17 8 13-8 34-2 7 50-37 2-16 8-16-6-41 1Z" fill="#fff1cc" />
      <path d="M77 75l1 50M30 79l31-1 8 4M30 87h22m-22 8h33m-32 9h21m40 6 19-24" stroke="#b19362" strokeWidth={1.5} />
      <path d="M95 106Q81 83 116 75q4 30-21 31Z" fill="#73ae6a" />
      <path d="m90 111 21-29m-11 16 9-2m-4-6-1-7" stroke="#466445" strokeWidth={1.6} />
      <Glint x={130} y={62} />
    </g> : <g transform="rotate(-8 73 101)">
      <path d="M31 74h78q9 0 9 8v37H29q-9-9 2-19Z" fill="#2f6858" />
      <path d="M32 100h81v14H32q-9-7 0-14Z" fill="#ffe6ac" />
      <path d="M41 108h53" stroke="#c8a377" strokeWidth={1.5} />
      <path d="M32 62h81l5 41H32q-10 1-10 9V74q0-10 10-12Z" fill="#478b77" />
      <path d="m37 63 3 39m6-39 2 39" stroke="#2c534b" />
      <path d="m78 68 17 14-16 13-17-13Z" fill="#ebbb61" />
      <path d="M63 106h14v20l-7-5-7 4Z" fill="#ca6440" />
      {index === -1 && <><Glint x={118} y={55} /><Glint x={134} y={41} scale={0.55} /></>}
    </g>}
    {/* The revealed sketch matches the drawer on the right. */}
    <g transform={index === 1 ? 'translate(-28 -9) rotate(-7 175 85)' : undefined}>
      <path d="M183 81Q166 35 177 16q25 21 6 65ZM182 62q-6-38-40-31 4 28 40 31Zm1 1q-1-43 39-38-4 34-39 38Z" fill="#67975f" />
      <path d="M182 80q-3-31-41-23 16 28 41 23Zm1-3q5-26 37-23-4 20-37 23Z" fill="#9ebb67" />
      <path d="M182 74v-30m0 20 25-28m-26 25-24-19" stroke="#435d43" />
      <path d="M158 74h46l-6 29q-16 7-33 0Z" fill="#c66a45" />
      <path d="M155 69h52v11h-52Z" fill="#efa26a" />
      <path d="m165 86 3 12" stroke="#ffbb7f" strokeWidth={3}/>
    </g>
    {index === 1 && <g transform="translate(179 82) rotate(8)">
      <path d="M0 0h53v41H0Z" fill="#fff3c7" /><path d="M8 7h37v26H8Zm0 13h37M24 14h6m-6 12h6" stroke="#8a6239" />
      <Glint x={50} y={-6} />
    </g>}
    <path d="M239 55l12-13h73l11 13v58h-96Z" fill="#9d5e39"/>
    <path d="M236 54l13-16h76l13 16v6H236Z" fill="#dda560"/>
    <path d="M236 54h102m-73-10h33" stroke="#895636" />
    <path d="M246 65h82v18h-82Zm0 23h82v20h-82Z" fill="#e6af70"/>
    <path d="M281 74h12m-12 24h12" strokeWidth={4}/>
    {index === 2 && <g>
      <path d="m246 88-14 31v18h99v-18l-3-31Z" fill="#77503c"/>
      <circle cx="280" cy="91" r="47" stroke="none" fill="#ffcc52" opacity=".32" />
      <g transform="rotate(9 279 86)">
        <rect x="256" y="51" width="49" height="75" rx="4" fill="#ffd365" />
        <rect x="261" y="56" width="39" height="64" rx="2" fill="#fff0ba" stroke="#bb7624" strokeWidth={1.4} />
        <path d="m280 63 6 11 11 2-8 9 1 12-10-6-11 6 2-12-9-9 12-2Z" fill="#eaae3b"/>
        <path d="M268 105h24m-19 6h15" stroke="#ad7340" />
      </g>
      <path d="M231 116h101v23H231Z" fill="#ebb875" /><path d="M275 127h13" strokeWidth={4} />
      <Glint x={242} y={70}/><Glint x={309} y={31}/><Glint x={324} y={74} scale={0.65} />
    </g>}
  </g>
}
