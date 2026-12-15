type View = { index: number }
const pine = '#477f70'
const gold = '#efb454'
const clay = '#c96a46'
const ink = '#493d30'
const cream = '#fff7dc'

function Note({ x, y, children, size = 15, color = ink }: {
  x: number; y: number; children: string | number; size?: number; color?: string
}) {
  return <text x={x} y={y} fill={color} stroke="none" textAnchor="middle" fontSize={size} fontWeight={650}>{children}</text>
}

function Shine({ x, y }: { x: number; y: number }) {
  return <path transform={`translate(${x} ${y})`} d="M0-12 4-4 11 0 4 4 0 12-4 4-11 0-4-4Z" fill="#ffda72" stroke="#a06530" strokeWidth={1.6} />
}

// Conventional Octalysis placement. Highlights are hypotheses, not scores.
function Drives({ index }: View) {
  const names = ['使命', '成就', '创造', '拥有', '关联', '稀缺', '好奇', '避损']
  const points = [[180, 20], [108, 42], [252, 42], [79, 90], [281, 90], [108, 138], [252, 138], [180, 160]]
  return <g>
    <path d="M180 20 108 42 79 90 108 138 180 160 252 138 281 90 252 42Z" fill="#ede2c5" stroke="#b89968" />
    {points.map(([x, y], i) => {
      const active = index === Math.floor(i / 2)
      return <g key={i}>
        <path d={`M180 90L${x} ${y}`} stroke={active ? '#327661' : '#b89968'} strokeWidth={active ? 5 : 1.6}/>
        <rect x={x - 34} y={y - 15} width={68} height={30} rx={10} stroke={active ? ink : '#b89968'} fill={active ? '#ffd17a' : cream} />
        <Note x={x} y={y + 5}>{`${i+1} ${names[i]}`}</Note>
      </g>
    })}
    <circle cx="180" cy="90" r="39" fill={pine} />
    <path d="M155 83l25-15 25 15Zm3 24h44m-40-20v15m12-15v15m12-15v15m12-15v15" stroke={cream} strokeWidth="4" />
  </g>
}

function Plaza({ index }: View) {
  const stalls = [95, 148, 90][index]
  const gap = 360 - 2 * stalls
  return <g>
    <rect x="13" y="20" width="334" height="137" rx="18" fill="#f2e4c6" stroke="#b89b74" />
    <path d="M48 58H316M48 91H316M48 124H316M55 22V155M110 22V155M166 22V155M221 22V155M276 22V155" stroke="#ddccac" strokeWidth="1.5"/>
    {index > 0 && <>
      <rect x={stalls} y={21} width={gap} height={135} fill={index === 1 ? '#f2c49b' : '#bddfca'} stroke="none"/>
      <path d={`M${stalls + 8} 138h${gap - 16}m-7-6 7 6-7 6M${stalls+8} 138l7-6m-7 6 7 6`} stroke={index === 1 ? '#9d502b' : pine} strokeWidth="3" />
      {[57, 304, ...(index === 1 ? [117,243] : [])].map((x, i) => <g key={i} transform={`translate(${x} 83)`}>
        <path d="M-22-17v42h44v-42" fill="#e1b87b" />
        <path d="M-26 5h52v22h-52Z" fill="#f5ce8a" />
        {[0, 1, 2].map(n => <circle key={n} cx={14*n-14} cy={-2} r="7" fill={n % 2 ? clay : '#97b663'}/>)}
        <path d="M-27-17l6-26h42l6 26q-4 10-13 2-6 9-14 0-6 9-14 0-9 8-13-2Z" fill={i % 2 ? pine : clay} />
        <path d="M-15-41l-3 23m21-23v23m11-23 3 23" stroke={cream} strokeWidth="6" />
        <path d="M-27 4h54v6h-54Z" fill="#b77a44" />
      </g>)}
    </>}
    {index === 0 ? <g>
      <rect x={121} y="37" width={118} height={100} rx="6" stroke="#a48355" strokeDasharray="6 5" fill={cream}/>
      <Note x={180} y={100} size={32}>?</Note>
    </g> : <g>
      <path d="M180 106V48l-10 12m10-12 10 12" stroke={pine} strokeWidth={5} />
    </g>}
    {[[25,23], [328,23], [25,150], [328,150]].map(([x,y]) => <g key={x+y} transform={`translate(${x} ${y})`}>
      <circle r="17" fill="#8eb070"/><path d="M-9 2q1-11 12-11" stroke="#dbe9a4" strokeWidth={4}/>
    </g>)}
  </g>
}

