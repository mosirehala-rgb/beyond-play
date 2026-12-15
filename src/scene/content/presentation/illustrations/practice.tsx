type Frame = { index: number }

const ink = '#493d30'
const jade = '#346c60'
const rust = '#b14c2d'
const lettering = { fontSize: 15, fontWeight: 650, textAnchor: 'middle', stroke: 'none', fill: ink } as const

function Lights({ index }: Frame) {
  return <g>
    <ellipse cx="180" cy="147" rx="135" ry="15" fill="#97632922" stroke="none"/>
    <path d="M55 152V37h250v115h-17V56H72v96Z" fill="#b28254"/>
    <path d="M36 31h288l-8 19H44Z" fill="#e1b06b"/>
    <path d="M52 31v-9h15v9m226 0v-9h15v9" fill="#be8651"/>
    <path d="M69 62h221v45H69Z" fill="#94744d"/>
    {[112, 248].map((x, i) => {
      const color = index === 1 ? '#888' : i ? '#4c9179' : '#d96748'
      return <g key={x}>
        <rect x={x-49} y="38" width="98" height="102" rx="14" fill="#f6eac8"/>
        <circle r="34" cx={x} cy="82" fill="#c9a068"/>
        <circle r="29" cx={x} cy="82" fill={color}/>
        <path d={`M${x-20} 79a20 20 0 0 1 15-17`} stroke="#fff8da" strokeWidth="4" opacity=".55"/>
        {index === 2 && <>
          <path transform={`translate(${x} 82)`} d={i ? 'm-14 1 10 11 19-24' : 'm-12-12 24 24m-24 0 24-24'}
            stroke="white" strokeWidth="6"/>
          <text {...lettering} x={x} y="132" fontSize="17">{i ? '通行' : '停止'}</text>
        </>}
      </g>
    })}
  </g>
}

function Diamonds({ index }: Frame) {
  return <g>
    {[0, 1, 2, 3].map(i => {
      const x = 12 + i * 84
      const wide = i % 2 === 0
      const on = i === index
      const color = on ? (i < 2 ? jade : rust) : '#82735d'
      return <g key={i}>
        <path d={wide ? `M${x} 83l84-57v114Z` : `M${x} 26l84 57-84 57Z`}
          stroke={color} fill={on ? (i < 2 ? '#bee1c8' : '#ffd78c') : '#f6edd4'} />
        {[-30, 0, 30].map(d => <path key={d} d={`M${x+12} ${83+(wide ? d/6 : d)}l60 ${wide ? d*5/6 : -d*5/6}`}
          stroke={color} strokeWidth={on ? 3 : 1.4} strokeDasharray={on ? undefined : '4 4'}/>)}
        <text {...lettering} fill={color} x={x+42} y="165" fontSize={on ? 17 : 14}>
          {['发现','定义','发展','交付'][i]}
        </text>
      </g>
    })}
    {[12, 180, 348].map(x => <circle key={x} cx={x} cy="83" r="6" fill="#fff5d8"/>)}
    {[96, 264].map(x => <g key={x}>
      {[-30,0,30].map(d => <circle key={d} cx={x} cy={83+d} r="5" fill="#e8b358"/>)}
    </g>)}
    <text {...lettering} x="96" y="17">问题</text>
    <text {...lettering} x="264" y="17">方案</text>
  </g>
}

