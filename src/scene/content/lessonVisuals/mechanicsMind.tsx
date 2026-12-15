import { Bot } from './mechanicsScenes'

type Choice = { index: number }

function Pine({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <path d="M-3 0V-20H3V0Z" fill="#a77445"/>
    <path d="M0-55-15-32h7l-13 21h42L8-32h7Z" fill="#699a72"/>
    <path d="M0-47v28l-12 2 9-15-4-2Z" fill="#a7bb72" stroke="none"/>
  </g>
}

function Sun({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`} stroke="#c08037">
    {[0, 45, 90, 135].map(angle => <path key={angle} transform={`rotate(${angle})`} d="M0-26v7M0 19v7"/>)}
    <circle r="13" fill="#ffda7a"/>
  </g>
}

export function Expedition({ index }: Choice) {
  return <g>
    <Sun x={47} y={38}/>
    <path d="m25 113 60-62 58 41 64-67 70 75 29-36 41 60Z" fill="#c8d9c4" stroke="none"/>
    <path d="m71 125 47-71 19 15 37-39 81 88Z" fill="#9bb7a4"/>
    <path d="m141 66 33-36 31 34-23-7-7 11-11-10Z" fill="#fff3d8" strokeWidth="1.5"/>
    <path d="M13 133Q50 96 105 110Q157 78 236 100Q311 96 347 134L305 152Q181 174 53 150Z" fill="#c1cf8d"/>
    <path d="M43 144q51-41 110-21t158 14" stroke="#78b1bb" strokeWidth="13"/>
    <path d="M47 144q51-41 110-21t158 14" stroke="#bddede" strokeWidth="1.6" strokeDasharray="18 8"/>
    <Pine x={54} y={123} size={0.85}/><Pine x={278} y={111}/><Pine x={313} y={126} size={0.78}/>
    {index === 0 && <>
      <path d="M137 138Q99 96 169 55M139 139Q209 155 239 111" stroke="#fff8de" strokeWidth="8"/>
      <path d="M137 138Q99 96 169 55M139 139Q209 155 239 111" stroke="#895031" strokeWidth="3" strokeDasharray="3 6"/>
      <path d="m158 56 12-2-1 11m59 51 12-6 1 12" stroke="#8b4d2b" strokeWidth="3"/>
      <Bot x={139} y={149} size={0.85}/>
    </>}
    {index === 1 && <>
      <path d="M84 133Q176 99 125 84Q118 75 176 46" stroke="#fdf7d6" strokeWidth="6"/>
      {[[85, 132], [134, 106], [127, 83]].map(([x,y]) => <circle key={y} cx={x} cy={y} r="6" fill="#f7c667"/>)}
      <path d="M174 32V4l25 7-25 10" fill="#cc6741"/>
      <Bot x={216} y={76} size={0.9}/>
    </>}
    {index === 2 && <>
      <path d="M98 145l66-89 52 13 49 73-99 10Z" fill="#d88843"/>
      <path d="M98 145l66-89 56 91Z" fill="#f2c364"/>
      <path d="M136 146l26-57 21 58Z" fill="#7e5638"/>
      <path d="m214 89 20 36m-70-69-6-9m6 9 7-10" strokeWidth="3"/>
      <Bot x={87} y={144} size={0.87}/>
      <Bot x={245} y={149} coat="#cf704d" size={0.87}/>
    </>}
  </g>
}

const commands = ['W 移动', 'E 开门', 'Q 切换', 'F 查看', 'C 蹲下', 'R 返回']

export function Door({ index }: Choice) {
  return <g>
    <ellipse cx="181" cy="154" rx="100" ry="10" fill="#d6c39c" opacity=".5" stroke="none"/>
    <path d="M119 149V76a61 61 0 0 1 122 0v73Z" fill="#c6ab85"/>
    <path d="M120 101h14m-15 23h14m92 3h15m-15-25h16M128 43l12 8m14-30 6 13m43-14-6 14m32 8-10 9"/>
    <path d="M132 149V77a48 48 0 0 1 96 0v72Z" fill={index === 2 ? '#b1d5ce' : '#6a9c77'}/>
    {index === 2 ? <>
      <circle cx="186" cy="68" r="15" fill="#ffe898" stroke="none"/>
      <path d="M132 104l36-40 18 24 14-12 27 27v45h-95Z" fill="#9bb570" stroke="none"/>
      <path d="M135 148q27-39 61-51-17 21 6 51Z" fill="#f6d38b" stroke="none"/>
      <path d="M228 77q-1-43 40-50l5 136-45-14Z" fill="#5f9170"/>
      <circle cx="260" cy="101" r="5" fill="#eec468"/>
      <Bot x={144} y={151}/>
    </> : <>
      {[150, 169, 189, 209].map(x => <path key={x} d={`M${x} 148V${x === 150 || x === 209 ? 41 : 32}`} stroke="#396a52" strokeWidth="1.7"/>)}
      <path d="M133 64h93v8h-93Zm0 64h94v9h-94Z" fill="#c68c51"/>
      <circle cx="209" cy="100" r="8" fill="#ffca62"/>
    </>}
    {commands.map((cmd, i) => {
      if (index === 2 || (index === 1 && i !== 1)) return null
      const x = i < 3 ? 13 : 260
      const y = 20 + (i % 3) * 53
      return <g key={cmd} transform={`translate(${x} ${y})`}>
        {index === 1 && <path d="M82 12h18l-9-8m9 8-9 8" stroke="#955a2d" strokeWidth="3"/>}
        <rect width="82" height="35" rx="7" fill="#b39573"/>
        <rect width="82" height="30" rx="7" fill={index ? '#ffda77' : '#fff8e1'}/>
        <text x="41" y="20" textAnchor="middle" fontWeight="bold" fill="#293c35" stroke="none" fontSize="14">{cmd}</text>
      </g>
    })}
    {index === 1 && <Bot x={275} y={149} size={1.25}/>}
    {index === 2 && <path d="M280 40v15m-7-8h14m10 17v9m-5-5h10" stroke="#b67a2d" strokeWidth="3"/>}
  </g>
}

function Balloon({ x, y, size }: {x: number; y: number; size: number}) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <path d="m-14-29 5 17m23-17-5 17"/>
    <path d="M-15-29C-27-46-42-57-42-81a42 42 0 0 1 84 0c0 24-16 38-27 52Z" fill="#d8714b"/>
    <path d="M-6-29Q-31-105 0-123Q31-105 6-29Z" fill="#ffdf94"/>
    <path d="M-42-81Q-26-55-16-80Q0-54 16-80Q29-55 42-81" stroke="#84472e"/>
    <path d="m-16-30 32 0m-30 17h28l-5 15H-9Z" fill="#c0864a"/>
    <path d="M-30-92q3-11 14-17" stroke="#ffb581" strokeWidth="5"/>
  </g>
}

export function Airship({ index }: Choice) {
  return <g>
    <path d="M6 145Q62 90 122 119Q185 66 244 115Q301 77 354 132V152H6Z" fill="#c9d9b5" stroke="none"/>
    <path d="M17 150q86-33 160-10t168-5" stroke="#719160" strokeWidth="5"/>
    <ellipse cx="160" cy="139" rx="35" ry="11" fill="#cb7053"/>
    <ellipse cx="160" cy="139" rx="21" ry="7" fill="#fff7d7" strokeWidth="1.5"/>
    <ellipse cx="160" cy="139" rx="9" ry="3" fill="#cd6644" stroke="none"/>
    <path d="M158 130V69l29 8-29 13" fill="#cd6644"/>
    <Balloon x={110} y={130} size={0.82}/>
    <path d="M20 103Q70 107 102 131" strokeDasharray="3 6" stroke="#966138"/>
    {index === 0 && <>
      <Sun x={278} y={48}/>
      <path d="M205 88h88q28-8 10-20-13-5-17 5M231 98h85q28 4 12 18m-119-18h9" stroke="#5d9287" strokeWidth="3"/>
    </>}
    {index > 0 && <>
      <Bot x={268} y={154} coat={index === 1 ? '#6cac93' : '#d78a61'} />
      <path d="M190 23q0-6 7-6h147q7 0 7 6v43q0 7-7 7h-77l-12 13-1-13h-57q-7 0-7-7Z" fill={index === 1 ? '#d3e7c3' : '#f9d4bf'}/>
      <g stroke="none" fill="#293c35" fontSize="15" textAnchor="middle">
        <text x="270" y="40">{index === 1 ? '比上次近了，' : '又要从头来，'}</text>
        <text x="270" y="61">{index === 1 ? '再试一次！' : '真让人沮丧。'}</text>
      </g>
      {index === 1
        ? <path d="M39 147v-25m-3 4 8 8m-8 0 8-8" strokeWidth="3" stroke="#965534"/>
        : <path d="M101 147Q76 172 20 147l6 11m-6-11 12-3" stroke="#994639" strokeWidth="3"/>}
    </>}
  </g>
}

function Wheel({ x, risky }: {x: number; risky: boolean}) {
  return <g transform={`translate(${x} 88)`}>
    <circle r="62" cy="4" fill="#b97a44"/>
    <circle r="62" fill="#f9d58c"/>
    <circle r="52" fill="#98cabb"/>
    <path d="M0-52a52 52 0 0 1 0 104Z" fill={risky ? '#ffebc9' : '#98cabb'}/>
    {[0, 45, 90, 135, 180, 225, 270, 315].map(a =>
      <circle key={a} transform={`rotate(${a})`} cx="0" cy="57" r="2.1" fill="#996534" stroke="none"/>)}
    <circle r="6" fill="#fff8dc"/>
    <path d="M-11-74h22L0-51Z" fill="#d7724d"/>
    <g stroke="none" fill="#293c35" fontSize="21" fontWeight="bold" textAnchor="middle">
      <text x="-26" y="7">{risky ? 10 : 5}</text>
      <text x="26" y="7">{risky ? 0 : 5}</text>
    </g>
  </g>
}

export function Scores({ index, value, round }: Choice & { value?: number; round?: number }) {
  return <g>
    {index === 0 || index === 1 ? <>
      <Wheel x={102} risky={index === 1}/>
      <g transform={`translate(102 88) rotate(${value === 0 ? 40 : -40})`}>
        <path key={round} className="lesson-pointer" d="M-4 0 0-45 4 0Z" fill="#be5435" />
        <circle r={5} fill="#fbe8a9"/>
      </g>
      <g fontSize="15" fill="#293c35" stroke="none">
        <text x="199" y="34">各占一半</text>
        {[0, 1].map((i) => {
          const value = index === 0 ? 5 : i === 0 ? 10 : 0
          const y = 51 + i * 48
          return <g key={i}>
            <rect x="201" y={y} width="111" height="26" rx="5" fill="#ece3d1"/>
            {value > 0 && <rect x="201" y={y} width={value * 11} height="26" rx="5" fill="#579680"/>}
            <text x="320" y={y + 19} fontWeight="bold">{value}</text>
          </g>
        })}
        <path d="M256 42v99" stroke="#97512d" strokeWidth="2" strokeDasharray="4 5"/>
        <text x="256" y="159" textAnchor="middle">平均 5 分</text>
      </g>
    </> : <>
      <Wheel x={82} risky={false}/><Wheel x={278} risky/>
      {index < 0 ? <text x="180" y="98" textAnchor="middle" stroke="none" fill="#293c35" fontSize="24">或</text>
        : <path d="M165 85h30m-30 10h30" stroke="#307461" strokeWidth="5"/>}
      <text x="180" y="173" textAnchor="middle" stroke="none" fill="#293c35" fontSize="15">{index < 0 ? '哪种更适合你？' : '期望值相等'}</text>
    </>}
  </g>
}

export function Outing({ index }: Choice) {
  if (index === 0) return <g>
    <rect x="31" y="18" width="298" height="138" rx="26" fill="#a8c5ad"/>
    <rect x="42" y="27" width="276" height="94" rx="17" fill="#dcecdf"/>
    <path d="M43 109q61-37 113-14t88 3q49-21 73 8v11H43Z" fill="#92b270" stroke="none"/>
    <path d="M35 125h290v24H35Z" fill="#dcab63"/>
    <path d="M52 137h252m-175-16V28m-6 93V28" stroke="#986e44"/>
    <path d="M207 64h81m-104-14h41m24 31h33" stroke="#6e9b90" strokeWidth="3"/>
    <rect x="74" y="46" width="25" height="21" rx="7" fill="#ffe4a9"/>
    <path d="M87 29v18M79 60h15" strokeWidth="4"/>
    <Bot x={168} y={164} size={1.32}/>
    <circle cx="259" cy="88" r="26" fill="#fff2d5"/>
    <path d="M252 78v20m14-20v20" stroke="#365d50" strokeWidth="7"/>
  </g>
  return <g>
    <Sun x={309} y={37}/>
    <path d="M8 152q84-54 169-23t175-10v41H8Z" fill="#8ac3bd" stroke="none"/>
    <path d="M14 147h99l16-39-8-7H12Zm240 0h95v-46H234l-7 7Z" fill="#b98957"/>
    <path d="M13 105h114m104 0h119" stroke="#7a9c5b" strokeWidth="10"/>
    <path d="M124 153q14-9 23-4t26-3m28 4 18-4" stroke="#f8f5d7" strokeWidth="2"/>
    <Bot x={79} y={103}/>
    {index === 1 ? <>
      <Bot x={288} y={103} coat="#e39a58"/>
      <path d="M100 123Q178 136 254 123" strokeWidth="5"/>
      {Array.from({length:7}, (_,i) => <rect key={i} x={115 + i*18} y={102 + 2*(3-Math.abs(3-i))} width="17" height="21" rx="2" fill="#e5b465"/>)}
      <path d="m97 69 17-10 14 8m130 0-14-8-16 9" stroke="#677e4e" strokeWidth="3"/>
    </> : <>
      <rect x="107" y="102" width="139" height="22" rx="3" strokeDasharray="5 6" fill="#fff8d5" fillOpacity=".5"/>
      <path d="M176 27v62l-11-10m11 10 11-10" stroke="#b17426" strokeWidth="4"/>
      <path d="M125 38h104v21H125Z" fill="#e5b465"/>
      <path d="M134 47h25m31 5h30" stroke="#a8713d"/>
      <Pine x={269} y={103} size={0.9}/>
    </>}
  </g>
}

export function Flow({ index }: Choice) {
  const heights = [127, 77, 25]
  return <g>
    <path d="M55 9h273v143H55Z" stroke="none" fill="#f6eece"/>
    <path d="M55 9h239L55 139Z" stroke="none" fill="#f6d5bb"/>
    <path d="M55 140 290 9h38v18L99 152H55Z" stroke="none" fill="#cce3c8"/>
    <path d="M55 152 328 9" stroke="#629076" strokeDasharray="4 6"/>
    <path d="M55 11v141h276l-7-6m7 6-7 6M49 18l6-7 6 7"/>
    <path d="M205 11v140" stroke="#7b6852" strokeDasharray="3 6"/>
    <g fill="#293c35" stroke="none" fontSize="14">
      <text x="15" y="25">挑战</text>
      <text x="313" y="173">技能</text>
      <text x="205" y="173" textAnchor="middle">同一玩家</text>
      <text x="97" y="40">偏难</text>
      <text x="272" y="127">偏易</text>
      <text x="99" y="117" transform="rotate(-27 99 117)">较匹配</text>
    </g>
    {heights.map((y,i) => <g key={y}>
      {index === i && <>
        <circle cx="205" cy={y} r="17" stroke="none" fill="#eda935" opacity=".44"/>
        <path d={`M60 ${y}h140`} stroke="#a65f32" strokeDasharray="3 5" strokeWidth="1.8"/>
      </>}
      <circle cx="205" cy={y} r={index === i ? 10 : 5} fill={index === i ? '#e79838' : '#fffbea'}/>
    </g>)}
  </g>
}
