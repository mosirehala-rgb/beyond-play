// These panels share the 360 × 180 coordinate system of Illustration.
type State = { index: number }

const label = { stroke: 'none', fill: '#33483e', textAnchor: 'middle', fontWeight: 650, fontSize: 16 } as const
const fill = ['#e8ad51', '#65a58c', '#ce7653', '#e9b65d']
const shapes = [
  'M0-17 16 13H-16Z',
  'M0-18 16 0 0 18-16 0Z',
  'M0-18 5-6 18-5 8 4 11 17 0 10-11 17-8 4-18-5-5-6Z',
  'M-15 0a15 15 0 1 1 30 0a15 15 0 1 1 -30 0Z',
]

function Mark({ x, y, kind, color = fill[kind], scale = 1 }: {
  x: number; y: number; kind: number; color?: string; scale?: number
}) {
  return <path transform={`translate(${x} ${y}) scale(${scale})`} d={shapes[kind]} fill={color} />
}

function Slots({ index }: State) {
  return <g>
    <path d="M22 95 45 46h270l23 49v20l-12 14H34l-12-14Z" fill="#bd8a51" />
    <path d="M22 98 45 46h270l23 52-12 18H34Z" fill="#efd19a"/>
    {[105, 255].map((x, i) => <g key={x}>
      <path transform={`translate(${x} 57)`} d="M-49 0h98l12 46H-61Z" fill={i ? '#d98060' : '#74ab77'}/>
      {index > 0 && <path d={i ? 'm241 69 28 22m0-22-28 22' : 'm89 80 12 11 20-24'} stroke="#422e21" strokeWidth="5.5" />}
      {index > 1 && <text {...label} x={x} y="154">{i ? '不能放置' : '可以放置'}</text>}
    </g>)}
    <g transform="translate(180 28) rotate(-10)">
      <path d="M-19 5q3-14 36-22 7 23-8 32Q-23 26-19 5Z" fill="#9e622f"/>
      <path d="M-10 3Q-5-3 7-6" stroke="#ffdd99" strokeWidth="4"/>
    </g>
    <path d="M156 26Q126 20 110 42l-2-13m2 13 15-2m79-14q30-6 46 16l2-13m-2 13-15-2" stroke="#926738" strokeDasharray="4 4"/>
  </g>
}

const board = [[0, 1, 2, 3, 1, 0, 3], [3, 1, 3, 0, 3, 2, 1], [1, 2, 0, 3, 1, 0, 3]]

function Search({ index }: State) {
  return <g>
    <rect x="9" y="8" width="342" height="164" rx="18" fill="#f2e6cb" stroke="#b59665" />
    {board.map((row, i) => row.map((kind, j) => {
      const x = 39 + 47 * j
      const y = 39 + 50 * i
      return <g key={x + '-' + y} opacity={index && kind !== 2 ? 0.22 : 1}>
        {index > 0 && kind === 2 && <circle cx={x} cy={y} r="22" fill="#fff9c5" stroke="#995c19" />}
        <Mark x={x} y={y} kind={kind} color={['#f0ba5b', '#d37654', '#71a288'][(2 * j + i) % 3]} />
      </g>
    }))}
  </g>
}

export function Memory({ index, order = [0, 1, 2, 3] }: State & { order?: number[] }) {
  return <g>
    {index === 2
      ? <text {...label} x="180" y="28">倒序</text>
      : <path d={index === 1 ? 'M310 23H50l10-9m-10 9 10 9' : 'M50 23h260l-10-9m10 9-10 9'}
        stroke="#7d633c" strokeDasharray={index === 1 ? '5 6' : undefined} strokeWidth="3" />}
    {[0, 1, 2, 3].map(i => <g key={i} transform={`translate(${57 + i * 82} 99)`}>
      <rect x="-34" y="-46" width="68" height="100" rx="9" fill="#b68a50"/>
      <rect x="-34" y="-51" width="68" height="100" rx="9" fill={index === 1 ? '#518873' : '#fff4d5'}/>
      {index === 1 ? <>
        <rect x="-26" y="-43" width="52" height="84" rx="5" stroke="#deebc5"/>
        <text {...label} y="10" fontSize="32" fill="#ffecbc">?</text>
      </> : <Mark x={0} y={0} kind={order[index === 2 ? 3 - i : i]} scale={1.32}/>}
    </g>)}
  </g>
}