function ForestRoute({ index }: Frame) {
  const routes = [
    'M102 70Q114 138 158 138H225Q264 138 263 76',
    'M102 70Q128 37 149 37H222Q241 39 263 76',
  ]
  return <g>
    <path d="M14 21q50-18 122-7l86-4q81-6 124 19l-5 120q-57 23-122 12l-110 5q-56 6-94-12Z"
      fill="#dce4ba" stroke="#98a46a"/>
    <path d="M149 15Q169 66 148 87q-18 19 4 77l58-2q-21-49 0-71t-5-79Z" fill="#76b9b7" stroke="#488881"/>
    <path d="M163 63h22m-35 55h26m-11-31h16m-1-59h16" stroke="#fffbdb" strokeWidth="2.8"/>
    {[[40,48],[59,39],[58,141],[78,147],[309,137],[322,148],[282,46],[315,58],[262,37]].map(([x,y]) =>
      <g key={x} transform={`translate(${x} ${y})`} strokeWidth="1.7">
        <path d="M0 0v-12" strokeWidth="4"/>
        <path d="M0-33l-11 15h5l-10 12h32L6-18h5Z" fill="#6d9c71"/>
      </g>)}
    {routes.map((d,i) => <path key={d} d={d} stroke="#fdf0c6" strokeWidth={index===i+1?15:10}/>)}
    <path d="M134 125h94v27h-94Z" fill="#c68d4e"/>
    {Array.from({length:8},(_,i) => <path key={i} d={`M${143+i*11} 126v25`} stroke="#7d5934" strokeWidth="1.5"/>)}
    {[158,181,204].map((x,i) => <ellipse key={x} cx={x} cy={i === 1 ? 31 : 41} rx="9" ry="8" fill="#f4e5bd"/>)}
    {index > 0 && <path d={routes[index-1]} strokeDasharray="5 6" strokeWidth="4" stroke={rust}/>}
    <path d="M41 85 66 45h29l24 40Z" fill="#eeb35a"/>
    <path d="M65 46 91 85H41Z" fill="#ffd98c"/>
    <path d="M54 85 65 60l11 25Z" fill="#895538"/>
    <text {...lettering} x="78" y="106">营地</text>
    {[0,1,2].map((v,i) => <g key={v} transform={`translate(${261+v*11} ${i===1?62:77})`}>
      <path d="M0-9h24a9 9 0 0 1 0 18H0Z" fill="#bd7745"/>
      <circle r="9" fill="#f7c882"/><circle r="4" stroke="#a5622d" strokeWidth="1.6"/>
    </g>)}
    <text {...lettering} x="293" y="106">林场</text>
  </g>
}

function Block({ index }: Frame) {
  const gap = index === 2 ? 90 : 38
  return <g>
    <path d="M16 161 50 58H310l34 103Z" fill="#dad7cc" stroke="#888579"/>
    <path d="M26 130h308m-297-33h286M104 58l-23 104m179-104 20 104M180 58v103"
      stroke="#fff9e9" strokeWidth="1.5"/>
    <path d="M180 69v73m-10-62 10-11 10 11" stroke={jade} strokeWidth="4" strokeDasharray="6 6" />
    {[false,true].map(reverse => <g key={String(reverse)} transform={reverse ? 'translate(360 0) scale(-1 1)' : undefined}>
      <path d={`M33 43H${180-gap/2}v72H33Z`} fill="#acb1ac" />
      <path d={`M33 43 48 24H${180-gap/2+5}l-5 19Z`} fill="#f8f6e9"/>
      <path d={`M${180-gap/2} 43l5-19v70l-5 21Z`} fill="#7d8881"/>
    </g>)}
    {index > 0 && <g transform={index === 2 ? 'translate(0 -33)' : undefined}>
      <ellipse cx="180" cy="151" rx="32" ry="7" stroke="none" fill="#60483338"/>
      <rect x="151" y="71" width="58" height="82" rx="9" strokeDasharray="5 4"
        stroke={index === 1 ? rust : jade} fill={index === 1 ? '#edb39f88' : '#76bb9388'} />
      <path d="M163 148v-32q0-9 17-9t17 9v32h-12l-5-17-5 17Z" fill="#4f917a"/>
      <circle cx="180" cy="97" r="14" fill="#f4c280"/>
      <path d="M163 96a17 17 0 0 1 34 0h-34" fill="#f3ae49"/>
      <path d="M159 96h42m-21-16v9" strokeWidth="3"/>
    </g>}
    {index === 1 && <path d="M124 74l-10-10m10 25h-17m129-15 10-10m-10 25h17" stroke={rust} strokeWidth="4"/>}
    {index === 2 && <path d="m224 133 10 10 20-25" stroke={jade} strokeWidth="6"/>}
  </g>
}

