import type { LessonVisual } from './types'

type State = { index: number }

function Numbered({ x, y, value, color = '#293c35', size = 16 }: {
  x: number; y: number; value: number | string; color?: string; size?: number
}) {
  return <text x={x} y={y} textAnchor="middle" fill={color} stroke="none" fontWeight={700} fontSize={size}>{value}</text>
}

function Grain({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse cy="20" rx="22" ry="4" stroke="none" fill="#623f2829" />
    <path d="M-8-11-13-23l8 2 5-3 5 3 8-2-6 12Q23 2 17 16Q11 23-15 19Q-23 9-8-11Z" fill="#efb55b" />
    <path d="M6-7Q15 5 12 13L-9 17H14Q21 7 6-7" fill="#c5883b" stroke="none" />
    <path d="M-9-8H9M0 13V-3m-5 3 5 5 5-5M-5 6l5 4 5-4" stroke="#78512c" />
  </g>
}

function Pine({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M-5 0v-24H5V0Z" fill="#b17641" />
    <path d="M0-80-19-52h7L-25-30h10L-29-11H29L15-30h10L12-52h7Z" fill="#699e72" />
    <path d="M0-75v62h25L11-32h10L8-54h7Z" fill="#417861" stroke="none" />
    <path d="M-17-29h10m9-21h9" />
  </g>
}

function Woodland() {
  return <g>
    <path d="M14 130Q30 13 133 28T260 42Q338 53 346 135Z" fill="#d4e7dd" stroke="none" />
    <circle cx="72" cy="53" r="24" fill="#f6cd74" stroke="none" />
    <path d="M20 117 79 65 110 96 196 18 288 102 314 78 343 125Z" fill="#9bb8a3" stroke="none" />
    <path d="M156 54 196 18 237 55 205 44 197 55 183 44Z" fill="#fff6dc" stroke="none" />
    <ellipse cx="180" cy="134" rx="172" ry="25" fill="#bcd49a" stroke="none" />
    <Pine x={42} y={141} /><Pine x={89} y={128} scale={0.66} />
    <Pine x={310} y={127} scale={1.1} /><Pine x={275} y={119} scale={0.72} />
  </g>
}

function Pot({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d="M-24 32 24 22l2 7-47 10Zm0-10L25 33l-3 6-49-10Z" fill="#b77349" />
    <path d="M-11 30Q-18 21-7 11l3 8 7-14Q18 22 10 30Z" fill="#f39b39" />
    <path d="M-29-9H29M-24-9Q-25 17 0 18T24-9Z" fill="#436061" />
    <ellipse cy="-9" rx="25" ry="6" fill="#f7c567" />
    <path d="M-15-24q5-4 0-10t0-11M1-21q7-6 0-12t2-17m12 26q5-4 0-11" stroke="#805c44" strokeWidth="3" />
    <path d="M-18 0q2 7 9 9" stroke="#98baae" />
  </g>
}

function Arrow({ x, y, color = '#487961' }: { x: number; y: number; color?: string }) {
  return <path d={`M${x - 14} ${y}h28m-8-7 8 7-8 7`} stroke={color} strokeWidth="3" />
}

function DiagnosisScene({ index }: State) {
  if (index === 2) return <g>
    <path d="M42 24v118H327" stroke="#887567" />
    <path d="M58 62 142 42 224 119 307 99V141H58Z" fill="#bcd9b7" stroke="none" />
    <path d="m58 62 84-20 82 77 83-20" strokeWidth="4" stroke="#408673" />
    {[6, 7, 3, 4].map((value, i) => {
      const x = [58, 142, 224, 307][i], y = [62, 42, 119, 99][i]
      return <g key={x}>
        <circle cx={x} cy={y} r="6" fill={i === 2 ? '#eeac53' : '#fff9e5'} />
        <Numbered x={x} y={y - 14} value={value} size={20} />
        <Numbered x={x} y={164} value={['起始', '采集', '建设', '采集'][i]} size={14} />
      </g>
    })}
    <Grain x={290} y={42} scale={0.8} />
  </g>
  return <g>
    <Woodland />
    <g transform="translate(133 82)">
      <path d="M-54 4 2-52 50 8 77 34 47 61H-58Z" fill="#e5a045" />
      <path d="M-54 4 2-52 20-45 77 34 47 61 4-27-39 17Z" fill="#f8cb75" />
      <path d="M-29 45 3-22 35 45Z" fill="#785238" />
      <path d="m-60 45 9-7m98 9 18-9" />
    </g>
    {index === 0 ? <>
      {[0, 1, 2].map(i => <Grain key={i} x={204 + 40 * i} y={127 - i * 4} />)}
      <Numbered x={232} y={81} size={30} value="+3" />
      <path d="M206 81 198 72m56 6 10-11" stroke="#af612a" strokeWidth="3" />
    </> : <>
      <Grain x={99} y={131} scale={0.85} /><Grain x={132} y={133} scale={0.85} />
      <Arrow x={182} y={123} color="#a04b34" />
      <Pot x={244} y={112} />
      <Numbered x={186} y={91} size={29} value="−2" color="#993f2d" />
    </>}
  </g>
}

function ConceptScene({ index }: State) {
  return <g>
    <Woodland />
    {index === 0 ? <>
      <path d="M155 74Q113 74 110 44h30m65 30q42 0 45-30h-30" stroke="#bd8431" strokeWidth="9" />
      <path d="M134 28h92q-4 64-38 71v18h20v14h-56v-14h20V99q-34-7-38-71Z" fill="#e7a440" />
      <path d="M133 23h94v11h-94Z" fill="#fdd980" />
      <path d="M180 44l6 13 15 2-11 10 3 14-13-7-13 7 3-14-11-10 15-2Z" fill="#fff1ae" />
      <path d="m89 45-12-8m195 24 16-4m-34-23 8-10" stroke="#c3813a" strokeWidth="4" />
      <Numbered x={180} y={155} size={20} value="+100 分" />
    </> : <>
      {index === 2 ? <g>
        <path d="M85 79h131v52H85Z" fill="#bb7948" />
        <path d="M89 88H215M89 101H215M89 114H215" stroke="#785333" />
        <path d="M129 70h84l18 14h-93Z" fill="#bb6c3d" />
        <path d="M66 84 105 40h89l36 44Z" fill="#df8a52" />
        <path d="M75 83 105 50l30 33v48H75Z" fill="#f0bd71" />
        <path d="M93 131V96h25v35" fill="#855138" />
        <path d="M160 92h31v25h-31Zm15 0v25m-15-12h31" fill="#ffeb92" />
      </g> : <g>
        <path d="M118 99 145 49l32 50Zm62 0 28-71 28 71Z" fill="#458166" />
        <path d="M145 96v34m63-34v34" stroke="#8f5d34" strokeWidth="9" />
        <path d="M120 119h93v16h-93Z" fill="#bb7745" />
      </g>}
      {Array.from({ length: index === 1 ? 7 : 2 }, (_, i) =>
        <Grain key={i} x={54 + i * 29} y={145} scale={0.65} />)}
      <Pot x={287} y={115} />
      <Numbered x={index === 1 ? 123 : 116} y={index === 1 ? 27 : 26} value={index === 1 ? '6 ＋ 3 − 2 ＝ 7' : '6 − 2 − 2 ＝ 2'} size={18} />
    </>}
  </g>
}

function RuleScene({ index }: State) {
  const start = index === 2 ? 1 : 6
  const after = start + (index === 0 ? 3 : -2)
  return <g>
    {[start, after, after < 0 ? null : after - 2].map((value, i) => <g key={i} transform={`translate(${57 + i * 123} 0)`}>
      <Numbered x={0} y={23} size={15} value={['初始', index === 0 ? '采集 +3' : '建设 −2', after < 0 ? '停止结算' : '消耗 −2'][i]} />
      {value === null ? <>
        <circle cy="84" r="30" fill="#f1dec1" /><path d="m-12 72 24 24M12 72l-24 24" stroke="#a4472c" strokeWidth="5" />
      </> : <>
        {Array.from({ length: Math.max(0, value) }, (_, n) => (
          <Grain key={n} x={(n % 3 - 1) * 26} y={102 - Math.floor(n / 3) * 29} scale={0.62} />
        ))}
        <path d="M-43 110h86l-5 18h-76Z" fill="#bd884e" />
        <path d="M-46 105h92v8h-92Z" fill="#edbe79" />
        {value < 0 && <path d="M0 43 30 96H-30Z M0 61v17m0 7v2" fill="#f5b165" strokeWidth="3" />}
        <Numbered x={0} y={156} size={20} color={value < 0 ? '#a4472c' : '#293c35'} value={value < 0 ? '−1 失败' : value} />
      </>}
    </g>)}
    <Arrow x={118} y={79} />
    {after >= 0 && <Arrow x={242} y={79} />}
  </g>
}

function PrototypeScene({ index }: State) {
  if (index === 0) return <g>
    <g transform="rotate(-6 172 86)">
      <path d="M59 26h246v132H59Z" fill="#d7c3a4" stroke="none" />
      <path d="M52 19h246v132H52Z" fill="#fff9eb" />
      {[49, 82, 115].map(y => <path key={y} d={`M65 ${y}h215`} stroke="#ddc9ae" strokeWidth="1.5" />)}
      {Array.from({ length: 6 }, (_, i) => <g key={i} transform={`translate(${82 + i % 3 * 41} ${61 + Math.floor(i / 3) * 47})`}>
        <circle cy={4} r="16" fill="#b17739" /><circle r="16" fill="#f6c766" /><path d="M0 9V-9M-6-6 0 0l6-6M-6 1 0 7l6-6" />
      </g>)}
      <path d="M201 49h73v24h-73ZM201 90h73v24h-73Z" fill="#dce9ce" />
      <Numbered x={237} y={66} value="采集 +3" size={14} /><Numbered x={237} y={107} value="建设 −2" size={14} />
    </g>
    <g transform="rotate(24 302 93)">
      <path d="M296 26h14v110l-7 18-7-18Z" fill="#e6a044" />
      <path d="M296 26h14v16h-14Z" fill="#dc7c63" /><path d="M296 136h14l-7 18Z" fill="#f8dfbf" />
    </g>
  </g>
  if (index === 1) return <g>
    <path d="M22 105 152 31 337 97 213 167Z" fill="#dbe3d9" />
    {[[88, 98, 33], [160, 66, 27], [243, 85, 47], [199, 138, 25]].map(([x, y, h]) =>
      <g key={x} transform={`translate(${x} ${y})`}>
        <path d={`M-36 0v-${h}l36 14v${h}Z`} fill="#c6d0cd" />
        <path d={`M0 14v-${h}l36-14v${h}Z`} fill="#98a7a5" />
        <path d={`M-36 -${h}l36-14 36 14-36 14Z`} fill="#fffcec" />
      </g>)}
    <path d="M57 113Q137 153 140 100T202 111Q229 161 289 102" stroke="#b75635" strokeWidth="4" strokeDasharray="7 7" />
    <path d="M274 103l16-4-6 15" stroke="#b75635" strokeWidth="4" />
  </g>
  return <g>
    <path d="M111 99v33M248 99v33M95 149L62 168m199-19 34 19" strokeWidth="5" />
    <rect x="49" y="12" width="262" height="126" rx="12" fill="#537469" />
    <rect x="60" y="23" width="240" height="101" rx="6" fill="#e3f0e0" />
    <path d="M61 93h70v30H61Zm168-9h70v39h-70Z" fill="#d19b56" />
    <path d="M114 84Q175-12 246 77" strokeDasharray="4 6" stroke="#478875" strokeWidth="3" />
    <circle cx="176" cy="36" r="12" fill="#eeb44f" /><path d="M174 34h1m7 0h1m-8 7h5" />
    <path d="M128 143h104l33 16H95Z" fill="#f8e7c4" />
    <path d="M133 150h96m-79 4h60" stroke="#8b7050" />
  </g>
}

function TestScene({ index }: State) {
  return <g>
    {[0, 1, 2].map(i => {
      const unsure = index === 1 && i !== 0
      return <g key={i} transform={`translate(${63 + 117 * i} 0)`}>
        <ellipse cy="145" rx="49" ry="9" fill="#75594529" stroke="none" />
        <path d="M-37 142Q-39 108 0 109Q39 108 37 142Q0 155-37 142Z" fill={['#e7ab54', '#639886', '#cd7353'][i]} />
        <path d="M-28 91q-14-5-11 6t12 6M28 91q14-5 11 6t-12 6" fill="#f2c090" />
        <rect x="-30" y="64" width="60" height="58" rx="25" fill={['#efb884', '#c78858', '#f1cfa0'][i]} />
        <path d={[
          'M-30 96Q-46 59-11 58Q29 46 33 80L12 71Q6 86-23 80Z',
          'M-30 95Q-48 85-36 75Q-44 55-20 60Q-5 46 6 58Q26 45 31 65Q47 72 30 95L24 80Q3 87-21 79Z',
          'M-31 100Q-50 70-20 62Q20 37 33 83L16 76 5 84-5 74-24 86Z',
        ][i]} fill={i === 2 ? '#aa583b' : '#584238'} />
        <path d="M-12 93v3m24-3v3" strokeWidth="4" />
        <path d={unsure ? 'M-5 109q5-6 10 0' : 'M-6 105q6 7 12 0'} />
        <path d="M-36 11h72q7 0 7 7v20q0 7-7 7H6L-5 56l-3-11h-28q-7 0-7-7V18q0-7 7-7" fill={unsure ? '#f7d3b6' : '#e1ecd1'} />
        {index === 0 ? <path d="M-12 28l8 8L14 18" stroke="#387459" strokeWidth="5" /> :
          <Numbered x={0} y={34} value={index === 2 ? '5 + 3 − ?' : unsure ? '？' : '消耗 2'} />}
      </g>
    })}
  </g>
}

function RevisionScene({ index }: State) {
  const amounts = index === 0 ? [7] : index === 1 ? [6, 9, 7] : [5, 8, 0]
  return <g>
    <path d="M23 152h314" stroke="#897156" />
    {amounts.map((n, i) => {
      const x = amounts.length === 1 ? 180 : 64 + i * 115
      return <g key={i}>
        <rect x={x - 33} y="25" width="66" height="126" rx="8" fill="#f2e6cf" />
        {Array.from({ length: n }, (_, j) => <rect key={j} x={x - 27} y={136 - j * 12} width="54" height="9" rx="2"
          fill={i === 1 && j >= amounts[0] ? '#e3a449' : '#639b7d'} strokeWidth="1.25" />)}
        {i === 2 && <g stroke="#b3593e" strokeDasharray="3 4">
          {[0, 1].map(j => <rect key={j} x={x - 27} y={136 - (amounts[1] - j - 1) * 12} width="54" height="9" rx="2" />)}
        </g>}
        {i > 0 && <>
          <Numbered x={x - 58} y={70} value={i === 1 ? '+3' : '−2'} />
          <Arrow x={x - 58} y={86} />
        </>}
        <Numbered x={x} y={n ? 171 : 104} size={n ? 16 : 30} value={n || '？'} />
      </g>
    })}
    {index === 0 && <><Grain x={92} y={125} scale={1.2} /><Pot x={264} y={112} /><Numbered value="？" x={261} y={47} size={31} /></>}
  </g>
}

export const camp: LessonVisual[] = [
  {
    id: 'C05-L01', question: '明明采了三袋粮，怎么只多了一袋？',
    headers: ['设计起点', '新手的营地任务'],
    rows: [['需求', '提前安排好三轮口粮'], ['问题', '只看采集，漏算每轮消耗'], ['目标', '预测三轮库存，解释变化'], ['约束', '一节课内，用纸片演示']],
    options: [
      { label: '看采集', row: 0, feedback: '新手想知道粮够不够，只看见多了 3 袋。' },
      { label: '查去向', row: 1, feedback: '居民吃掉 2 袋，这一轮实际只多了 1 袋。' },
      { label: '推演三轮', row: 2, feedback: '让新手预测先采集、再建设、再采集后的库存。' },
    ],
    takeaway: '先看谁在哪一步遇到困难，再把需求写成可以验证的目标。', Scene: DiagnosisScene,
  },
  {
    id: 'C05-L02', question: '同一片森林，怎样让玩家学会精打细算？',
    headers: ['概念要素', '营地经营方案'],
    rows: [['主题', '经营一座森林营地'], ['核心行动', '每轮选采集或建设'], ['体验目标', '权衡发展和口粮储备'], ['设计支柱', '每次选择都说明粮食去向']],
    options: [
      { label: '只加分', row: 0, feedback: '换上森林背景，得分仍看不出粮食够不够。' },
      { label: '去采集', row: 1, feedback: '初始 6 袋，采集后扣除口粮，剩 7 袋。' },
      { label: '建木屋', row: 2, feedback: '同样从 6 袋开始，建屋又用餐，只剩 2 袋。' },
    ],
    takeaway: '用设计支柱做取舍。想让玩家看懂收支，就要让每次选择的后果可见。', Scene: ConceptScene,
  },
  {
    id: 'C05-L03', question: '粮食变成负数时，还要扣口粮吗？',
    headers: ['GDD 条目', '一页营地规则'],
    rows: [['目标', '新手能解释三轮收支'], ['输入与状态', '初始 6，采集 +3 或建设 −2'], ['更新顺序', '先结算行动，再扣口粮 2'], ['结束条件', '任一步低于 0 即失败']],
    options: [
      { label: '采集', row: 1, feedback: '从 6 加到 9，扣完口粮剩 7。' },
      { label: '建设', row: 2, feedback: '从 6 扣到 4，再扣居民口粮，剩 2。' },
      { label: '仅剩一袋', row: 3, feedback: '建设后库存已为负，立刻结束，不再扣粮。' },
    ],
    takeaway: '写明规则的条件、结果和边界，改动后同步更新文档与测试。', Scene: RuleScene,
  },
  {
    id: 'C05-L04', question: '要试一套规则，得先画完整个游戏吗？',
    headers: ['原型', '先试什么'],
    rows: [['纸面', '用纸片推演资源分配'], ['白盒', '用简易体块检查路线'], ['可运行版本', '试跳跃时机与操作手感'], ['垂直切片', '看局部完整体验能否成立']],
    options: [
      { label: '试收支', row: 0, feedback: '摆好六枚粮食筹码，就能比较两种策略。' },
      { label: '试路线', row: 1, feedback: '用体块代替建筑，先看小路能不能走通。' },
      { label: '试跳跃', row: 2, feedback: '只有实际按键起跳，才能判断响应是否跟手。' },
    ],
    takeaway: '按问题选择保真度，用能验证核心假设的最小原型先试一轮。', Scene: PrototypeScene,
  },
  {
    id: 'C05-L05', question: '三人都过关，有几人能说清粮食去哪了？',
    headers: ['测试方式', '要收集的证据'],
    rows: [['功能测试', '程序有没有正确扣粮'], ['可用性测试', '能否独立找到采集按钮'], ['游玩测试', '怎样选择，如何解释收支'], ['迁移测试', '换个库存还能否算对']],
    options: [
      { label: '看完成率', row: 1, feedback: '模拟测试中三人都完成了任务。' },
      { label: '问原因', row: 2, feedback: '追问粮食去向，只有一人能解释居民消耗。' },
      { label: '换个起点', row: 3, feedback: '改为 5 袋起步，先让新手独立预测，再追问。' },
    ],
    takeaway: '通关只能说明任务完成。要检验理解，换个情境请玩家独立解释。', Scene: TestScene,
  },
  {
    id: 'C05-L06', question: '库存只显示一个数，玩家漏掉了哪一步？',
    headers: ['迭代记录', '保留规则，只改反馈'],
    rows: [['V1 观察', '新手漏算居民消耗'], ['V2 假设', '分步显示能帮助理解'], ['复测', '换起始值，比较预测与解释'], ['决策', '没有改善就重查原因']],
    options: [
      { label: '看 V1', row: 0, feedback: '只看到 7 袋，难以分辨中间的两次变化。' },
      { label: '改成 V2', row: 1, feedback: '分开显示采集与消耗，是否更好懂仍需复测。' },
      { label: '换题复测', row: 2, feedback: '两版都从 5 袋开始，比谁能解释最终的 6 袋。' },
    ],
    takeaway: '一次只改待验证的因素，记录证据和版本，小范围结果要谨慎推广。', Scene: RevisionScene,
  },
]
