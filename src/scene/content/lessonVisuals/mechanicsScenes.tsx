type Choice = { index: number }

export function Bot({ x, y, coat = '#50a28c', size = 1 }: {
  x: number; y: number; coat?: string; size?: number
}) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <path d="M-12-17v12h8v-9m10 0v9h8v-11" fill="#aa7650"/>
    <path d="M-16-1q-1-8 10-6l3 6Zm20 0q0-8 10-6l3 6Z" fill="#41635b"/>
    <rect x="-14" y="-27" width="28" height="17" rx="5" fill={coat}/>
    <path d="M-15-22q-8 4-7 12h6l3-8m27-3 7-5 3 5-9 6" fill="#f9d87c"/>
    <rect x="-5" y="-19" width="10" height="5" rx="2" fill="#ffe9b2" strokeWidth="1.4"/>
    <path d="M0-48v-7" />
    <circle cy="-56" r="4" fill="#e4a347"/>
    <rect x="-21" y="-49" width="42" height="27" rx="9" fill="#ffeabd"/>
    <rect x="-13" y="-43" width="30" height="15" rx="6" fill="#304f48"/>
    <path d="M-5-38v5m13-5v5" stroke="#d1f7d1" strokeWidth="3"/>
    <path d="M-14-45h6" stroke="#fffef1"/>
  </g>
}

function Keycap({ x, y, name, active }: { x: number; y: number; name: string; active: boolean }) {
  return <g transform={`translate(${x} ${y})`}>
    <rect width="52" height="39" rx="7" fill={active ? '#af6733' : '#b7b09c'}/>
    <rect width="52" height="32" rx="7" fill={active ? '#f7c660' : '#fff3d5'}/>
    <path d="M8 5h36" stroke="#fff8d9" strokeWidth="2"/>
    <text x="26" y="23" textAnchor="middle" fill="#293c35" stroke="none" fontSize="16" fontWeight="bold">{name}</text>
    {active && <path d="m61 12 7 5-7 5" stroke="#b16b24" strokeWidth="4"/>}
  </g>
}