function Lamp({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M0-60v22M0 35v19" strokeWidth="3"/>
    <path d="M-43 0Q-44-36 0-36Q44-36 43 0Q44 36 0 36Q-44 36-43 0Z" fill={clay}/>
    <ellipse rx="29" ry="35" fill="#e78646"/>
    <ellipse rx="14" ry="35" fill="#ffd976"/>
    <path d="M-22-38h44v7h-44Zm0 69h44v7h-44ZM-4 47H4L6 63H-6Z" fill={gold}/>
    <path d="M-42 0H42" stroke="#f9bb53" strokeWidth="3"/>
  </g>
}

function Harbor({ index }: View) {
  if (index === 0) return <g>
    <circle cx="180" cy="89" r="77" stroke="none" fill="#f9e3af"/>
    <path d="M48 18Q120 12 182 18T310 19" strokeWidth={4}/>
    <Lamp x={180} y={89} scale={1.16} />
    <Shine x={102} y={69}/><Shine x={243} y={109}/>
  </g>
  if (index === 2) return <g transform="rotate(-5 180 90)">
    <path d="M54 28H311V158H54Z" fill="#c99e6f"/>
    <path d="M46 23H303V153H46Z" fill="#fff2c8"/>
    <path d="M54 32H294V145H54Z" stroke="#bd7143"/>
    <Lamp x={118} y={87} scale={.89}/>
    <Note x={222} y={78} size={22}>灯 会</Note>
    <path d="M168 91H274m-90 18h76" stroke="#b4824d" strokeDasharray="5 5"/>
  </g>
  return <g>
    <rect x={15} y={19} width={330} height={133} rx={23} fill="#456759"/>
    <circle cx={209} cy={55} r={24} fill="#ffe4a0" stroke="none"/>
    <path d="M13 92Q76 51 122 91T217 92Q261 51 350 92V138H13Z" fill="#66917c" stroke="none"/>
    <path d="M18 102Q59 91 99 105T190 104T277 103T343 106V154H18Z" fill="#8ac5b8" stroke="none"/>
    <path d="M25 12V145M335 12V145M15 18H94M265 18H345" stroke="#684b32" strokeWidth={7}/>
    <Lamp x={68} y={53} scale={.56}/><Lamp x={291} y={53} scale={.56}/>
    <path d="M41 122h39m-16 13h41m151-13h44m-37 14h24" stroke="#ffe6a5" strokeWidth={5}/>
    <path d="M130 114H227L208 132H147Z" fill="#ae6b46"/>
    <path d="M181 114V56L142 104H181Z" fill={cream}/>
    <path d="M99 153h95m-69-11h98m-3 12h19" stroke="#548777" strokeWidth={4}/>
    <Shine x={130} y={46} />
  </g>
}

function FieldMap() {
  return <g>
    <path d="M37 32 121 19 215 33 298 25 315 152 224 162 119 150 23 161Z" fill="#f4dfaf"/>
    <path d="M121 20 119 149M215 34 224 160" stroke="#bd9765" strokeDasharray="6 6"/>
    <path d="M38 59Q67 120 150 72T243 160" stroke="#7bb4aa" strokeWidth="13"/>
    <path d="M66 133Q95 57 152 107T226 57" stroke="#9b4b2f" strokeWidth="4" strokeDasharray="5 7"/>
    <path d="M73 73 94 32 115 73ZM143 141l17-32 17 32Zm22 0 27-47 26 47Z" fill="#87a774"/>
    <path d="M89 42 94 32 100 44 95 43Z" fill={cream} stroke="none"/>
    <circle cx={66} cy={133} r={8} fill={clay}/>
    <path d="M223 65V25l32 11-32 10" fill={gold}/>
    <g transform="translate(303 75) rotate(35)">
      <path d="M-10-72H10V29L0 58-10 29Z" fill="#e6a847"/>
      <path d="M-10 29H10L0 58Z" fill="#f9d6a1"/>
      <path d="M-10-59H10M-10-53H10M0-52V26M0 55V47" strokeWidth="3"/>
    </g>
  </g>
}

function Voices({ index }: View) {
  const roles = [['船工', '学生', '返乡者'], ['讲述者', '创作者', '参与者'], ['谁发言？', '谁决定？', '谁行动？']][index]
  return <g>
    {roles.map((word, i) => <g transform={`translate(${66 + i * 114} 98)`} key={word}>
      <ellipse cy="54" rx={44} ry={11} stroke="none" fill="#a771402a"/>
      <path d="M-34 52Q-37 14 0 16Q37 14 34 52Q0 62-34 52Z" fill={[pine, gold, clay][i]}/>
      <path d="M-29 0q-12-3-6 8t10 1h50q7 9 12-1t-8-8" fill="#f8c595"/>
      <rect x={-29} y={-28} width={58} height={58} rx={23} fill={['#dc996a', '#f4c89c', '#cf885d'][i]}/>
      <path d={[
        'M-28 1Q-43-33-11-29Q18-44 33-18L29 1L18-12Q8 0-4-13L-18-12Z',
        'M-28 2Q-45-26-23-28Q-5-45 12-33Q40-31 31-2L18-17Q0-4-17-11Z',
        'M-29 0Q-39-30-17-29Q-3-43 11-30Q36-36 32-4L23 4L14-10Q-6-22-21-5Z',
      ][i]} fill={i === 0 ? '#776654' : '#563e30'}/>
      <path d="M-10 2v3m20-3v3" strokeWidth={4}/>
      {i === 1 && <path d="M-21-2h17V9h-17ZM4-2H21V9H4ZM-4 3H4"/>}
      <path d="M-5 16q6 6 11 0"/>
      <path d="M-43-85H41Q48-85 48-78V-58Q48-50 40-50H5L-9-40-9-50H-42Q-48-50-48-58V-78Q-48-85-43-85Z" fill={cream}/>
      <Note x={0} y={-62}>{word}</Note>
    </g>)}
    {index === 1 && <path d="M65 149Q180 174 294 149L299 163Q180 188 60 163Z" fill="#d5a563"/>}
  </g>
}

function Device({ index }: View) {
  return <g>
    <ellipse cx="180" cy="154" rx={125} ry={14} fill="#aa753629" stroke="none"/>
    {index === 0 ? <g>
      <path d="M108 10H244L257 30V158H107L101 112L119 94 104 25Z" fill="#ad643f"/>
      <path d="M113 27H230L218 95H126Z" fill="#455b47"/>
      <path d="M102 112 119 93H219L239 112V158H107Z" fill={pine}/>
      <path d="M102 110 119 93H219L238 110Z" fill={gold}/>
      <path d="M148 101V80" strokeWidth="6"/>
      <circle cx={148} cy={81} r={10} fill={clay}/>
      <ellipse cx={194} cy={101} rx={8} ry={4} fill={clay}/>
      <path d="M129 77Q161 18 207 76" stroke="#a3ddaf" strokeWidth="3" strokeDasharray="3 5"/>
      <rect x="146" y="117" width="47" height="34" rx="3" fill="#62503a"/>
      <path d="M161 132H177" stroke={gold} strokeWidth={5}/>
      <circle cx={169} cy={53} r={11} fill={gold}/>
      <circle cx={69} cy={129} r={19} fill={gold}/>
      <circle cx={69} cy={129} r={13} stroke="#ab6c2a"/>
      <Note x={69} y={135} size={17}>1</Note>
      <path d="M96 132H136l-7-7m7 7-7 7" strokeWidth="3" stroke="#7d613e"/>
    </g> : <>
      <rect x={75} y={16} width={210} height={119} rx={11} fill="#477467"/>
      <rect x="86" y="26" width={188} height={97} rx="4" fill="#cee3cd"/>
      <path d="M159 136H201L207 154H153Z" fill="#bfa781"/>
      {index === 1 ? <>
        <path d="M88 121V90L118 77H151V121M221 121V86H272V121" fill={gold}/>
        <path d="M122 71Q169 10 235 75" stroke="#558770" strokeWidth={4} strokeDasharray="4 5"/>
        <circle cx="167" cy="48" r="10" fill={clay}/>
        <path d="M42 111H112Q118 119 116 144H37Z" fill="#e4b764"/>
        <path d="M54 124H104M54 132H71"/>
        <path d="M226 111C145 158 334 182 324 116" strokeWidth="3"/>
        <path d="M223 90H297Q312 91 317 126T284 138L276 129H247Q203 176 207 128T223 90Z" fill="#f8edcf"/>
        <path d="M226 113H244M235 104V122" strokeWidth="6"/>
        <circle cx="275" cy="115" r={6} fill={pine}/><circle cx="294" cy="107" r={6} fill={clay}/>
      </> : <>
        <path d="M150 67Q126 64 134 46Q139 32 157 42Q176 18 200 42Q235 36 225 62L217 67Z" fill={cream}/>
        <path d="M180 51V91L167 79M180 91L193 79" strokeWidth={6} stroke={pine}/>
        <rect x="121" y="99" width="118" height="12" rx="6" fill={cream}/>
        <rect x="121" y="99" width="88" height="12" rx="6" fill={gold}/>
        <path d="M103 144H256L282 161H78Z" fill="#f9dfb7"/>
        <path d="M122 150H239M143 156H217" stroke="#977557" />
      </>}
    </>}
  </g>
}

function World({ index }: View) {
  return <g>
    <circle cx="181" cy="91" r="81" fill="#adcfc3"/>
    <ellipse cx="181" cy="91" rx="47" ry="80" stroke="#608e86" strokeWidth="1.5"/>
    <path d="M181 11V171M102 90H260M109 56Q181 66 252 56M109 126Q181 116 252 126" stroke="#608e86" strokeWidth="1.5"/>
    <path d="M118 51 150 27 163 34 151 57 161 70 133 79 120 70ZM136 88 167 86 180 103 163 111 160 138 145 146 146 121 128 112ZM191 43 221 35 239 56 227 69 216 91 197 80 186 72 198 60ZM213 109 233 104 242 126 216 139 204 127Z" fill="#8ba963" stroke="#56795b"/>
    {[130,224].map((x, i) => {
      const active = index === 1 || (i === 0 && index === 2)
      return <g key={i} transform={`translate(${x} ${i ? 124 : 77})`}>
        <path d="M0 0Q-38-41-10-51Q-1-55 10-51Q38-41 0 0Z" fill={active ? clay : cream} />
        <circle cy="-34" r="11" fill={active ? cream : gold}/>
        <path d={active ? 'M-5-34l3 4 7-8' : 'M-2-38q7-3 4 2l-2 2m0 5h.1'} strokeWidth={2.7}/>
        <path d={i ? 'M21-34H91V-12' : 'M-21-34H-87V-12'} stroke="#9a774c" strokeWidth={2}/>
        <Note x={i ? 90 : -88} y={8}>{index === 0 ? (i ? '乙地' : '甲地') : active ? '已上线' : '筹备中'}</Note>
      </g>
    })}
  </g>
}

function Locale({ index }: View) {
  const expanded = index === 2 || index === 3
  const message = ['继续', 'Con…', 'Continue', 'Weiter'][index]
  return <g>
    <rect x={31} y={12} width={298} height={155} rx={13} fill="#558675"/>
    <rect x={42} y={24} width={276} height={131} rx={7} fill="#d2e6da" />
    <circle cx={119} cy={58} r={18} fill="#f6c964" stroke="none"/>
    <path d="M43 132 83 77 131 115 182 51 230 107 270 71 317 117V148Q317 154 311 154H48Q43 154 43 148Z" fill="#91b093" stroke="none"/>
    <path d="M168 68 182 51 197 69 183 63Z" fill={cream} stroke="none"/>
    <rect x={expanded ? 105 : 139} y="86" width={expanded ? 150 : 82} height="49" rx="9" fill="#8b603c"/>
    <rect x={expanded ? 105 : 139} y="81" width={expanded ? 150 : 82} height="49" rx="9" fill="#ffcf7e"/>
    <Note x={180} y={113} size={21}>{message}</Note>
    {index === 1 && <path d="M224 76V136M231 92l9 18m0-18-9 18" stroke="#a94029" strokeWidth="4"/>}
    {index === 3 && <>
      <path d="M58 106H97l-9-7m9 7-9 7M302 106H263l9-7m-9 7 9 7" strokeWidth={4}/>
      <rect x={99} y={32} width={162} height={32} rx={8} fill={cream}/>
      <Note x={180} y={54}>继续 · Continue</Note>
    </>}
  </g>
}

function Bell() {
  return <g>
    <path d="M48 21H252L293 37H11Z" fill="#658e73"/>
    <path d="M28 38H266V50H28Z" fill="#ac7449"/>
    <path d="M47 50H60V151H47ZM238 50H251V151H238Z" fill="#c49660"/>
    <path d="M33 151H271V164H33Z" fill="#b79067"/>
    <circle cx="149" cy="58" r="11" strokeWidth={5}/>
    <path d="M89 138C116 118 89 66 149 65C209 66 182 118 209 138Z" fill="#cb994c"/>
    <path d="M108 96H190M105 110H193M127 101H168" stroke="#7d5631" strokeWidth={4}/>
    <ellipse cx={149} cy={138} rx={60} ry={5} fill="#6f4b28"/>
    <path d="M118 85q5-9 17-11" stroke="#fff0b0" strokeWidth="4"/>
    <path d="M265 95h7l4 15 7-39 7 53 9-67 7 54 7-38 6 28 8-12 5 6h10" stroke={pine} strokeWidth={4}/>
  </g>
}

function Matches({ index }: View) {
  if (index === 0) return <g>
    <path d="M36 118Q180 70 324 118M17 144Q180 111 341 144" strokeWidth={18} stroke="#dcb879"/>
    <rect x={73} y={16} width={214} height={107} rx={8} fill={pine}/>
    <rect x={83} y={26} width={194} height={86} rx={3} fill="#f8ebc3"/>
    <path d="M97 84H153L141 48H109ZM207 48H263L235 89Z" fill={clay}/>
    <Note x={180} y={80} size={22}>VS</Note>
    <path d="M219 61H248L235 77Z" fill={cream}/>
    <circle cx={125} cy={67} r={8} fill={cream}/>
    {[0,1,2,3,4].map(i => <g key={i} transform={`translate(${59 + i * 60} ${146 - 9 * (2 - Math.abs(2-i))})`}>
      <path d="M-23 21q2-43 46 0Z" fill={i%2 ? clay : pine}/>
      <circle r={17} fill={i%2 ? '#956042' : gold}/>
    </g>)}
  </g>
  const teams = index === 1 ? [[46,25],[46,68],[46,111],[46,154]] : [[114,34],[246,34],[114,146],[246,146]]
  return <g>
    {index === 1 ? <>
      <path d="M46 25H123V68H46M46 111H123V154H46M123 46H214V132H123M214 89H299" stroke="#bdac85" strokeWidth={5}/>
      <path d="M46 25H123V46H214V89H299M46 154H123V132H190" stroke={pine} strokeWidth={5}/>
      <circle cx={299} cy={89} r={39} fill={gold}/>
      <path d="M276 81l12 7 11-19 12 19 13-7-4 24h-39Z" fill={cream} />
    </> : <>
      <path d="M114 34H246V146H114ZM114 34 246 146M246 34 114 146" stroke={pine} strokeWidth={4}/>
      <circle cx={180} cy={90} r={26} fill={cream}/>
      <Note x={180} y={96} size={17}>6 场</Note>
    </>}
    {teams.map(([x,y],i) => <g key={i}>
      <circle cx={x} cy={y} r={18} fill={[gold, '#aac4a1', '#dc8866', '#90bfb6'][i]}/>
      <Note x={x} y={y+6} size={18}>{'ABCD'[i]}</Note>
    </g>)}
  </g>
}

function Privacy({ index }: View) {
  const enabled = [[false,false,false], [true,false,false], [true,true,false], [true,false,true]][index]
  return <g>
    <rect x={125} y={21} width={214} height={137} rx={15} fill="#e0b376"/>
    <rect x={125} y={15} width={214} height={137} rx={15} fill={cream}/>
    <path d="M140 63H324M140 104H324" stroke="#dcc698" strokeWidth={1.6}/>
    {['保存进度', '收集联系人', '公开成绩'].map((text, i) => <g key={i} transform={`translate(196 ${42 + i * 42})`}>
      <Note x={0} y={6} size={17}>{text}</Note>
      <rect x="72" y="-13" width="48" height="26" rx="13" fill={enabled[i] ? (i ? clay : pine) : '#d7c7aa'}/>
      <circle cx={enabled[i] ? 107 : 85} r="8" fill={cream} stroke="none"/>
    </g>)}
    <path d={index <= 1 ? 'M40 91V57a28 28 0 0 1 56 0V91H82V57a14 14 0 0 0-28 0V91Z' : 'M14 65V51a28 28 0 0 1 56 0v40H56V51a14 14 0 0 0-28 0v14Z'} fill="#99b5a6"/>
    <rect x="25" y="77" width="86" height="71" rx="13" fill={index <= 1 ? gold : clay}/>
    <path d="M62 113a11 11 0 1 1 12 0L79 133H57Z" fill="#605239"/>
  </g>
}

function Prize({ index }: View) {
  return <g>
    <ellipse cx={115} cy={147} rx={100} ry={15} fill="#996a3d28" stroke="none"/>
    <path d="M39 146V66Q39 25 78 25H151Q190 25 190 66V146Z" fill="#b2774b"/>
    <path d="M40 63H189V79H40ZM40 130H189V146H40ZM62 28H79V133H62ZM149 28H166V133H149Z" fill="#edb653"/>
    <rect x={90} y={53} width={47} height={48} rx={9} fill="#fbd379"/>
    <Note x={113} y={87} size={28}>?</Note>
    <g transform="translate(205 31) rotate(6)">
      <path d="M0 0H132V115L116 110 100 115 83 110 66 115 50 110 34 115 18 110 0 115Z" fill={cream}/>
      <Note x={66} y={30} size={17}>稀有 5%</Note>
      <path d="M11 44H121" stroke="#96613b" strokeDasharray="4 5"/>
      {index === 0 ? <Note x={66} y={88} size={28}>?</Note> : <>
        <Note x={66} y={68} size={15}>具体物品？</Note>
        <Note x={66} y={93} size={15}>保底条件？</Note>
      </>}
    </g>
    <Shine x={31} y={34}/><Shine x={176} y={21}/>
  </g>
}

function Renewal({ index }: View) {
  return <g>
    <rect x={31} y={20} width={298} height={145} rx={14} fill="#cdab76" />
    <rect x={31} y={14} width={298} height={145} rx={14} fill={cream} />
    <Note x={180} y={46} size={19}>示例订阅 · 每月 10 元</Note>
    {index === 0 ? <>
      <rect x={74} y={63} width={212} height={49} rx={7} fill={pine} />
      <Note x={180} y={95} size={21} color={cream}>继续订阅</Note>
      <Note x={180} y={139} size={14} color="#836d51">设置 › 账户 › 更多 › 取消订阅</Note>
    </> : <>
      <Note x={180} y={78} size={16}>取消后可用至本月末</Note>
      <rect x={49} y={98} width={121} height={42} rx={7} fill="#d6e6cd" />
      <rect x={190} y={98} width={121} height={42} rx={7} fill="#d6e6cd" />
      <Note x={109} y={126} size={17}>继续订阅</Note>
      <Note x={251} y={126} size={17}>取消订阅</Note>
    </>}
  </g>
}

export default {
  'society-drive': Drives, 'society-square': Plaza, 'society-lantern': Harbor,
  'society-map': FieldMap, 'society-voices': Voices, 'society-device': Device,
  'society-world': World, 'society-locale': Locale, 'society-bell': Bell,
  'society-match': Matches, 'society-privacy': Privacy, 'society-box': Prize, 'society-renew': Renewal,
}
