import type { LessonVisual } from './types'

type SceneState = { index: number }
const lettering = { fill: '#293c35', stroke: 'none', fontSize: 14, fontWeight: 650 }

function Pine({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M-3 0v-19h6V0Z" fill="#b67f48" />
    <path d="M0-58-13-33h6l-11 16h8l-9 10h38l-9-10h8L8-33h6Z" fill="#417e68" />
    <path d="m0-55-10 20h7l-11 16h8l-7 9h10Z" fill="#87b58e" stroke="none" />
    <path d="m-7-32 7 2 8-3m-18 16 9 2 11-2" strokeWidth="1.4" />
  </g>
}

function Sky() {
  return <g stroke="none">
    <path d="M9 113Q-2 53 50 32C90 16 110 37 150 23S256 1 308 26Q360 52 351 115Z" fill="#dceae0" />
    <circle cx="253" cy="43" r="27" fill="#f7cc79" />
    <path fill="#fbf9f0" d="M39 49q3-9 15-7 12-18 29-2 15-4 20 9ZM188 34q6-8 16-6 8-13 20-1 14-3 20 7Z" />
    <path d="m12 103 39-35 32 12 43-45 55 49 32-19 28 21 55-43 50 53 5 21H10Z" fill="#9cc1af" />
    <path d="m104 58 22-23 26 23-17-6-8 9-9-10Zm168 4 24-19 20 21-17-7-8 6-5-6Z" fill="#fffbeb" />
    <path d="M11 103Q72 68 144 96t144-12q29-12 61 17v27H11Z" fill="#69a18d" />
    <path d="M161 45q5-1 8 4 2-5 7-6m4 11q4-1 6 3 2-4 6-5" stroke="#466554" strokeWidth="1.7" />
  </g>
}

function Walker({ x, y, reverse = false }: { x: number; y: number; reverse?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${reverse ? -1 : 1} 1)`}>
    <ellipse cy="1" rx="17" ry="3.5" fill="#583b20" stroke="none" opacity=".18" />
    <path d="M-7-15-9-1h7l3-13M5-15 7-1h8l-4-14" fill="#765448" />
    <rect x="-16" y="-30" width="16" height="17" rx="4" fill="#ad7341" />
    <path d="M-6-31Q1-37 9-30l4 17-23 1Z" fill={reverse ? '#42877b' : '#cd6540'} />
    <path d="m1-24 7 5 8-5" stroke="#4e4030" strokeWidth="8" />
    <path d="m1-24 7 5 8-5" stroke={reverse ? '#65a694' : '#ef9759'} strokeWidth="4" />
    <circle cy="-40" r="11" fill="#f4bb7f" />
    <path d="M-12-39q-1-16 12-16 11 0 12 11l6 3-1 3Z" fill={reverse ? '#df8f3e' : '#448674'} />
    <path d="M-10-43H9" stroke="#eac471" strokeWidth="3" />
    <circle cx="6" cy="-35" r="1.4" fill="#493d30" stroke="none" />
  </g>
}

function Crossing({ index }: SceneState) {
  return <g>
    <Sky />
    <path d="M86 114q118-23 192 5l-17 38q-68 15-160 2Z" fill="#87c0b6" stroke="none" />
    <path d="M137 129h26m47-6h19m-61 18h37m-74 7h22m68 4h21" stroke="#fff4d3" strokeWidth="3" />
    <Pine x={37} y={108} scale={1.19} /><Pine x={268} y={105} scale={0.85} /><Pine x={315} y={108} scale={1.33} />
    <path fill="#cb965d" d="m16 107 106-4-3 37-15 19-70-5Zm231-3 95-1-9 40-28 15-65 2-8-15Z" />
    <path fill="#b4c780" d="M15 101h111l-3 15-109 1Zm228-1h103l-4 15H240Z" />
    <path d="m51 130 7 3 9-7m16 22 8-14 12-3m153 7 11-9 14 10m25-10 6 4 6-7" strokeWidth="1.6" stroke="#9a6f48" />
    <g transform={index ? undefined : 'rotate(-39 120 106)'}>
      <path d="M119 101h125v12H119Z" fill="#dfad68" />
      {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${126 + 11 * i} 102v10`} strokeWidth="1.5" />)}
      <path d="M129 100V81m105 19V81m-105 0q53 19 105 0" />
      <path d="m140 85 1 15m85-16v16" strokeWidth="1.6" />
    </g>
    <path d={index ? 'm104 98 13-22' : 'm104 98-9-22'} strokeWidth="4" />
    <circle cx={index ? 117 : 95} cy="76" r="5" fill="#df783a" />
    <path d="m94 104 3-9h15l3 9Z" fill="#857869" />
    {index === 1 && <path d="M71 59q36-36 82-7m-10-17 10 17-19 4" stroke="#84592c" strokeDasharray="6 5" strokeWidth="3" />}
    <Walker x={[69, 176, 229][index]} y={102} />
    {index === 2 && <>
      <Walker x={273} y={103} reverse />
      <path d="M123 8h143q13 0 13 13v9q0 11-12 11h-21l-11 10-1-10H123q-13 0-13-12v-8q0-13 13-13Z" fill="#fffaf0" />
      <text {...lettering} x="195" y="30" textAnchor="middle">有人陪着，安心多了。</text>
    </>}
  </g>
}