function Robot({ index }: Frame) {
  const x = [77, 120, 195][index]
  return <g>
    <path d="M17 118 62 51h239l45 67v16H17Z" fill="#ddaf6d"/>
    <path d="M17 118 62 51h239l45 67Z" fill="#f2dfb4"/>
    <path d="M38 87h281M105 51l-17 67m88-67v67m77-67 17 67" stroke="#cfa36c" strokeWidth="1.6"/>
    <path d="M272 22h21l20 78h-34Z" fill="#927458"/>
    <path d="M247 35l25-13 20 78h-28Z" fill="#b9956d"/>
    <path d="M253 62h28m-23 17h27" stroke="#8d654a"/>
    {index === 0 && <path d="M42 105h163l-14-9m14 9-14 8" stroke={jade} strokeWidth="3.5" strokeDasharray="6 6"/>}
    {index === 1 && <path d="M131 70 241 33v72Z" fill="#eeb34277" stroke="#c88f2f" strokeDasharray="4 5"/>}
    {index !== 0 && <g transform={`translate(${index===1?222:313} ${index===1?85:68})`}>
      <ellipse cy="4" rx="19" ry="5" fill="#6d3d212b" stroke="none"/>
      <path d="M-9-20H9V2H2L0-9-2 2h-7Z" fill="#507b75"/>
      <rect x="-14" y="-38" width="28" height="23" rx="8" fill="#dd8551"/>
      <circle cy="-46" r="13" fill="#ffe0a4"/>
      <path d="M-14-46q0-16 14-16t14 16h-33Z" fill="#538e77"/>
      <path d="M-6-43v2" strokeWidth="3"/>
    </g>}
    <g transform={`translate(${x} 77)`}>
      <ellipse cy="22" rx="29" ry="7" stroke="none" fill="#7b532e33"/>
      <rect x="-20" y="0" rx="7" width="39" height="20" fill="#6f9477"/>
      <circle cx="-13" cy="16" r="8" fill="#e1a952"/><circle cx="13" cy="16" r="8" fill="#e1a952"/>
      <path d="M0-28v-10"/><circle cy="-40" r="4" fill="#e0a04d"/>
      <rect x="-23" y="-32" width="46" height="34" rx="9" fill="#ffe5a7"/>
      <rect x="-12" y="-25" width="31" height="18" rx="6" fill={jade}/>
      <path d="M-2-19v5m11-5v5" stroke="#ffefbf" strokeWidth="3.5"/>
      {index !== 0 && <text {...lettering} x="26" y="-43" fontSize="28" fill={rust}>{index===1?'!':'?'}</text>}
    </g>
    <text {...lettering} x="180" y="161">{['沿路线巡游','看见目标','目标被墙遮住'][index]}</text>
  </g>
}

function Crate({ index }: Frame) {
  const x = [45, 127, 243][index]
  return <g>
    <path d="M12 119h337v24H12Z" fill={index===2?'#afddd5':'#e0b26e'}/>
    {index === 1 && Array.from({length:16},(_,i)=>
      <path key={i} d={`M${15+i*18} 121l8-5 8 5`} stroke="#82532b" fill="#ab845e"/>)}
    {index === 2 && <path d="M16 125h273m-30 9h-24m-69-1h-31m-46 0H52" stroke="#fff8db" strokeWidth="3"/>}
    <path d="M305 119V21h34v98Z" fill="#b98f67"/>
    <path d="M305 45h34m-34 24h34m-34 24h34m-17 0v26m0-74v24" strokeWidth="1.6"/>
    {index > 0 && <g stroke="#9c7c5a">
      <path d="M45 57h62v62H45Z" strokeDasharray="5 6"/>
      <path d={`M48 42H${x}l-10-7m10 7-10 7`} strokeWidth="3" stroke={jade}/>
    </g>}
    <g transform={`translate(${x} 57)`}>
      <rect width="62" height="62" rx="3" fill="#e5a359"/>
      <path d="M7 8h48v46H7Z" fill="#bb7644"/>
      <path d="M7 8h9l39 37v9h-9L7 17ZM7 54v-9L46 8h9v9L16 54Z" fill="#f9c178"/>
      {[4,58].map(cx=><g key={cx}><circle cx={cx} cy="4" r="1"/><circle cx={cx} cy="58" r="1"/></g>)}
    </g>
    {index===0 && <path d="M130 86h99l-14-11m14 11-14 11" stroke={jade} strokeWidth="5"/>}
    {index===2 && <path d="M286 37l6 10m8-17 1 14m-22 1 7 7" stroke={rust} strokeWidth="3"/>}
    <text {...lettering} x="180" y="166">{['同样的起点与初速度','摩擦较大，提前停下','摩擦较小，碰到墙壁'][index]}</text>
  </g>
}