function Groups({ index }: State) {
  const positions = index === 0 ? [35, 77, 159, 201, 283, 325] : [35, 93, 151, 209, 267, 325]
  return <g>
    {index === 2 && [9, 183].map(x =>
      <rect x={x} y="45" width="168" height="90" rx="18" fill="#ebdfbe" stroke="#aa895f" key={x} />)}
    {index === 3 && [35, 151, 267].map(x =>
      <path d={`M${x} 90h58`} stroke="#437d6e" strokeWidth="7" key={x}/>)}
    {positions.map((x, i) => <Mark key={i} kind={index === 1 && i >= 3 ? 1 : 3} x={x} y={90} scale={1.14}/>)}
  </g>
}

function Ring({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <circle cy="-34" r="7" fill="#df9148"/>
    <circle cy="25" r="11" fill="#b7783b"/>
    <path d="M-36 24Q-25 10-25-9a25 24 0 0 1 50 0q0 19 11 33Z" fill="#f5c35a"/>
    <path d="M-31 17h62M-15-9q1-9 8-12" stroke="#fff5bf" strokeWidth="4"/>
    <rect x="-38" y="21" width="76" height="8" rx="4" fill="#e69945"/>
    <path d="M-38-6q-5-12 4-23m-16 27q-7-18 6-36M38-6q5-12-4-23m16 27q7-18-6-36" stroke="#9c5e23" strokeWidth="3.5"/>
  </g>
}

function Bell({ index }: State) {
  return <g>
    <Ring x={65} y={78} scale={0.95}/>
    {index === 1 ? <g transform="translate(175 90)">
      <path d="M-40 0Q-28-15-14-10q14-24 29-4 21-4 25 14" fill="#ecba6d"/>
      <path d="M-41-1H41L28 24H-28Z" fill="#6da79a"/>
      <path d="M-24 7h35" stroke="#deefe3" strokeWidth="4"/>
      <path d="M-47-32h41m-9-9 9 9-9 9" stroke="#53715c" strokeWidth="3"/>
    </g> : <path d="M133 78h79l-12-10m12 10-12 10" strokeDasharray="6 5" stroke="#917246" strokeWidth="3"/>}
    <g transform="translate(285 78)">
      <path d="M7-38Q-25-42-33-7L-51 0Q-49 38-14 34L-3 48H38L34-6Q31-35 7-38Z" fill="#dfa152"/>
      <path d="M-45 7q18 15 38 4" strokeWidth="3"/>
      <path d="M-58-3q4-7 16-4l4 7-13 12Z" fill="#534034"/>
      <circle cx="-18" cy="-13" r="5" fill="#463a30"/>
      <path d="M7-31Q19-42 32-20L51 12Q36 40 10 14Z" fill="#a26440"/>
      {index > 0 && <path d="M-34 20q18 21 0 23-16-2 0-23Z" fill="#7cbfd3" stroke="#3f7080"/>}
    </g>
    <text {...label} x="180" y="157">{['铃响', '铃响后送来食物', '只响铃，不送食物'][index]}</text>
  </g>
}

function Reference({ index }: State) {
  const ref = 42 + index * 138
  return <g>
    <path d="M42 93h276" stroke="#bdab84" strokeWidth="9"/>
    {index !== 1 && <path d={`M${ref} 93H180`} stroke={index === 0 ? '#578977' : '#c66a45'} strokeWidth="10"/>}
    {[42, 180, 318].map((x, i) => <g key={x}>
      <circle cx={x} cy="93" r={i === index ? 10 : 6} fill="#ffe8ad"/>
      <text {...label} x={x} y="123">{i * 5}</text>
    </g>)}
    <text {...label} x={ref} y="155">预期</text>
    <path d={`M${ref} 133l-5 6h10Z`} fill="#85603a"/>
    <text {...label} x="180" y="26">实际 5 点</text>
    <path d="m180 77-17-24h34Z" fill="#ffcc6d"/>
    <circle cx="180" cy="53" r="17" fill="#f6c05f"/>
    <Mark x={180} y={53} kind={2} scale={0.68} color="#fff1bb"/>
    {index !== 1 && <text {...label} x={index === 0 ? 104 : 256} y="73" fontSize="21"
      fill={index === 0 ? '#356956' : '#a24620'}>{index === 0 ? '+5' : '−5'}</text>}
  </g>
}

function Member({ x, y, coat, accent, scale = 1 }: {
  x: number; y: number; coat: string; accent: string; scale?: number
}) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M-29 39Q-24 0 0 4T29 39Q0 53-29 39Z" fill={coat}/>
    <path d="M-13 15 0 26 13 15" fill="#ffedcb"/>
    <path d="M-26-11q-15-3-3 12l4 1M26-11q15-3 3 12l-4 1" fill={accent}/>
    <circle cy="-9" r="26" fill={accent}/>
    <path d="M-27-11Q-34-32-16-35 15-53 26-28L25-8l-9-15Q8-15-19-17Z" fill="#5f4335"/>
    <path d="M-10-6v3m20-3v3M-6 6q6 6 12 0" strokeWidth="3"/>
  </g>
}