function Station({ index }: SceneState) {
  const abandoned = index === 2
  const storm = index === 3
  return <g>
    <path fill={storm ? '#bfcfc4' : '#e5e7ce'} stroke="none" d="M13 119V59q0-30 44-30h219q59 0 69 57v39Z" />
    <path d="M22 122V57h309v65" stroke="#9f8962" fill="#ded0ac" />
    <path fill="#bb7447" d="M13 91V51q0-21 21-21h101v12H34q-10 0-10 12v37Z" />
    <path d="M20 70h308M28 82h290M20 95h315" stroke="#c1b086" strokeWidth="1.6" />
    <path d="M9 35 46 15h134l39 20Z" fill="#628c75" />
    <path d="m47 17-24 15m49-15L52 32m51-15L89 32m45-15-5 15m29-15 7 15m14-15 21 15" stroke="#b7c49d" />
    <path d="M63 35v11" strokeWidth="4" />
    <circle cx="63" cy="61" r="22" fill="#ba7749" />
    <circle cx="63" cy="61" r="18" fill="#fff2d1" />
    <path d={abandoned ? 'M52 62h11l8 8m-2-25-3 10 8 4-8 5 3 12' : 'M63 48v13l10 6'} />
    <path d="M39 120V89h57v30m-56-17h55M34 109h66v5H34Z" fill="#c7854a" />
    <path d="M12 120h338l-13 13H20Z" fill="#a99670" />
    <path d="M24 146h317l9 14H12Z" fill="#c9b597" stroke="none" />
    {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${34 + i * 36} 141l-6 23h13l5-23Z`} fill="#96643f" strokeWidth="1.6" />)}
    <path d="M17 143h326M11 158h337" stroke="#5b6860" strokeWidth="4.5" />
    {index === 1 ? <>
      <path d="M111 47h206q14 0 14 14v55q0 10-12 10H111Z" fill="#fff2cd" />
      <path d="M130 86h46c28 0 10-21 49-21h18m-67 21c28 0 10 22 49 22h18" stroke="#448674" strokeWidth="5" />
      <path d="m239 99 10 9-10 8m0-60 10 9-10 8" />
      <circle cx="133" cy="86" r="6" fill="#e8ae4a" /><circle cx="175" cy="86" r="5" fill="#fff3db" />
      <text {...lettering} x="263" y="70">港口</text><text {...lettering} x="263" y="113">山谷</text>
    </> : abandoned ? <>
      <path d="M138 54h128v57H138Z" fill="#77a59a" />
      <path d="M173 54v55m54-55v55m-88-29h126m-37-6-19 22 2-12-23-1" />
      <g transform="rotate(-11 174 102)">
        <path d="M114 74h123v21q-11 8 0 16v21H114v-21q12-8 0-16Z" fill="#f6ca84" />
        <path d="M209 77v53" strokeDasharray="4 4" />
        <text {...lettering} x="130" y="98">末班车票</text>
        <path d="M131 107h59m-59 8h43m45-31v14m7-14v14" strokeWidth="1.6" />
      </g>
      <path d="m280 122-12-25 18 9-2-34 10 24 25-37-8 37 19-9-24 35Z" fill="#7d9f69" />
    </> : <>
      <g transform={storm ? 'translate(-65 0)' : undefined}>
        <path d="M155 70q0-13 13-13h115q26 0 36 37l8 31H155Z" fill="#4a8f80" />
        <path d="M155 105h166l3 12H155Z" fill="#f3ba57" />
        <path d="M151 59q1-12 17-12h108q19 0 23 13Z" fill="#355d56" />
        {[168, 204, 240].map(x => <rect key={x} x={x} y="69" width="26" height="25" rx="4" fill="#fff2ca" />)}
        <path d="M283 68h20l12 25h-32Z" fill="#abd1c8" />
        {[184, 227, 287].map(x => <g key={x}><circle cx={x} cy="130" r="12" fill="#5e6259" /><circle cx={x} cy="130" r="5" fill="#cca26c" /></g>)}
      </g>
      {storm ? <>
        <path d="m260 141 16-18 14-2 6-19 19-5 16 20 9 24Z" fill="#947761" />
        <path d="m291 121 19 4 5-28m-5 28 14 14" />
        {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${223 + 19 * i} ${15 + (i % 2) * 10}l-9 23m7 9-7 18`} stroke="#517e86" strokeWidth="3" />)}
      </> : <path d="M111 72h28m-36 11h27m-14 11h23M234 27h74m-14-13 14 13-14 12" stroke="#775937" strokeWidth="3" />}
    </>}
  </g>
}