function Ground({ x, y, width }: { x: number; y: number; width: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <rect width={width} height="29" rx="6" fill="#ca8c55"/>
    <path d={`M3 17h${width - 6}v6q0 4-4 4H7q-4 0-4-4Z`} fill="#a46944" stroke="none"/>
    {Array.from({ length: Math.floor(width / 27) }, (_, i) => <path key={i} stroke="#794531" strokeWidth="1.6" d={`M${10 + i * 26} 17l4 3 5-4`}/>)}
    <rect x="-2" y="-2" width={width + 4} height="13" rx="5" fill="#78a170"/>
    <path d={`M5 2h${width - 10}`} stroke="#b9ce7d"/>
  </g>
}

export function Jump({ index }: Choice) {
  const twice = index === 2
  return <g>
    <ellipse cx="212" cy="158" rx="132" ry="8" fill="#af905a" opacity=".16" stroke="none"/>
    <Keycap x={10} y={40} name="空格" active={index === 0}/>
    <Keycap x={10} y={93} name="J" active={index > 0}/>
    <Ground x={86} y={131} width={255}/>
    <path d="m315 128 6-13 2 8 10-10-3 15M97 129l-3-10 10 5 4-9 4 14" fill="#85ac64"/>
    {index >= 0 && <g stroke={twice ? '#a8a797' : '#397966'} strokeDasharray="5 6" strokeWidth="3">
      <path d="M111 126Q181 40 252 126"/>
    </g>}
    {twice && <g>
      <path stroke="#397966" strokeWidth="3" strokeDasharray="5 6" d="M111 126Q146 83 181 83Q255 24 319 127"/>
      <path d="m161 88 14-1-4-10 12 7 11-8-3 11 14 2-13 5-1 9-10-6-11 4 3-8Z" fill="#e9ad43" stroke="#ab6732"/>
      <path d="m235 32-14 8m11 3-8 5" stroke="#bd7341"/>
    </g>}
    <ellipse cx={index < 0 ? 113 : twice ? 246 : 181} cy="129" rx="20" ry="3" fill="#986c4a" opacity=".36" stroke="none"/>
    <Bot x={index < 0 ? 113 : twice ? 246 : 181} y={index < 0 ? 129 : twice ? 60 : 87} size={0.88}/>
    {index >= 0 && <path d={index === 0 ? 'M75 61q23 4 33 51' : 'M75 111q16 0 29 10'} stroke="#b16b24" strokeDasharray="3 5"/>}
  </g>
}

function Tomato({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <path d="M0-10C23-17 21 15 0 14S-22-16 0-10" fill="#db6746"/>
    <path d="m0-9-6-8 8 4 9-4-5 7 5 3-10-1-9 4 2-5-7-3Z" fill="#8ba456" strokeWidth="1.5"/>
    <path d="M-9-3q-2 3 0 5" stroke="#ffba84" strokeWidth="3"/>
  </g>
}

function Coin({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <circle r="20" cx="2" cy="3" fill="#c28233"/>
    <circle r="20" fill="#ffd477"/>
    <circle r="15" stroke="#cf8830"/>
    <path d="m0-11 3 7 7 1-5 5 2 7-7-4-7 4 2-7-5-5 7-1Z" fill="#f3a52b" stroke="#976127" strokeWidth="1.5"/>
  </g>
}

function Seeds({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${size}) rotate(-9)`}>
    <rect x="-33" y="-42" width="66" height="84" rx="3" fill="#f4cf87"/>
    <path d="M-33-39h66v15h-66Zm0 68h66v9h-66Z" fill="#689779"/>
    <path d="M-27-32H26" stroke="#f9e3ad" strokeDasharray="4 4"/>
    <Tomato x={0} y={5} size={1.35}/>
  </g>
}

function Sprout({ x, y }: {x: number; y: number}) {
  return <g transform={`translate(${x} ${y})`}>
    <path d="M0 0v-28" stroke="#44754e" strokeWidth="4"/>
    <path d="M0-21q-26 5-26-23Q1-41 0-21Zm0-9q-3-23 25-27Q26-32 0-30Z" fill="#87ad5c"/>
    <path d="m-16-4 6-4L4-7l9 6" stroke="#795138"/>
  </g>
}

export function Farm({ index, round = 0 }: Choice & { round?: number }) {
  const balance = round + Number(index < 0 || index === 3)
  return <g>
    <path d="M24 131Q50 91 102 107Q169 35 247 99Q306 72 341 131Z" fill="#d9dfb4" stroke="none"/>
    <ellipse cx="180" cy="144" rx="155" ry="15" fill="#bc9868" opacity=".22" stroke="none"/>
    <path d="m65 133 6-17 5 9 11-16-3 23m194-4 8-17 4 8 14-11-6 20" fill="#8cb15c"/>
    {index < 0 && <>
      <Coin x={176} y={87} size={2.6}/>
      <path d="M100 54 87 47m18 42H78m170-37 17-9m-16 47 34-1" stroke="#c58334" strokeWidth={4}/>
    </>}
    <Coin x={21} y={22} size={0.62} />
    <text x={41} y={28} fill="#604321" stroke="none" fontSize={16} fontWeight="bold">{balance} 枚</text>
    {index === 0 && <>
      <Coin x={99} y={86} size={1.32}/>
      <path d="M142 82h40l-9-9m9 9-9 9" strokeWidth="3" stroke="#567654"/>
      <Seeds x={236} y={86} size={1.34}/>
    </>}
    {index === 1 && <>
      <path d="m58 124 46-18h159l39 18-22 23H74Z" fill="#aa6f49"/>
      <path d="m58 124 46-18h159l39 18-32 11H94Z" fill="#dba164"/>
      {[116, 175, 238].map(x => <Sprout key={x} x={x} y={122}/>)}
      <g transform="translate(273 30) rotate(-18)">
        <path d="M20 10q47-14 27 15L22 29" fill="#8dbaac"/>
        <path d="m-20 14-41-23-4 8 45 37h44V4h-44Z" fill="#549986"/>
        <ellipse cy="4" rx="22" ry="5" fill="#305f56"/>
        <path d="m-58-13-9 16" strokeWidth="6"/>
      </g>
      <path d="m199 45-4 7m13-2-4 7m-10 5-4 7m-2-20-5 5" stroke="#498aa1" strokeWidth="3"/>
    </>}
    {index === 2 && <>
      <path d="M114 87C110-4 250-4 246 87" strokeWidth="10"/>
      <path d="M114 87C110-4 250-4 246 87" stroke="#e4ae61" strokeWidth="5"/>
      {[145, 180, 215].map(x => <Tomato key={x} x={x} y={66} size={1.3}/>)}
      {[119, 159, 201, 241].map(x => <Tomato key={x} x={x} y={87} size={1.45}/>)}
      <path d="M93 90h174l-16 48q-71 18-142 0Z" fill="#c68647"/>
      <path d="M103 110q77 21 154 0m-149 17q72 22 144 0m-121-22 9 37m87-37-8 37m-62-34 3 35m42-35-3 35" stroke="#8b512b"/>
      <path d="M91 87q89 16 178 0v12q-89 16-178 0Z" fill="#efb35d"/>
    </>}
    {index === 3 && <>
      <Coin x={79} y={74} size={1.24}/><Coin x={113} y={105} size={1.24}/>
      <path d="M146 86h34l-9-9m9 9-9 9" stroke="#567654" strokeWidth="3"/>
      <Seeds x={221} y={84}/><Seeds x={266} y={96}/>
    </>}
  </g>
}

export function Retry({ index }: Choice) {
  const start = index === 0 ? 32 : 127
  const goal = index === 2 ? 208 : 282
  return <g>
    <path d="m8 125 76-74 28 28 68-64 65 80 43-41 65 71v36H8Z" fill="#dde4cf" stroke="none"/>
    <path d="m142 51 38-36 31 38-21-9-7 12-13-12Z" fill="#fffaf1" stroke="none"/>
    <path d="M10 143q46-23 69-10 31 18 83-5t85 0q43 19 103-6v33H10Z" fill="#b9d9d1" stroke="none"/>
    <path d="M170 140q7-5 15 0t15 0m10 9q7-5 15 0t15 0m10-16 14-1" stroke="#6faca0"/>
    <Ground x={10} y={103} width={135}/>
    <Ground x={goal} y={103} width={349-goal}/>
    <path d={`M${start} 99V31l29 9-29 12`} fill="#c95f45"/>
    <circle cx={start} cy="31" r="3" fill="#ffcf58"/>
    <path d={`M${start} 95H143Q${(goal + 144) / 2} 7 ${goal + 4} 95`} stroke="#356d59" strokeDasharray="4 6" strokeWidth="3"/>
    <Bot x={start - (index === 0 ? 10 : 11)} y={100} size={0.63}/>
    <path d={`M150 116H${goal - 4}M150 112v8m${goal-154} 0v-8`} stroke="#995329" strokeWidth="2"/>
    <path d="M296 101v-71l39 6-1 24-38-7Z" fill="#fcda7d"/>
    <path d="m304 42 7 7 13-9" stroke="#4c764d" strokeWidth="4"/>
  </g>
}

export function Water({ index }: Choice) {
  return <g>
    <ellipse cx="103" cy="147" rx="82" ry="9" fill="#d9c9a1" stroke="none"/>
    <g transform="translate(102 98) scale(1.46)"><Sprout x={0} y={0}/></g>
    <path d="m60 93 13 52q31 7 59 0l13-52Z" fill="#c76e49"/>
    <path d="M56 87h92v16H56Z" fill="#eeac69"/>
    <path d="M74 112h55m-47 23-3-15" stroke="#f4b67a"/>
    {index === 0 && <>
      <path d="M244 20c-4 32-45 55-45 83a45 45 0 0 0 90 0c0-26-42-56-45-83Z" fill="#68b7bd"/>
      <path d="M211 108q-3-12 10-27" stroke="#c0eeeb" strokeWidth="5"/>
      <path d="m226 103 13 12 26-29" stroke="#fffbe1" strokeWidth="7"/>
      <path d="M151 47v13m-6-6h12m147 12v15m-8-8h16" stroke="#c38425" strokeWidth="3"/>
    </>}
    {index === 1 && <>
      <path d="m230 87-30 67 25-8 11 15 10-34 13 34 10-19 25 8-32-67Z" fill="#d4784c"/>
      <Coin x={243} y={70} size={2.25}/>
      <path d="M186 41v16m-8-8h16m108 30v16m-8-8h16m-30-67v10m-5-5h10" stroke="#bf8025" strokeWidth="3"/>
    </>}
    {index === 2 && <>
      {[208, 291].map((x, i) => <g key={x}>
        <rect x={x-20} y="46" height="82" width="40" rx="4" fill={i ? '#e6af4f' : '#67a68c'}/>
        <text x={x} y="35" textAnchor="middle" fontSize="16" fontWeight="bold" fill="#293c35" stroke="none">3 次</text>
        <text x={x} y="152" textAnchor="middle" fontSize="14" fill="#293c35" stroke="none">{i ? '发奖后' : '发奖前'}</text>
      </g>)}
      <path d="M171 129h156"/>
    </>}
  </g>
}

export function Granary({ index }: Choice) {
  const production = [8, 5, 2][index]
  const total = index < 0 ? 20 : 20 + (production - 5) * 3
  return <g>
    <path d="M7 124q52-20 103 1 70-29 138 0 57-27 105 0l-27 9H22Z" fill="#ccd69f" stroke="none"/>
    <path d="m20 126 13-76h33l13 76Z" fill="#f8da9d"/>
    <path d="m23 55 26-26 29 26Z" fill="#ba6842"/>
    <path d="M42 126v-15a8 8 0 0 1 16 0v15Z" fill="#8e5941"/>
    <g transform={`translate(50 61) scale(.87) rotate(${index * 24}) translate(-50 -61)`}>
      {[30, 120, 210, 300].map(angle => <path key={angle} transform={`rotate(${angle} 50 61)`} d="M50 61V13H36v33h14" fill="#fff7d7"/>)}
      <circle cx="50" cy="61" r="7" fill="#bf7046"/>
    </g>
    <path d="M91 86h32l-8-8m8 8-8 8m124-8h32l-8-8m8 8-8 8" stroke="#507962" strokeWidth="3"/>
    <path d="M136 126V49l45-27 45 27v77Z" fill="#ba7849"/>
    <path d="M130 55l51-37 51 37-5 7-46-31-46 31Z" fill="#8b5641"/>
    <path d="M147 126V61h68v65Z" fill="#644b39"/>
    <rect x="148" y={125-total*2} width="66" height={total*2} fill={index === 2 ? '#ed9d46' : '#eed280'} stroke="none"/>
    {[1, 2, 3, 4, 5].map(n => <path key={n} d={`M148 ${125 - n*10}h10`} stroke="#fffae5"/>)}
    <path d="M161 85h54" stroke="#ffffeb" strokeDasharray="3 4"/>
    <path d="M281 125V77l29-22 29 22v48Z" fill="#f8dba3"/>
    <path d="m272 82 38-33 38 33-5 5-33-26-33 26Z" fill="#5a8d73"/>
    <path d="M303 125V99h14v26M286 86h10v9h-10Z" fill="#9e6943"/>
    <g stroke="none" fill="#293c35" fontSize="14" textAnchor="middle">
      <text x="50" y="156">每轮 +{production ?? '？'}</text>
      <text x="181" y="156" fontWeight="bold">{index < 0 ? '起始' : '三轮后'} {total} 袋</text>
      <text x="310" y="156">每轮 −5</text>
    </g>
  </g>
}

function Box({ x, y, size }: {x: number; y: number; size: number}) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <path d="m0-18 21 7v24L0 20l-21-7v-24Z" fill="#df9b54"/>
    <path d="m-21-11 21-7 21 7-21 7Z" fill="#ffda92"/>
    <path d="M0-4v24m-10-34 21 7V2" />
  </g>
}

export function Parcel({ index }: Choice) {
  if (index === 2) return <g>
    <ellipse cx="178" cy="158" rx="146" ry="8" fill="#d8c9a6" stroke="none"/>
    <Bot x={94} y={155} size={1.24}/>
    <Bot x={262} y={155} size={1.24} coat="#d58b59"/>
    <path d="M27 17h128v40H92L75 70l2-13H27Z" fill="#f8dba3"/>
    <path d="M203 17h126v40h-53l2 13-17-13h-58Z" fill="#c5e0cd"/>
    <g fill="#293c35" stroke="none" fontSize="16" textAnchor="middle">
      <text x="90" y="43">好紧张！</text><text x="265" y="43">真刺激！</text>
    </g>
    <Box x={178} y={136} size={1.1}/>
  </g>
  return <g>
    <path d="M49 133Q103 113 145 68L283 37M48 135l172-2" stroke="#ded4af" strokeWidth="22"/>
    <path d="M49 133Q103 113 145 68L283 37M48 135l172-2" stroke="#99865a" strokeDasharray="4 6"/>
    <Box x={289} y={45} size={1.62}/>
    <Box x={209} y={130} size={0.92}/>
    {index === 0 ? <>
      <Bot x={48} y={146}/>
      <circle cx="70" cy="43" r="32" fill="#fff2d4"/>
      <path d="M70 17a26 26 0 0 1 20 43" stroke="#d17a42" strokeWidth="5"/>
      <text x="70" y="50" fontSize="17" fontWeight="bold" textAnchor="middle" fill="#293c35" stroke="none">5 秒</text>
    </> : <>
      <Bot x={156} y={138}/>
      <path d="M36 133h84l-12-9m12 9-12 9" stroke="#3e7c68" strokeWidth="4"/>
      <path d="M211 93v10m-16-6 5 8m23-10-4 9" stroke="#bc782d" strokeWidth="3"/>
    </>}
  </g>
}