function Crew({ index }: State) {
  return <g>
    {index === 0 ? <g>
      <path d="M63 13Q174 42 297 13l-5 43Q177 84 68 56Z" fill="#417560"/>
      <text {...label} x="180" y="53" fill="#fff6da" fontSize="20">护林队</text>
      <path d="m90 50 10-19 10 19Zm160 0 10-19 10 19Z" fill="#ffcd75" stroke="none"/>
    </g> : <g>
      <path d="M180 118V95L66 35M180 95 294 35" stroke="#d9c3a3" strokeWidth="20"/>
      <path d="M180 100 61 37l20-2M61 37l9 17" stroke="#34705d" strokeWidth="6"/>
      <path d="M206 81 294 35" stroke="#b08e61" strokeDasharray="6 6"/>
      {index === 1 ? <g transform="translate(107 13) rotate(-4)">
        <path d="M0 0l22 4L44 0v32l-22 4L0 31Z" fill="#ffefca"/>
        <path d="M22 4v32M4 19Q11 6 22 17t17-3" stroke="#8c6544" strokeDasharray="4 3"/>
      </g> : <g>
        <path d="M152 8h53q7 0 7 8v19q0 8-8 8h-17l-7 9-7-9h-20q-7 0-7-8V16Z" fill="#fcf0cc"/>
        <text {...label} x="179" y="34" fontSize="22">?</text>
      </g>}
    </g>}
    {['#45846f', '#e2a04a', '#ab5f41'].map((coat, i) => <g key={coat}>
      <Member x={86 + 94 * i} y={index ? 122 : 120} coat={coat} accent={['#e2a47a','#f3c999','#bc805b'][i]}/>
      <Mark x={97 + 94 * i} y={151} kind={0} scale={0.44} color="#dff2b2"/>
    </g>)}
  </g>
}