function Book({ x, y, active }: { x: number; y: number; active: boolean }) {
  return <g transform={`translate(${x} ${y}) rotate(-8)`}>
    <path d="M-27-32h53v65h-53Z" fill="#fae2a4" />
    <path d="M-27-32h53v60h-53Z" fill={active ? '#447e67' : '#b99365'} />
    <path d="M-19-31v58m-6 4h47" stroke="#725b3d" strokeWidth="1.6" />
    <path d="M-9 9Q-17-9 14-20Q20 8-9 9Z" fill={active ? '#ffdd76' : '#dec398'} />
    <path d="m-11 15 20-26M-2 3l-1-8m1 7 8-1" strokeWidth="1.6" />
  </g>
}

function ReadingRoom({ index }: SceneState) {
  const stored = index === 2
  return <g>
    <g opacity={index > 0 ? 0.43 : 1}>
      <rect x="23" y="17" width="310" height="118" rx="4" fill="#c6a16c" />
      <rect x="32" y="26" width="292" height="100" fill="#947154" />
      {[0, 1].map(row => <g key={row} transform={`translate(0 ${row * 51})`}>
        {Array.from({ length: 18 }, (_, i) => {
          const h = [31, 36, 27, 33, 40][(i + row * 2) % 5]
          return <g key={i} transform={`translate(${35 + 16 * i} 68)`} strokeWidth="1.6">
            <rect y={-h} width="15" height={h} rx="2.5" fill={['#bc8553', '#d8bc87', '#c69f73', '#94a576'][(i + row) % 4]} />
            <path d={`M2 -7h11M2 ${6 - h}h11`} />
          </g>
        })}
        <path d="M31 68h294v7H31Z" fill="#daa264" />
      </g>)}
    </g>
    <path d="M21 122h315l15 28H8Z" fill="#c89561" />
    <path d="M8 150h343v11H8Z" fill="#a56d46" />
    <path d="M20 138h64m89 5h42m-12-10h36M66 155h61" stroke="#f4c98a" strokeWidth="1.7" />
    {index === 0 && <path d="m38 59 30-27m0 27L38 32" stroke="#913923" strokeWidth="5" />}
    {index === 1 && <>
      <path d="m85 66 58-9 15 73-62 10Z" fill="#fff4c9" stroke="#fff4c9" strokeWidth="10" />
      <path d="M68 70 55 59m12 35-21-2m121-18 16-11m-14 37 20 2M112 17v29m-10-9 10 11 10-11" stroke="#86501c" strokeWidth="4" />
    </>}
    {!stored && <Book x={118} y={98} active={index === 1} />}
    <path d="M233 102V76q0-20 18-20h15q17 0 17 20v19" strokeWidth="9" stroke="#865332" />
    <rect x="217" y="71" width="81" height="72" rx="14" fill="#c78543" />
    {stored && <>
      <path d="M97 106Q141 27 206 65m-11-16 12 16-18 4" stroke="#43745d" strokeDasharray="6 6" strokeWidth="3.5" />
      <Book x={258} y={77} active />
      <path d="M310 61q13 9 0 18m9-25q20 16 0 32" stroke="#396c57" strokeWidth="3" />
      <rect x="110" y="92" width="65" height="26" rx="6" fill="#fff7d8" />
      <text {...lettering} x="121" y="110">已收好</text>
    </>}
    <path d="M209 108q0-8 8-8h81q9 0 9 9v21q0 13-13 13h-71q-14 0-14-13Z" fill="#aa6539" />
    <path d="M217 100h81v16l-40 8-41-8Z" fill="#db9854" />
    <rect x="251" y="111" width="14" height="19" rx="3" fill="#f3cf75" />
  </g>
}