function Cloud({ index }: Frame) {
  return <g>
    <ellipse cx="183" cy="145" rx="164" ry="14" fill="#a06f3c21" stroke="none"/>
    <path d="M244 114q-38-3-33-33 2-19 25-23 8-39 42-38 29-2 40 30 28 2 29 33 0 29-29 31Z" fill="#c1dfd3"/>
    <g transform="translate(238 52)">
      {[0,1,2].map(i=><g key={i} transform={`translate(0 ${i*29})`}>
        <rect width="81" height="27" rx="5" fill={index===1?'#eeae50':'#f7e0b3'}/>
        <circle cx="13" cy="13" r="4" fill={jade}/><path d="M49 10h21m-21 7h21"/>
      </g>)}
    </g>
    {index===1 && <path d="M226 35l-10-8m118 8 10-8m-62-15V4" strokeWidth="4" stroke={rust}/>}
    <rect x="20" y="52" width="121" height="81" rx="5" fill="#53786c"/>
    <path d="M28 61h105v63H28Z" fill="#fff5d7"/>
    <path d="M20 133h121l13 11H8Z" fill="#bdd2b8"/>
    {index!==2 ? <>
      <rect x="37" y="75" width="86" height="34" fill="#fbc466" rx="7"/>
      <text {...lettering} x="80" y="98" fontSize="16">结束回合</text>
      {index===0 && <path d="m93 101 20 10-8 2 4 10-6 2-4-10-6 5Z" fill="#fffaf0"/>}
    </> : <>
      <path d="M36 105h88v8H36Zm0-12h88v8H36Zm0-12h88v8H36Z" fill="#7db496"/>
      <text {...lettering} x="80" y="77" fontSize="13">余粮更新</text>
    </>}
    <path d="M151 72h53l-10-9m10 9-10 9" stroke={index===0?rust:'#b59874'} strokeWidth={index===0?5:2}/>
    <path d="M217 118h-65l10-9m-10 9 10 9" stroke={index===2?jade:'#b59874'} strokeWidth={index===2?5:2}/>
    <text {...lettering} x="80" y="169">玩家设备</text><text {...lettering} x="278" y="169">服务器</text>
  </g>
}

function LastBag() {
  return <g>
    <ellipse cx="178" cy="146" rx="123" ry="15" fill="#aa744223" stroke="none"/>
    <path d="M95 125h170l-9 22H104Z" fill="#c08a5d"/>
    <path d="M90 116h180v13H90Z" fill="#f5c17f"/>
    <path d="M161 49 148 17l23 4 9-6 7 6 25-4-14 32q43 47 16 67h-69q-22-25 16-67Z" fill="#f2ba5d"/>
    <path d="M159 47h40m-42 6h44" stroke="#86542e" strokeWidth="4"/>
    <path d="M180 108V67m0 11-10-9m10 9 10-9m-10 23-14-12m14 12 14-12m-14 22-14-11m14 11 14-11" stroke="#915420" strokeWidth="3"/>
    <text {...lettering} x="180" y="171" fontSize="17">剩余 1 袋</text>
  </g>
}

export default {
  'practice-lights': Lights,
  'practice-diamonds': Diamonds,
  'practice-block': Block,
  'practice-map': ForestRoute,
  'practice-bot': Robot,
  'practice-box': Crate,
  'practice-cloud': Cloud,
  'practice-stock': LastBag,
}