function Base({ index }: State) {
  if (index === 0) return <g>
    <path d="M22 121Q-3 40 68 31T221 18Q348 11 339 121Z" fill="#d6e6dc" stroke="none"/>
    <circle cx="264" cy="45" r="24" fill="#f7c869" stroke="none"/>
    <path d="M11 126Q90 115 160 124t184-2l-27 29q-135 34-277 0Z" fill="#7fbaaf" stroke="none"/>
    <path d="M35 135q34-58 132-46t153 45Q176 159 35 135Z" fill="#b7c882"/>
    <path d="M102 121V68h113v53Z" fill="#f4d4a0"/>
    <path d="m91 67 16-32h103l15 32Z" fill="#446d72"/>
    <path d="M112 50h94M130 39l-7 22m27-22-2 22m23-22 3 22m17-22 8 22" stroke="#accecd"/>
    <path d="M113 80h39v25h-39Zm19 0v25" fill="#94bdc4"/>
    <path d="M171 121V80h27v41" fill="#ba7850"/>
    <path d="M95 116V50m-7 27 7-29 9 31m141 34V75m0 16-14-17 14 16 17-10" strokeWidth="3"/>
    <path d="M226 56l37 18q-41 20-37-18Z" fill="#faf0d1"/>
    <path d="M244 66l7-14m-3 1 6 2M81 152h37m106-3h45m-116 9h32" stroke="#f9eed5" strokeWidth="3"/>
    <path d="M83 41l-7-13m22 10V22m12 17 9-13" stroke="#b17542" strokeWidth="3"/>
  </g>
  return <g>
    <rect x="30" y="18" width="300" height="130" rx="8" fill="#efe0bf" stroke="#a88d65"/>
    <path d="M49 38h84v62H49Zm42 0v62M49 69h84" fill="#a7cfc9"/>
    <path d="m66 45-10 15m23 11L63 96m50-31-10 15m20 3-6 9" stroke="#ecf6df" strokeWidth="3"/>
    <Member x={111} y={88} coat={index === 1 ? '#54907a' : '#c7724e'} accent={index === 1 ? '#f3c999' : '#c58c6e'} scale={1.23}/>
    <path d="M21 129h318v24H21Z" fill="#c89560"/>
    <path d="M23 136h312m-260 10h31m134-3h48" stroke="#906542" strokeWidth="1.5"/>
    {index === 1 ? <g>
      <path d="m164 74 11-26h44l13 11h68l-16 67H169Z" fill="#df9c45"/>
      <path d="m170 93 24-63 80 3-22 66Z" fill="#fff5d5"/>
      <path d="M201 42h47m-51 11h33m-37 9h53" stroke="#b0996e"/>
      <path d="M152 72h94l13 10h16l9 44H169Z" fill="#f6c770"/>
      <text {...label} x="214" y="106">旧档案</text>
      <path d="M80 127l43-18 12 7-48 17-14-1Z" fill="#d88947"/>
    </g> : <g>
      <rect x="187" y="39" width="104" height="88" rx="7" fill="#64897b"/>
      <rect x="201" y="53" width="75" height="40" rx="5" fill="#fff0ca"/>
      <path d="M214 80q23-34 49 0M238 82l16-16" strokeWidth="3"/>
      <circle cx="238" cy="82" r="4" fill="#dd7150"/>
      {[212,238,264].map(x => <circle key={x} cx={x} cy="109" r="7" fill="#f7c55c"/>)}
      <path d="M189 104q-24-2-16 33t-43-5h-16m0-6v12h-14v-12Zm-14 3h-7m7 6h-7" strokeWidth="3" fill="#d8a563"/>
      <path d="m218 28-4-8m20 6V13m17 15 5-8" stroke="#be8041" strokeWidth="3"/>
    </g>}
  </g>
}

function Sound({ index }: State) {
  const x = index === 0 ? 71 : 289
  return <g>
    <path d="M22 155H338M27 163h306" stroke="#a8845d" strokeWidth="3"/>
    <Ring x={180} y={48} scale={0.82}/>
    <g transform={index ? 'translate(360 0) scale(-1 1)' : undefined}>
      <path d="M141 66q-36 8-47 33m-2-13 2 13 13-4" strokeDasharray="5 5" stroke="#44836f" strokeWidth="3"/>
    </g>
    <Member x={x} y={113} coat="#45846f" accent="#f0bc8d" scale={0.91}/>
    <path transform={`translate(${x} 101)`} d="M-30 9v-12a30 28 0 0 1 60 0V9" strokeWidth="5"/>
    {[-28, 28].map(dx => <rect key={dx} x={x + dx - 5} y="97" width="11" height="24" rx="4" fill="#eba94e"/>)}
    {index === 2 && <>
      <rect x="18" y="82" width="110" height="60" rx="11" fill="#518979"/>
      <path d="M29 93h27v23H29Zm37 0h21v23H66Zm31 0h21v23H97Z" fill="#ffe7b5"/>
      <path d="M19 126h108" stroke="#f1bd64" strokeWidth="5"/>
      <circle cx="45" cy="146" r="8" fill="#89603f"/><circle cx="102" cy="146" r="8" fill="#89603f"/>
    </>}
    {Array.from({length: index === 2 ? 5 : 2}, (_, i) =>
      <path key={i} d={`M${(index === 2 ? 145 : 171) + i * 17} 117v20`} stroke="#c37b33" strokeWidth="8"/>)}
  </g>
}

