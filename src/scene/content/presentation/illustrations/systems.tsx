import { Bot } from '../../lessonVisuals/mechanicsScenes'

type Frame = { index: number }

function River({ index }: Frame) {
  return <g>
    <path d="M7 102q13-68 70-51Q170-24 245 47q71-25 107 54Z" fill="#dae5ce" stroke="none"/>
    <circle cx="217" cy="44" r="22" fill="#fed784" stroke="none"/>
    <path d="M75 129q87-21 173 4l49 27H66Z" fill="#77b8b7" stroke="none"/>
    <path d="M128 146q15 7 30 0t30 0 30 0m-51 9h30" stroke="#fff8db" strokeWidth="3"/>
    <path d="M10 102h123l-8 58H23Zm219 0h121l-14 58H238Z" fill="#b48653"/>
    <path d="M8 96h130v15H8Zm216 0h125v15H224Z" fill="#95b76d"/>
    <path d="M288 96V22l40 14-40 17" fill="#d87749"/>
    <g transform={index === 0 ? 'translate(74 47)' : 'translate(155 83)'}>
      <rect width="49" height="49" fill="#ecb35f" rx="4" />
      <path d="M6 6h37v37H6Zm0 0 37 37m0-37L6 43" stroke="#976137" strokeWidth="4" />
    </g>
    <Bot x={[42,102,258][index]} y={96}/>
    <path d={['M123 63q43 0 52 34l-11-8m11 8 4-12','M167 70v-9m12 4V50m13 19 8-12','M109 86q72-114 124-15l-16-9m16 9 3-14'][index]} stroke="#316255" strokeWidth="3.5" strokeDasharray={index===2?'6 6':undefined}/>
  </g>
}

function Prize({ index }: Frame) {
  return <g>
    <ellipse cx="177" cy="151" rx="143" ry="10" fill="#c29e6c" stroke="none" opacity=".27"/>
    {index === 1 && <g>
      <circle cx="245" cy="95" r="56" fill="#d8a65e"/>
      <circle cx="245" cy="95" r="48" fill="#fff1cc" />
      <path d="M245 54v6m0 70v6m-41-41h6m70 0h6M245 71v24l21 12" strokeWidth="5"/>
      <path d="M239 39V26h-6V16h24v10h-6v13Z" fill="#47887b"/>
    </g>}
    {index === 2 && <>
      <path d="M52 63 180 12 306 63v85H52Z" fill="#d4b181"/>
      <path d="M52 63 180 121 306 63" fill="#836445"/>
    </>}
    <g transform={index === 1 ? 'translate(-68 8)' : 'translate(0 0)'}>
      <path d="m124 22 34 1 33 55-22 19Z" fill="#bd6743"/>
      <path d="M202 22h34l-48 72-20-16Z" fill="#54997e"/>
      <circle cx="180" cy="100" r="44" fill="#da9237"/>
      <circle cx="180" cy="97" r="39" fill="#ffce68"/>
      <path d="m180 70 8 18 20 1-14 15 3 19-17-9-18 9 4-19-14-15 19-1Z" fill="#e49935" stroke="#9d5d2c"/>
    </g>
    {index===0 && <path d="M110 55 96 41m6 45H74m40 32-16 10M251 55l14-14m-6 45h28m-40 32 16 10" stroke="#c47a2c" strokeWidth="5"/>}
    {index===2 && <path d="M52 63 180 124 306 63v85H52Zm0 85 94-44m160 44-94-44" fill="#f5d8a2"/>}
  </g>
}

function Tree({ index }: Frame) {
  const nodes = [[54,90,'跳跃'],[175,43,'滑翔'],[175,137,'攀爬'],[306,43,'飞行'],[306,137,'翻越']] as const
  return <g>
    <path d="M88 90h19V43h33M107 90v47h33M210 43h60m-60 94h60" stroke="#bba78b" strokeWidth="4" strokeDasharray="4 6"/>
    {index!==0 && <path d={index===1?'M88 90h19V43h33':'M88 90h19v47h33'} strokeWidth="5" stroke="#368673"/>}
    {nodes.map(([x,y,name],i)=>{
      const active = i===0 || i===index
      return <g key={name} transform={`translate(${x} ${y})`}>
        <circle r="38" fill={active?'#ffcc6e':'#f5e7c9'} stroke={active?'#386454':'#a08b6b'} strokeWidth="3"/>
        {active ? <path d="m-13-11 10 8 18-17" stroke="#326453" strokeWidth="5"/>
          : i>=3 ? <path d="M-12-15h24V1h-24Zm5-1v-4a7 7 0 0 1 14 0v4" fill="#c5a270"/>
          : <path d="M0-22v22m-11-11h22" stroke="#98602a" strokeWidth="4"/>}
        <text y="21" textAnchor="middle" fill="#493d30" stroke="none" fontSize="17" fontWeight="600">{name}</text>
      </g>
    })}
  </g>
}

export default { 'system-river': River, 'system-prize': Prize, 'system-tree': Tree }
