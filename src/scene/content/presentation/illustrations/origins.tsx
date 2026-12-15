type Frame = { index: number }

function Green({ index }: Frame) {
  return <g>
    <path d="M16 119 54 60l25 25 44-58 63 63 33-31 63 56Z" fill="#b7c9a1" stroke="none"/>
    <path d="m104 53 19-26 23 24-19-4-8 9Z" fill="#fff9e4" stroke="none"/>
    <path d="M16 121Q163 54 333 104l10 23q-113 60-313 21Z" fill="#a9c77e"/>
    <path d="M27 137q46 13 100 10m85-3q56-4 108-24" stroke="#709355"/>
    <ellipse cx="280" cy="108" rx="21" ry="7" fill="#44543f"/>
    <path d="M280 109V19l47 14-47 12" fill="#cf653f"/>
    {index === 0 ? <>
      <path d="M62 115C100 28 213 24 266 88" stroke="#926435" strokeDasharray="6 7" strokeWidth="3"/>
      <path d="m249 83 17 5-4-15" stroke="#926435" strokeWidth="3"/>
      <circle cx="272" cy="98" r="11" fill="#fffae3"/>
    </> : <>
      <path d="M17 23 57 120l28-3-3 13H49L9 26Z" fill="#bd7741"/>
      <circle cx="102" cy="120" r="11" fill="#fffbea"/>
      <path d="M117 116Q208 43 269 100M119 122q76 18 131 3" stroke="#336655" strokeDasharray="5 6" strokeWidth="3"/>
      <path d="m257 100h13l-2-13m-28 32 10 6-8 10" stroke="#336655" strokeWidth="3"/>
    </>}
  </g>
}

function Stone({ index }: Frame) {
  return <g>
    <ellipse cx="179" cy="150" rx="150" ry="14" fill="#cfad7a" opacity=".27" stroke="none"/>
    {index === 1 ? <>
      <path d="M22 130 56 23h248l34 107v16H22Z" fill="#ad7440"/>
      <path d="M22 130 56 23h248l34 107Z" fill="#efc77e"/>
      <path d="M48 48h264M39 74h282M31 102h298M106 23 88 130m68-107-7 107m56-107 6 107m44-107 17 107" stroke="#996232"/>
      <path d="M59 114H179V61h94m-12-7 12 7-12 7" stroke="#3d765d" strokeDasharray="5 5" strokeWidth={4}/>
      {[[57,114],[177,61],[279,61],[245,115]].map(([x,y],i)=><g key={i}>
        <ellipse cx={x} cy={y} rx="17" ry="11" fill={i%2?'#335851':'#fff2bf'}/>
        <path d={`M${x-9} ${y-3}q5-6 13-4`} stroke="#fff5e8" strokeWidth="2"/>
      </g>)}
    </> : index === 2 ? <>
      <path d="M117 22q59-24 121 0l-25 33q88 87 6 99h-92q-69-14 12-99Z" fill="#bd8156"/>
      <path d="m144 31 8 25m50 2 15-33M133 75q-44 66 15 70h35" stroke="#dca36e" strokeWidth="7"/>
      <path d="M130 54q46 11 89 0M130 62q46 9 89 0m-3-2q72-44 42 9-7 11-42-9 36 26 45 56" stroke="#4f5e43" strokeWidth="5"/>
      <ellipse cx="175" cy="107" rx="28" ry="20" fill="#f5cb79"/><path d="m158 108 17-13 17 13-17 11Z" fill="#416e60"/>
    </> : <>
      <path d="M24 100Q128 58 320 92l13 42q-143 51-303 1Z" stroke="none" fill="#e6c798"/>
      <path d="M119 111q-9-28 30-67c42-42 89 27 86 63-2 37-106 38-116 4Z" fill="#66887c"/>
      <path d="M127 118q73 12 91-50 45 73-65 67Z" fill="#466960" stroke="none"/>
      <path d="M139 79q16-31 36-31" stroke="#b3cdad" strokeWidth="7"/>
      <path d="M57 104q15-13 27-3m173 20q21-7 35-4" stroke="#bb9163"/>
    </>}
  </g>
}

function Hands() {
  return <g>
    <path d="M9 64h66v71H9" fill="#639981"/>
    <path d="M349 64h-66v71h66" fill="#cc794a"/>
    <path d="M55 75h12q17-23 55-15l17 9q8 7 0 16 16 6 5 20 4 12-7 16-3 17-39 11l-43-8Z" fill="#e8a66a"/>
    <path d="m139 85-26-3q-18 26-27 4m58 19-25-5m18 21-16-6"/>
    <path d="M300 75h-25l-55-41q-18-9-20 7l36 39-52-14q-20 3-8 17l52 18-8 13q-1 20 30 21l50-12Z" fill="#f7c68c"/>
    <path d="M252 88q-37-13-28 15m35-1q-10 24-32 16"/>
    <path d="M162 19l4 23m16-26-7 18m-31-4 9 16" stroke="#c6832f" strokeWidth="4"/>
    <path d="M46 67v64m265-64v64" stroke="#fff3cd" strokeWidth="5"/>
  </g>
}