function Beacon({ index }: State) {
  return <g>
    <path d="M10 148V69Q9 24 77 24q280-39 273 50v74Z" fill="#dfebdf" stroke="none"/>
    <circle cx="74" cy="54" r="27" fill="#f3ca78" stroke="none"/>
    <path d="M13 133 65 66 100 98 167 33 207 74 268 46 349 123V147H13Z" fill="#90b199" stroke="none"/>
    <path d="M9 119Q116 89 227 121T353 113l-17 35Q229 186 24 155Z" fill="#b4c582" stroke="none"/>
    {index === 2 && <path d="M127 162q152-27 80-34l30-11" stroke="#ffe5ad" strokeWidth="15"/>}
    <g transform="translate(236 118)">
      <path d="M-23 0h46L14-68H-14Z" fill={index ? '#fff1c8' : '#9fbe9a'}/>
      <path d="M-16-41 15-56 18-36-20-18Z" fill={index ? '#c05c45' : '#88a98e'}/>
      <path d="M-14-70v-21h28v21Z" fill={index ? '#ffd65f' : '#b1c796'}/>
      <path d="M-21-91 0-106 21-91Zm2 21h38v7h-38Z" fill={index ? '#c05c45' : '#65927f'}/>
      <path d="M-6 0v-10a6 6 0 0 1 12 0V0Z" fill="#4a6853"/>
    </g>
    {[65, 102, index === 2 ? 310 : 217, index === 2 ? 279 : 259].map((x, i) =>
      <g key={i} transform={`translate(${x} ${i%2 ? 144:136}) scale(${i%2 ? 0.72:1})`}>
        <path d="M-4 0v-30h8V0Z" fill="#9c704a"/>
        <path d="M0-94-20-51h10l-16 32h52L10-51h10Z" fill="#4e8e6f"/>
      </g>)}
  </g>
}

function MapLayout({ index }: State) {
  const paths = ['M58 130 126 46H237L305 130', 'M58 130 126 46H237M126 46 305 130',
    'M58 130 126 46H237L305 130Z', 'M58 130 126 46H237L305 130ZM126 46 305 130M237 46 58 130']
  return <g>
    <path d="M16 72q10-61 119-65t169 16q54 9 44 104-7 46-95 41l-176-1Q0 170 16 72Z" fill="#dce7c6" stroke="none"/>
    <path d="M189 6q-71 53 3 95t-20 66" stroke="#9bcbbe" strokeWidth="17"/>
    <path d={paths[index]} stroke="#b69663" strokeWidth="15"/>
    <path d={paths[index]} stroke="#fff2ca" strokeWidth="10"/>
    {[[58,130],[126,46],[237,46],[305,130]].map(([x,y],i) => <g transform={`translate(${x} ${y})`} key={x}>
      <ellipse cy="7" rx="30" ry="11" fill="#a2b475" stroke="none"/>
      <path d="M-25 8 0-28 25 8Z" fill={['#519b83','#f1be62','#e99a58','#be6844'][i]}/>
      <path d="M-10 8 0-10 10 8Z" fill="#624a36"/>
      <path d="M0-26v-10" strokeWidth="3"/>
    </g>)}
  </g>
}