function Lighthouse({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M-16 0h32L9-55H-9Z" fill="#fff6d9" />
    <path d="m-12-32 24-12 2 14-28 14Z" fill="#c45e3e" />
    <path d="M-11-54v-17h22v17" fill="#ffcc59" />
    <path d="M-16-71 0-84l16 13Zm1 15h30v6h-30Z" fill="#b46a43" />
    <path d="M-5 0v-8a5 5 0 0 1 10 0v8ZM0-69v11" fill="#406858" />
    <path d="m-17-65-9-3m8 8-8 3m43-8 9-3m-8 8 8 3" stroke="#da962e" strokeWidth="3" />
  </g>
}

function Trail({ index }: SceneState) {
  const platform = (x: number, width: number, y: number) =>
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0 0h${width}l-7 ${151 - y}H8Z`} fill="#b58f60" />
      <rect x="-2" width={width + 4} height="10" rx="3" fill="#aec773" />
      <path d="m13 18 4 5 9-6" stroke="#785f40" strokeWidth="1.6" />
    </g>
  return <g>
    <Sky />
    <path fill="#8cc4bb" stroke="none" d="M10 120h341v30q-160 33-340 0Z" />
    <path d="M108 143h30m49 7h37m69-10h32M88 155h22" stroke="#fff4d2" strokeWidth="3" />
    {index < 2 ? <>
      {platform(16, 91, 116)}
      <Pine x={37} y={113} scale={0.85} />
      <Walker x={79} y={116} />
      {index === 0 ? <>
        {platform(157, 187, 105)}
        <Pine x={303} y={105} /><Pine x={265} y={105} scale={0.71} />
        <path d="M184 104V46l37 12-37 11" fill="#d97942" />
        <path d="m104 137 54-6v14l-54 7Z" fill="#dda35b" />
        <path d="M98 98Q135 15 170 94l-12-7m12 7 3-14" strokeDasharray="5 4" strokeWidth="3" />
      </> : <>
        {platform(145, 44, 98)}{platform(230, 112, 92)}
        <path d="M97 98q28-72 64-13m19-1q29-64 65-5l-13-4m13 4 2-13" strokeDasharray="5 4" strokeWidth="3" />
        <path d="m250 91 29-49 30 49Zm29-49 30 49h25l-30-49Z" fill="#e4a449" />
        <path d="m267 91 12-26 12 26Z" fill="#604a36" />
        <path d="m275 34 5 7 3-8m30 20 12 24" />
      </>}
    </> : <>
      <path d="M16 144Q4 96 68 97q69-6 110-35 45-29 117 10 78 62 2 81-168 24-281-9Z" fill="#b2c889" />
      <path d="M60 127C155 80 177 56 283 103M60 127q123 48 223-24" stroke="#74593a" strokeWidth="15" />
      <path d="M60 127C155 80 177 56 283 103M60 127q123 48 223-24" stroke="#f7d49c" strokeWidth="11" />
      <Pine x={179} y={129} scale={0.87} /><Pine x={155} y={119} scale={0.65} />
      <Lighthouse x={282} y={104} /><Walker x={61} y={126} />
    </>}
  </g>
}

function Dimmer({ index }: SceneState) {
  const lit = index !== 1
  const bright = index === 2
  return <g>
    <rect x="7" y="11" width="346" height="146" rx="26" fill={bright ? '#d9e1bd' : '#58766e'} stroke="none" />
    <path d="M12 129h337v24q0 9-11 9H25q-13 0-13-10Z" fill="#ae8054" />
    <path d="M26 151h71m61 5h113m46-9h14" stroke="#dfb778" />
    <path d="M42 128 36 57l63-33 18 20" strokeWidth="11" />
    <path d="M42 128 36 57l63-33 18 20" stroke="#ecb76c" strokeWidth="6" />
    <circle cx="36" cy="57" r="8" fill="#bd7043" />
    <path d="M19 136q0-17 25-17t25 17Z" fill="#458779" />
    {lit && <path d="M85 76h72l44 60q-67 22-149 2Z" fill={bright ? '#ffea87' : '#efd295'} stroke="none" opacity={bright ? 1 : 0.55} />}
    <circle cx="121" cy="76" r="13" fill={lit ? '#fff0b0' : '#b3bfb1'} />
    <path d="M82 77q3-37 39-37t39 37Z" fill="#cc7147" />
    <path d="M93 64q5-12 22-17" stroke="#f7b376" strokeWidth="4" />
    <path d="M84 119q20-5 41 2 13-7 38-4l15 21q-42 0-52 6-12-5-56-2Z" fill={bright ? '#fffae1' : '#c5bd98'} />
    <path d="m125 121 1 22m-36-18h29m15 0 22-3m-69 9h30m19 0 23-3" strokeWidth="1.6" />
    <rect x="202" y="20" width="134" height="127" rx="13" fill="#ebd9ae" />
    <circle cx="269" cy="87" r="38" fill="#907653" />
    <circle cx="269" cy="83" r="35" fill="#f9edcb" />
    <g transform={`rotate(${bright ? 70 : lit ? 0 : -70} 269 83)`}>
      <rect x="264" y="52" width="10" height="28" rx="4" fill="#be6344" />
    </g>
    {index >= 0 && <>
      <path d="M232 52q36-38 76 0l-15-4m15 4-4-14" strokeWidth="3" />
      <path d="M213 84h12m88 0h12m-6-6v12" strokeWidth="3" />
      <text {...lettering} x="269" y="138" textAnchor="middle">亮度</text>
    </>}
  </g>
}

function GalleryDoor({ index }: SceneState) {
  const opened = index === 3
  return <g>
    <path d="M12 154V89q0-65 97-65 93 0 93 63v67Z" fill="#ddd3ad" stroke="none" />
    <path d="M33 154V71a73 60 0 0 1 146 0v83Z" fill="#be874f" />
    <path d="M44 154V73a62 50 0 0 1 124 0v81Z" fill={opened ? '#b5d9cc' : '#477867'} />
    {opened ? <>
      <circle cx="109" cy="61" r="20" fill="#ffdf8d" stroke="none" />
      <path d="M49 128 87 74l40 41 22-23 19 27v34H44Z" fill="#82ae80" stroke="none" />
      <path d="M84 154q0-22 31-32l-1-9q13 8 5 15-16 8 5 26Z" fill="#f7d494" stroke="none" />
      <path d="M44 154V73l30-31v94Zm124 0V73l-30-31v94Z" fill="#47816c" />
    </> : <>
      <path d="M44 72h124M106 23v131m-59-39h118M72 34v119m67-119v119" />
      <circle cx="106" cy="95" r="24" fill="#edbd61" />
      {index === 2 ? <>
        <path d="M97 94V83q5-10 15-4l5 4" strokeWidth="5" />
        <rect x="94" y="92" width="24" height="17" rx="4" fill="#fff2be" />
        <path d="M106 98v6" strokeWidth="3" />
      </> : <circle cx="106" cy="95" r="13" fill="#b27641" />}
    </>}
    <path d="M23 151h166l10 12H12Z" fill="#b49c77" />
    <g transform="translate(216 29)">
      <path d="M0 12h13L32 0v49L13 36H0Z" fill="#408673" />
      {index === 0 ? <>
        <path d="M41 13q15 12 0 23m10-32q24 20 0 40" strokeWidth="4" />
        <text {...lettering} x="83" y="29">叮！</text>
      </> : <path d="m42 14 22 22m0-22L42 36" stroke="#ab462b" strokeWidth="5" />}
    </g>
    {index >= 2 && <>
      <rect x="202" y="90" width="145" height="33" rx="6" fill="#fff7d8" />
      <path d="m214 106 6 6 10-13" stroke="#376955" strokeWidth="3" />
      <text {...lettering} x="239" y="112">{opened ? '大门已打开' : '门锁已解除'}</text>
    </>}
    <text {...lettering} x="272" y="151" textAnchor="middle">{opened ? '按一次即可' : '持续按住开门'}</text>
  </g>
}

function RouteStudy({ index }: SceneState) {
  if (index === 3) return <g>
    <text {...lettering} x="180" y="29" textAnchor="middle">首次找到目标的人数（模拟）</text>
    {[4, 7].map((n, row) => <g key={n} transform={`translate(0 ${63 + row * 54})`}>
      <text {...lettering} x="16" y="5">{row ? '新路牌' : '原路牌'}</text>
      {Array.from({ length: 10 }, (_, i) => <g key={i} transform={`translate(${81 + i * 22} 0)`}>
        <circle r="9" fill={i < n ? '#408673' : '#e2dfd2'} stroke={i < n ? '#305949' : '#9b9480'} strokeWidth="1.5" />
        {i < n && <path d="m-4 0 3 4 5-7" stroke="#fff8e4" />}
      </g>)}
      <text {...lettering} x="307" y="5">{n} / 10</text>
    </g>)}
    <path d="M25 91h308M25 144h308" stroke="#b8b391" strokeWidth="1.2" />
  </g>
  return <g>
    <path d="M14 138Q3 38 96 32q55 0 103-8 125-14 146 53 12 85-86 85H90q-65 10-76-24Z" fill="#dce5c2" stroke="none" />
    <path d="M40 135h96Q169 70 286 85M136 135q24 16 118 6" stroke="#a4885c" strokeWidth="22" />
    <path d="M40 135h96Q169 70 286 85M136 135q24 16 118 6" stroke="#fff1ca" strokeWidth="18" />
    <Lighthouse x={282} y={87} scale={0.91} />
    <Pine x={42} y={105} scale={0.86} /><Pine x={281} y={150} scale={0.64} /><Pine x={312} y={142} scale={0.93} />
    {index < 2 && <path d="M40 135h96q24 16 114 6l-11-7m11 7-11 8" stroke="#af4728" strokeDasharray="5 5" strokeWidth="3.8" />}
    <Walker x={index ? 98 : 248} y={index ? 131 : 138} />
    {index === 1 && <>
      <path d="M41 14h157q9 0 9 10v18q0 11-10 11h-81l-10 14-4-14H41q-9 0-9-10V25q0-11 9-11Z" fill="#fff7dd" />
      <text {...lettering} x="120" y="39" textAnchor="middle">我没注意到路牌。</text>
    </>}
    <g transform={`translate(136 129) scale(${index === 2 ? 1.35 : 0.56})`}>
      <path d="M-3 0v-46h6V0Z" fill="#9c7136" />
      <path d="M-10-44H29v-6l15 13-15 14v-6h-39Z" fill="#e9a440" />
      <text {...lettering} x="-6" y="-32" fontSize="12">灯塔</text>
    </g>
    {index === 2 && <path d="M171 31q44 1 77 30l-15-4m15 4-4-13" stroke="#376958" strokeWidth="3" />}
  </g>
}

export const experience: LessonVisual[] = [
  {
    id: 'C04-L01', Scene: Crossing,
    question: '过同一座桥，为什么会有不同的感受？',
    headers: ['体验维度', '过桥时留意什么'],
    rows: [
      ['感官与认知', '看见拉杆，猜到它能放桥'],
      ['能动性', '亲手改变通路，感到选择有用'],
      ['社交与情绪', '有人同行，自己说更安心'],
      ['沉浸', '画面简洁也能让人投入'],
    ],
    options: [
      { label: '看看断桥', row: 0, feedback: '桥面高高翘起，岸边的拉杆有什么用？' },
      { label: '拉下拉杆', row: 1, feedback: '拉杆一动，桥面落下。你的选择改变了去路。' },
      { label: '结伴过桥', row: 2, feedback: '同行是可见的行为，安心是这位玩家的感受。' },
    ],
    takeaway: '体验有多个维度，观察玩家怎么做，也要听他们怎么说。',
  },
  {
    id: 'C04-L02', Scene: Station,
    question: '没人讲故事，一座车站能告诉你什么？',
    headers: ['叙事方式', '故事从何而来'],
    rows: [
      ['线性', '照既定顺序检票、发车'],
      ['分支', '选目的地，途中遇见不同的人'],
      ['环境', '旧车票和坏钟暗示车站的过去'],
      ['涌现', '天气与行车规则碰出意外事件'],
    ],
    options: [
      { label: '发车', row: 0, feedback: '每次检票后列车都按同一顺序出发。' },
      { label: '改道', row: 1, feedback: '两路最后可以汇合，途中遇见的人却会变。' },
      { label: '重访旧站', row: 2, feedback: '钟面裂了，末班票还在。你猜这里发生过什么？' },
      { label: '遇暴雨', row: 3, feedback: '若降雨会引发落石，恰好经过的车就可能受阻。' },
    ],
    takeaway: '事件顺序、玩家选择、环境痕迹和系统规则，都能讲故事。',
  },
  {
    id: 'C04-L03', Scene: ReadingRoom,
    question: '能找到画着叶子的图鉴，把它收进背包吗？',
    headers: ['设计手段', '玩家得到的线索'],
    rows: [
      ['构图', '重复的书脊构成背景'],
      ['视觉层级', '弱化背景，描亮目标轮廓'],
      ['视听反馈', '移动轨迹、提示音和入包文字'],
      ['替代线索', '静音仍能看到图鉴的去向'],
    ],
    intro: { row: 0, feedback: '试着点图中的叶子图鉴，或用下方按钮选择。' },
    play({ index }, choice) {
      if (choice === 2 && index < 1) return { index, feedback: '背包里还没有书。先找出叶子图鉴。' }
      return { index: choice }
    },
    options: [
      { label: '找书架', row: 0, target: [24, 21, 55, 63], feedback: '这里全是书脊。看看桌上有没有叶子图案。' },
      { label: '选中图鉴', row: 1, target: [82, 58, 72, 82], feedback: '图鉴亮起。现在点背包，看看收纳反馈。' },
      { label: '收进背包', row: 2, target: [207, 54, 103, 92], feedback: '轨迹和文字说明书去了哪，静音时也能确认。' },
    ],
    takeaway: '轮廓和构图引导视线，关键状态要让玩家能从多种线索确认。',
  },
  {
    id: 'C04-L04', Scene: Trail,
    question: '第一次学跳跃，脚下要不要留条退路？',
    headers: ['关卡安排', '玩家能做什么'],
    rows: [
      ['安全练习', '单跳失误也能落到下层木板'],
      ['组合挑战', '连续跳两次，到营地休整'],
      ['地标引导', '远处能见灯塔，近处可选路线'],
    ],
    options: [
      { label: '练一次跳跃', row: 0, feedback: '先试一小段，跳短了还有下层木板接住你。' },
      { label: '连续跳跃', row: 1, feedback: '学会单跳再连续跳，落地后有一段休息区。' },
      { label: '自由选路', row: 2, feedback: '沿山脊还是走河岸？两条路都能望见灯塔。' },
    ],
    takeaway: '空间布局能教会玩家动作，清楚的地标也能为自由探索指路。',
  },
  {
    id: 'C04-L05', Scene: Dimmer,
    question: '第一次见这个旋钮，往哪边转能让灯更亮？',
    headers: ['交互概念', '台灯上的例子'],
    rows: [
      ['示能', '凸起的旋钮可以用手转动'],
      ['意符', '箭头和加减号提示转动方式'],
      ['映射', '往减号方向转会调低亮度'],
      ['反馈', '光圈变亮，说明调节已生效'],
    ],
    intro: { row: 0, feedback: '旋钮能转，可你能看出它控制什么吗？' },
    options: [
      { label: '加上标记', row: 1, target: [242, 46, 53, 71], feedback: '标签说明控制对象，加减号标出了转动方向。' },
      { label: '向左调暗', row: 2, target: [202, 53, 40, 57], feedback: '指针移向减号，灯光变暗。预期和结果一致吗？' },
      { label: '向右调亮', row: 3, target: [295, 53, 42, 57], feedback: '指针移向加号，书页变亮。调节结果看得见。' },
    ],
    takeaway: '让玩家看懂哪里能操作、怎样操作，并能确认操作的结果。',
  },
  {
    id: 'C04-L06', Scene: GalleryDoor,
    question: '如果没听见提示音，怎么知道门锁开了？',
    headers: ['检查什么', '怎样改善参与条件'],
    rows: [
      ['听觉', '检查哪些信息只靠音效传达'],
      ['使用情境', '静音时也要能判断门锁状态'],
      ['视觉与理解', '图形配明确文字，支持读屏'],
      ['动作', '让持续按住也能改为按一次'],
    ],
    options: [
      { label: '只靠声音', row: 0, feedback: '图中声波代表解锁音。门上没有状态提示。' },
      { label: '静音', row: 1, feedback: '声音线索消失。现在看得出门是否解锁吗？' },
      { label: '加字幕', row: 2, feedback: '门锁已解除。图形和文字都能传达这个变化。' },
      { label: '改用单按', row: 3, feedback: '大门打开了。无法长按时也能完成同一任务。' },
    ],
    takeaway: '替代线索和操作支持可访问性，包容性还要让相关玩家参与设计与验证。',
  },
  {
    id: 'C04-L07', Scene: RouteStudy,
    question: '第一次去灯塔就走错，真是路牌太小吗？',
    headers: ['证据与推断', '围绕首次寻路记录'],
    rows: [
      ['行为', '记录首次成功率和走错的路线'],
      ['自述', '询问玩家当时看到了什么'],
      ['假设', '放大路牌或许能减少走错'],
      ['验证', '比较两版表现，再核对原因'],
    ],
    options: [
      { label: '看路线', row: 0, feedback: '玩家沿岔路走到尽头，没到灯塔。原因还未知。' },
      { label: '听玩家说', row: 1, feedback: '没注意到路牌，可能因为太小，也可能因为位置。' },
      { label: '放大路牌', row: 2, feedback: '保持路牌位置和路线不变，试试只放大路牌。' },
      { label: '复测', row: 3, feedback: '模拟中多了三人成功，仍需核对两组经验等差异。' },
    ],
    takeaway: '用行为和自述提出可检验的解释，再用对应的指标验证改动。',
  },
]