function Device({ index }: Frame) {
  return <g>
    <ellipse cx="180" cy="159" rx={index === 3 ? 136 : 105} ry="10" fill="#b29969" opacity=".2" stroke="none" />
    {index === 0 && <>
      <rect x="62" y="19" width="244" height="135" fill="#c5b398" rx="14"/>
      <rect x="77" y="29" width="147" height="115" fill="#65716a" rx="16"/>
      <circle cx="151" cy="86" r="51" fill="#2e4e46"/>
      <path d="M106 105h88m-43 0V82m-37 11q28-65 69 3" stroke="#98deb0" strokeWidth="3"/>
      <circle cx="125" cy="76" r="4" fill="#fff8b7" stroke="none"/>
      {[53,93].map(y=><circle key={y} cx="265" cy={y} r="14" fill="#726554"/>)}
      <path d="M265 53l-9-9m9 49 8-11m-27 44h38m-38 7h38" stroke="#ffeda9" strokeWidth="3"/>
    </>}
    {index === 1 && <>
      <path d="M109 10h145v22l-8 48 17 17-13 55H111l-11-55 17-17-8-48Z" fill="#a84f32"/>
      <path d="M110 33h143l-7 47H117Z" fill="#38594e"/>
      <path d="M117 80h129l17 17H100ZM109 10h145v22H109Z" fill="#f2bf60"/>
      <path d="M140 118h80v35h-80Z" fill="#714d36"/>
      <rect x="173" y="123" width="16" height="23" rx="3" fill="#e6984d"/>
      <path d="M181 127v9m-39-48V72m73 17h12" strokeWidth="4"/>
      <circle cx="142" cy="71" r="7" fill="#ce6747"/>
      <path d="m139 55 22 6 33-16 18 14m-71-38h79" stroke="#ffeba7" strokeWidth="4"/>
      <circle cx="179" cy="53" r="4" fill="#fff5c8" stroke="none"/>
    </>}
    {index === 2 && <>
      <path d="M124 134h111v21H124Z" fill="#a57549"/>
      <rect x="64" y="12" width="220" height="129" rx="14" fill="#c48a56"/>
      <rect x="76" y="23" width="161" height="105" rx="20" fill="#416259"/>
      <path d="m83 108 43-56 43 49 22-31 41 38Z" fill="#b4c586"/>
      <circle cx="172" cy="49" r="13" fill="#f8c362"/>
      <circle cx="260" cy="41" r="12" fill="#ffe7b4"/>
      <path d="M247 72h23m-23 9h23m-23 9h23" />
      <path d="M222 146q65 37 79-33" />
      <rect x="193" y="113" width="126" height="43" rx="7" fill="#f1d397"/>
      <path d="M209 134h24m-12-11v22" strokeWidth="7"/>
      <circle cx="288" cy="138" r="6" fill="#cb6145"/><circle cx="303" cy="130" r="6" fill="#cb6145"/>
    </>}
    {index === 3 && <g transform="rotate(-5 180 90)">
      <rect x="44" y="24" width="272" height="125" rx="30" fill="#519380"/>
      <rect x="97" y="30" width="166" height="111" rx="9" fill="#404e49"/>
      <rect x="107" y="39" width="146" height="92" rx="3" fill="#b7d3bc"/>
      <path d="m108 106 43-48 31 28 34-36 36 56v24H108Z" fill="#70996a"/>
      <circle cx="186" cy="60" r="13" fill="#ffe49a"/>
      <path d="M58 81h26M71 68v26" strokeWidth="8"/>
      <circle cx="280" cy="95" r="8" fill="#f4ae4e"/><circle cx="299" cy="77" r="8" fill="#df7a52"/>
    </g>}
    {index >= 4 && index <= 6 && <g transform="rotate(-7 178 90)">
      <rect x="126" y="9" width="101" height="150" rx="16" fill={index===4?'#627269':'#385c58'}/>
      <rect x="135" y="23" width="83" height={index===4?55:118} rx="5" fill={index===4?'#becd83':'#ffecbe'}/>
      {index === 4 ? <>
        <path d="M148 56h20V42h17v21h12" strokeWidth="5"/>
        {Array.from({length:12},(_,i)=><rect key={i} x={141+i%3*25} y={88+Math.floor(i/3)*15} width="19" height="9" rx="4" fill="#f6deb1"/>)}
      </> : index === 5 ? <>
        <path d="M144 112q26-88 60-49" stroke="#986337" strokeDasharray="3 5" strokeWidth="3"/>
        <circle cx="159" cy="83" r="18" fill="#e8a64a"/>
        <path d="M255 142q-27-4-42-18l-20-5q-14-9 5-15l-36-16q-15-10-1-15l51 17q34-25 57 29Z" fill="#e9ae74"/>
        <path d="m255 145 14-31 24 16-13 29Z" fill="#498273"/>
      </> : <>
        <path d="M136 64 217 98m-67 41 42-115m-54 86 78-65" stroke="#c1d1a4" strokeWidth="10"/>
        <path d="M178 103q-51-62 0-64 49 4 0 64Z" fill="#c7563d"/>
        <circle cx="178" cy="61" r="11" fill="#fff7dd"/>
        <ellipse cx="178" cy="108" rx="15" ry="4" fill="#bf865e"/>
      </>}
    </g>}
    {index===7 && <>
      <path d="M82 89Q82 14 180 14t98 75" stroke="#3e5048" strokeWidth="18"/>
      <path d="M74 62h211q15 0 15 30v27q0 27-25 27h-58l-37-24-36 24H81q-22 0-22-22V85q0-23 15-23Z" fill="#eed6a4"/>
      <rect x="80" y="73" width="199" height="50" rx="21" fill="#487069"/>
      <path d="m95 102 24-18m-6 26 26-18m89 9h30" stroke="#bcd6b4" strokeWidth="5"/>
    </>}
  </g>
}

export default { 'origin-green': Green, 'origin-stone': Stone, 'origin-hands': Hands, 'origin-device': Device }