function Hud({ index }: State) {
  return <g>
    <rect x="8" y="9" width="344" height="162" rx="15" fill="#ead7ad"/>
    <rect x="17" y="18" width="326" height="144" rx="9" fill="#d1e3ce"/>
    <path d="M18 111 68 66 107 101 186 41 259 108 294 61 342 110V130H18Z" fill="#89b59b" stroke="none"/>
    <path d="M18 128H342v26q0 7-8 7H26q-8 0-8-7Z" fill="#bd935d"/>
    <path d="M22 130h316" strokeWidth="7" stroke="#72955f"/>
    <Member x={79} y={94} coat="#528c7b" accent="#f3c498" scale={0.75}/>
    <path d="M244 85l18-11h42l-18 11Z" fill="#f6c676"/>
    <path d="M244 85h42v39h-42Z" fill="#dc9958"/>
    <path d="M286 85l18-11v39l-18 11Z" fill="#af693e"/>
    <path d="M264 101V85l18-11" stroke="#ffedb8" strokeWidth="8"/>
    {index === 1 && <>
      <rect x="27" y="27" width="91" height="32" rx="7" fill="#fff4d5"/>
      <circle cx="44" cy="43" r="10" fill="#f9c874"/>
      <path d="M44 36v7l5 2"/>
      <text {...label} x="86" y="49">5 秒</text>
      <rect x="211" y="27" width="120" height="32" rx="7" fill="#fff4d5"/>
      <text {...label} x="271" y="49">取件 0 / 1</text>
    </>}
    {index === 2 && <>
      <rect x="100" y="28" width="195" height="119" rx="9" fill="#fff1cf"/>
      <text {...label} x="198" y="55">历史记录</text>
      {[8, 10, 7].map((value, i) => <g key={i}>
        <path d={`M117 ${65 + 25*i}h161`} stroke="#c0a269" strokeWidth="1.5"/>
        <text {...label} x="198" y={84 + 25 * i} fontSize="15">第 {i+1} 次　{value} 秒</text>
      </g>)}
    </>}
  </g>
}

function Save({ index }: State) {
  return <g>
    <rect x="34" y="30" width="292" height="118" rx="18" fill="#c1945e" />
    <rect x="34" y="24" width="292" height="118" rx="18" fill="#fff0cd" />
    <path d="M124 45v77" stroke="#dec295"/>
    <g transform={`translate(81 ${index ? 83 : 88})`}>
      <circle cy={index ? 5 : 2} r="31" fill="#bf8c57"/>
      <circle r="31" fill={index === 2 ? '#d3e5c9' : '#f8e0aa'}/>
      {index === 1 ? <path d="M-15 0a15 15 0 1 1 15 15" strokeWidth="6" stroke="#507f6f" strokeDasharray="7 6"/> :
        <path d="M0 15C-28-2-16-22 0-10 15-22 28-2 0 15Z" fill={index === 2 ? '#ca654d' : '#fff4d9'}/>}
      {index === 0 && <path d="m0 5 35 23-14 1 7 15-8 4-7-16-10 9Z" fill="#fff9ed"/>}
    </g>
    <text {...label} fontSize="19" x="224" y="72" fill={index === 3 ? '#a34a29' : '#305b4b'}>
      {['已按下','正在保存…','已收藏','未能保存'][index]}
    </text>
    <text {...label} x="224" y="105" fontWeight="500">{['等待处理','请稍候','可以撤销','请重试'][index]}</text>
  </g>
}

function Wave({ index }: State) {
  const ranges = [[[60, 110]], [[60, 110], [184,234]], [[60,234]]][index]
  return <g>
    <rect x="12" y="20" width="336" height="130" rx="14" fill="#e6eddc" stroke="#95ae94"/>
    {[47, 83, 119].map(y => <path key={y} d={`M26 ${y}h310`} stroke="#afbfaa" strokeWidth="1.3"/>)}
    {Array.from({length: 11}, (_,i) => <path key={i} d={`M${30+30*i} 32v102`} stroke="#b2c4aa" strokeWidth="1.2"/>)}
    <path d={Array.from({length: 303}, (_,i) => {
      const x = 29+i
      const phase = ranges.find(([a,b]) => x >= a && x <= b)
      const dy = phase ? 41*Math.sin(Math.PI*8*(x-phase[0])/50) : 0
      return `${i ? 'L':'M'}${x} ${(83 + dy).toFixed(1)}`
    }).join('')} stroke="#397662" strokeWidth="3.5"/>
    <path d="M35 166h221l-8-6m8 6-8 6" stroke="#916e40"/>
    <text {...label} x="293" y="171">时间</text>
  </g>
}

function Token({ index }: State) {
  return <g>
    <path d="M28 31h142l22 110-179 5Z" fill="#ac824f"/>
    <path d="M28 24h142l21 110-178 4Z" fill="#f4deb0"/>
    <path d="M41 35h118l7 38H35Z" fill="#e7aa6b"/>
    <path d="M34 81h132l8 40H28Z" fill="#8eb39b"/>
    <text {...label} x="121" y="60">陶器</text>
    <text {...label} x="121" y="107">图书</text>
    <g transform={`translate(${index === 2 ? 207 : 61} ${[56,102,151][index]})`}>
      <ellipse cy="7" rx="24" ry="11" stroke="none" fill="#744c363f"/>
      <path d="M-18-24h29V8h-29Z" fill="#ffcc65"/>
      <path d="M11-24l8-7V1l-8 7Z" fill="#ce8349"/>
      <path d="M-18-24l8-7h29l-8 7Z" fill="#fff0aa"/>
      <Mark x={-3} y={-8} kind={1} scale={0.55}/>
    </g>
    <rect x="219" y="16" width="127" height="112" rx="10" fill="#936d48"/>
    <rect x="226" y="23" width="113" height="91" rx="6" fill="#fff2cb"/>
    <path d="M271 129v10h-15v5h50v-5h-13v-10" fill="#867665"/>
    {index === 0 ? <>
      <path d="M265 37h34q-13 12 1 19 23 16-4 42h-28q-26-24-5-42 15-8 2-19Z" fill="#ce8057"/>
      <path d="M255 68h54v15h-54Z" fill="#ffe1ae"/>
      <path d="m258 75 8-6 8 6-8 6Zm17 0 8-6 8 6-8 6Zm17 0 8-6 8 6-8 6Z" fill="#487c6e" strokeWidth="1.3"/>
    </> : index === 1 ? <>
      <path d="M259 36h47v66h-47q-7 0-7-7V43q0-7 7-7Z" fill="#457464"/>
      <path d="M306 90h-47q-7 0-7 6t7 6h47Z" fill="#ffebbc"/>
      <path d="M276 77q-16-25 17-30 3 27-17 30Zm-5 6 15-25" fill="#ced48a"/>
    </> : <>
      <rect x="240" y="37" width="85" height="26" rx="4" fill="#e7aa6b"/>
      <rect x="240" y="74" width="85" height="26" rx="4" fill="#8eb39b"/>
      <text {...label} x="282" y="56">陶器</text>
      <text {...label} x="282" y="93">图书</text>
    </>}
  </g>
}

function Pad({ index }: State) {
  const degrees = [3, 15, -20][index]
  return <g>
    <path d="M24 90h312" stroke="#aa986d" strokeDasharray="6 6" />
    <g transform={`translate(180 82) rotate(${degrees}) scale(0.84)`}>
      <path d="M-51-36q-31-6-40 21l-12 43q-2 36 22 32 13-2 30-34H51q17 32 30 34 24 4 22-32L91-15q-9-27-40-21Z" fill="#d6bb89"/>
      <path d="M-51-41q-31-6-40 21l-12 43q-2 36 22 32 13-2 30-34H51q17 32 30 34 24 4 22-32L91-20q-9-27-40-21Z" fill="#ffefc9"/>
      <path d="M-67-26h13v11h12v13h-12v11h-13V-2h-11v-13h11Z" fill="#52796b"/>
      {[[47,-10],[75,-10],[61,-24],[61,4]].map(([x,y],i) =>
        <circle key={i} cx={x} cy={y} r="6" fill={fill[i]}/>)}
      <path d="M-20-7H20" stroke="#be9764" strokeWidth="9" />
      <path d="M-8-7H8" stroke="#79523a" strokeWidth="6" />
    </g>
    <text {...label} x="180" y="24" fontSize="20">{degrees > 0 ? '+' : '−'}{Math.abs(degrees)}°</text>
    <path d="M67 161H293" stroke="#b8ab8c" strokeWidth="6"/>
    <path d="M180 152v18"/>
    <circle cx={[180,225,112][index]} cy="161" r="8" fill="#3a816c"/>
    <text {...label} x="45" y="166">左</text>
    <text {...label} x="315" y="166">右</text>
  </g>
}

function Cues({ index }: State) {
  return <g>
    <path d="M21 149V43Q19 4 67 12H297q43 0 43 31v106Z" fill="#e1ead2" stroke="none"/>
    <path d="M21 67h318m-159 0v79" stroke="#b7bf8a" strokeWidth="32"/>
    <path d="M21 67h318m-159 0v79" stroke="#f3d89e" strokeWidth="24"/>
    <path d="M180 61V21h8v40Z" fill="#b67c42"/>
    <path d="M196 39h-30v9l-23-17 23-17v8h30Z" fill="#ed9c54"/>
    <g transform={index ? 'translate(360 0) scale(-1 1)' : undefined}>
      <path d="M38 24h9l14-11v32L47 34h-9Z" fill="#4b866e"/>
      <path d="M68 19q9 10 0 20M76 12q16 17 0 34" stroke="#4b866e" strokeWidth="4"/>
      {[0, 1, 2].map(i => <g key={i} transform={`translate(${55 + i*24} ${61 + 13*(i%2)}) rotate(-90)`}>
        <ellipse cy="-5" rx="4" ry="7" fill="#745039"/>
        <circle cy="6" r="3" fill="#745039"/>
      </g>)}
    </g>
    <Member x={180} y={121} coat="#628e77" accent="#efbd8a" scale={1.1}/>
    <text {...label} x={index ? 288 : 72} y="119">脚步声</text>
  </g>
}

export const shapeNames = ['三角', '菱形', '星', '圆']
export const artDescriptions: Record<string, string> = {
  'mind-search:0': board.map((row, i) =>
    `第${i + 1}排，${row.map(kind => shapeNames[kind]).join('、')}。`).join(''),
  'mind-search:1': '三颗星已圈出，分别在第一排第三格，第二排第六格，第三排第二格。',
  'mind-memory:0': `从左到右是${shapeNames.join('、')}。`,
  'mind-memory:1': '四张牌已盖住，请从右往左回想。',
  'mind-memory:2': `从左到右是${[...shapeNames].reverse().join('、')}。`,
  'mind-slots:0': '左边绿色，右边橙色，没有文字标识。',
  'mind-slots:1': '左边绿色格内有勾，右边橙色格内有叉。',
  'mind-slots:2': '左格可以放置，右格不能放置。',
  'mind-groups:0': '六个圆每两个靠在一起，形成三组。',
  'mind-groups:1': '六个等距标记，前三个是黄色圆，后三个是绿色菱形。',
  'mind-groups:2': '六个相同的圆，每三个圈在一个框里。',
  'mind-groups:3': '六个圆间距相同，每两个之间有一条连线。',
  'mind-map:0': '四个营地依次相连，首尾不通。',
  'mind-map:1': '第一个营地通往第二个，在那里可以选择前往第三个或第四个营地。',
  'mind-map:2': '沿四个营地的环路能回到起点。',
  'mind-map:3': '任意两个营地之间都有直达路径。',
  'mind-hud:0': '旅人在左侧，包裹在右侧，屏幕没有状态信息。',
  'mind-hud:1': '画面顶部显示剩余五秒，已取零件，目标一件。',
  'mind-hud:2': '历史记录挡住了包裹。',
}

export default {
  'mind-slots': Slots,
  'mind-search': Search,
  'mind-memory': Memory,
  'mind-groups': Groups,
  'mind-bell': Bell,
  'mind-reference': Reference,
  'mind-crew': Crew,
  'mind-base': Base,
  'mind-sound': Sound,
  'mind-beacon': Beacon,
  'mind-map': MapLayout,
  'mind-hud': Hud,
  'mind-save': Save,
  'mind-wave': Wave,
  'mind-token': Token,
  'mind-pad': Pad,
  'mind-cues': Cues,
}
