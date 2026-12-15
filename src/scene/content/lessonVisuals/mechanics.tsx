import type { LessonVisual } from './types'
import { Farm, Granary, Jump, Parcel, Retry, Water } from './mechanicsScenes'
import { Airship, Door, Expedition, Flow, Outing, Scores } from './mechanicsMind'

export const mechanics: LessonVisual[] = [
  {
    id: 'C02-L01', question: '换个按键，就能跳得更高吗？',
    headers: ['拆开一次跳跃', '看哪里变了'],
    rows: [['操作', '按空格键或 J 键'], ['机制', '角色跳跃'], ['规则', '能否在空中再跳一次'], ['状态', '在地面还是空中']],
    intro: { feedback: '机器人站在地面上，点一个按键试试。', row: 3 },
    options: [
      { label: '按空格', feedback: '从地面起跳，沿弧线落回地面。', row: 1, target: [8, 38, 56, 43] },
      { label: '换成 J 键', feedback: '手指换了位置，跳跃轨迹保持不变。', row: 0, target: [8, 91, 56, 43] },
      { label: '二段跳', feedback: '允许在空中再跳一次，角色就能跳得更高。', row: 2 },
    ],
    takeaway: '规则改变可行的行动和收益，玩家怎么选还取决于目标。',
    Scene: Jump,
  },
  {
    id: 'C02-L02', question: '卖掉最后一颗番茄，下一轮怎么开始？',
    headers: ['种植循环', '留下了什么'],
    rows: [['投入', '用金币换种子'], ['核心行动', '种下、浇水和照料'], ['短期反馈', '番茄成熟，可以收获'], ['长期成长', '用收入再播种、扩建农田']],
    intro: { row: 0, feedback: '手上只有 1 枚金币。试着赚到 3 枚。' },
    play({ index, round = 0 }, choice) {
      const next = (index + 1) % 4
      if (choice !== next) {
        const clues = ['先用金币买一袋种子。', '先把种子种下去。', '番茄熟了，先收进篮子吧。', '先卖掉手里的番茄换金币。']
        return { index, round, feedback: clues[next] }
      }
      if (choice === 3) {
        const reward = round === 0 ? '再种一轮吧。' : round === 1 ? '达成目标！' : '还能再播种。'
        return { index: choice, round: round + 1, feedback: `卖得 2 枚，现有 ${round + 2} 枚金币。${reward}` }
      }
      return { index: choice, round }
    },
    options: [
      { label: '买种子', feedback: '花掉 1 枚金币，换来一袋番茄种子。', row: 0 },
      { label: '种植', feedback: '播种后浇水，嫩芽冒出了地面。', row: 1 },
      { label: '收获', feedback: '把成熟的番茄装进篮子，准备出售。', row: 2 },
      { label: '卖番茄', feedback: '卖得 2 枚金币，可以再买种子，多种一块地。', row: 3 },
    ],
    takeaway: '上一轮的结果给下一轮创造条件，资源、信息和能力都能接起循环。',
    Scene: Farm,
  },
  {
    id: 'C02-L03', question: '不缩短悬崖间距，也能少走弯路吗？',
    headers: ['设计变量', '观察重点'],
    rows: [['挑战', '要跳过多宽的缺口'], ['失败成本', '失误后要重走多远'], ['难度', '这名玩家能否掌握跳法'], ['难度曲线', '练习、组合挑战与休息交替']],
    options: [
      { label: '从头重来', feedback: '掉下去后，还得从左侧红旗跑回崖边。', row: 1 },
      { label: '就近重试', feedback: '红旗移到崖边，重跑距离缩短，缺口没变。', row: 1 },
      { label: '移近对岸', feedback: '缺口变窄，这次改变了跳跃本身的要求。', row: 0 },
    ],
    takeaway: '分开调整挑战和失败成本，再观察不同熟练度的玩家如何应对。',
    Scene: Retry,
  },
  {
    id: 'C02-L04', question: '浇一次水拿一枚勋章，就会更常浇水吗？',
    headers: ['概念', '判断依据'],
    rows: [['反馈', '水滴亮起，确认浇水成功'], ['奖励', '玩家看重的结果'], ['强化', '某种后果让行为更常出现'], ['系统回路', '正反馈放大变化，负反馈抑制变化']],
    options: [
      { label: '浇水', feedback: '水滴亮起，玩家知道这次操作生效了。', row: 0 },
      { label: '发勋章', feedback: '喜欢收集的人可能把勋章当作奖励。', row: 1 },
      { label: '看下周', feedback: '两周各浇了 3 次，暂时看不出强化。', row: 2 },
    ],
    takeaway: '强化要看以后怎么做，反馈回路要看系统中的变化被放大还是抑制。',
    Scene: Water,
  },
  {
    id: 'C02-L05', question: '仓里有 20 袋粮，三轮后还剩多少？',
    headers: ['资源账本', '每轮怎么算'],
    rows: [['库存', '上一轮结余是下一轮起点'], ['净变化', '本轮产出减去本轮消耗'], ['消耗', '村庄每轮用掉 5 袋'], ['策略平衡', '还要比较选择的风险与用途']],
    intro: { feedback: '虚线是起始库存。选一种收成，看看三轮后的结余。', row: 0 },
    options: [
      { label: '丰收', feedback: '每轮收 8 袋、用 5 袋，三轮共多出 9 袋。', row: 1 },
      { label: '收支相抵', feedback: '每轮都收 5 袋，刚好抵掉村庄的消耗。', row: 2 },
      { label: '干旱', feedback: '每轮只收 2 袋，三轮后库存降到 11 袋。', row: 0 },
    ],
    takeaway: '顺着资源流追踪连锁变化，单看一个数值很难判断策略是否平衡。',
    Scene: Granary,
  },
  {
    id: 'C02-L06', question: '限时取件，玩家就一定会紧张吗？',
    headers: ['MDA', '限时取件'],
    rows: [['M 机制', '规则规定 5 秒内取一件包裹'], ['D 动态', '有人直奔最近的包裹'], ['A 体验', '可能紧张，也可能觉得刺激']],
    options: [
      { label: '看规则', feedback: '设计者设定倒计时，没规定选哪个包裹。', row: 0 },
      { label: '看走法', feedback: '为了赶时间，这位玩家放弃了远处的大包裹。', row: 1 },
      { label: '听玩家', feedback: '同样的时限，两位玩家的描述可能完全不同。', row: 2 },
    ],
    takeaway: '机制与玩家行动共同形成动态，实际感受还要向玩家求证。',
    Scene: Parcel,
  },
  {
    id: 'C03-L01', question: '来到同一座山，什么最吸引你？',
    headers: ['心理需求', '怎样支持'],
    rows: [['自主性', '可以自己选认同的路线'], ['胜任感', '能看到自己逐步掌握技巧'], ['关系感', '和伙伴互相帮助、分享发现']],
    options: [
      { label: '自选路线', feedback: '沿河或翻山由你决定，两条路各有风景。', row: 0 },
      { label: '练习登顶', feedback: '从第一处落脚点到山顶，进步看得见。', row: 1 },
      { label: '结伴扎营', feedback: '一起搭帐篷，完成共同目标，可能增进联系。', row: 2 },
    ],
    takeaway: '有人喜欢登山本身，有人想拿奖牌，两种动机也能同时存在。',
    Scene: Expedition,
  },
  {
    id: 'C03-L02', question: '只想开门，要先背下六个按键吗？',
    headers: ['认知过程', '在门前发生了什么'],
    rows: [['工作记忆', '暂时记住按键和用途'], ['注意', '优先看当前要用的提示'], ['心理模型', '预测同类门怎么打开'], ['元认知', '发现没弄懂，回看提示再试']],
    options: [
      { label: '显示全部', feedback: '六个按键一起出现，先找出哪个能开门。', row: 0 },
      { label: '只看当前', feedback: '靠近门才显示开门键，减少无关信息。', row: 1 },
      { label: '按 E 开门', feedback: '操作得到确认，下次遇到相似的门就有了预期。', row: 2, target: [11, 71, 86, 39] },
    ],
    takeaway: '分步提示能减轻记忆负担，把思考留给真正需要解决的问题。',
    Scene: Door,
  },
  {
    id: 'C03-L03', question: '同样错过降落点，两位玩家会怎么想？',
    headers: ['证据', '能说明什么'],
    rows: [['观察', '气球错过了降落点'], ['事件评价', '差一点成功，或损失太大'], ['自我报告', '玩家如何描述自己的感受']],
    options: [
      { label: '看降落', feedback: '只能看出错过了目标，还不知道玩家心情。', row: 0 },
      { label: '听练习者', feedback: '比上次更近，练习者可能把失败当作进步。', row: 1 },
      { label: '听闯关者', feedback: '要从头开始，这位玩家说自己很沮丧。', row: 2 },
    ],
    takeaway: '情绪与玩家怎样看待事件有关，设计意图和实际感受需要分开核对。',
    Scene: Airship,
  },
  {
    id: 'C03-L04', question: '平均都得 5 分，你会选哪一种？',
    headers: ['选择', '结果与概率'],
    rows: [['稳拿', '一定得 5 分'], ['冒险', '一半得 10 分，一半得 0 分'], ['期望值', '每种结果乘概率，再相加'], ['行为后果', '是否强化要看以后选得多不多']],
    intro: { feedback: '试试下方两种方案，看看分数会差多少。', row: 2 },
    play({ round = 0 }, index) {
      if (index === 2) return { index, round }
      const value = index === 0 ? 5 : Math.random() < 0.5 ? 10 : 0
      return { index, value, round: round + 1,
        feedback: `第 ${round + 1} 次得 ${value} 分。${index === 0 ? '每次都一样。' : '再试一次，结果可能改变。'}` }
    },
    options: [
      { label: '稳拿 5 分', feedback: '不管指针停在哪一半，都得到 5 分。', row: 0 },
      { label: '试试运气', feedback: '可能拿到双倍分数，也可能一分都没有。', row: 1 },
      { label: '比较平均', feedback: '10 × ½ ＋ 0 × ½ ＝ 5，每次的结果仍可能不同。', row: 2 },
    ],
    takeaway: '风险、目标和参考点都会影响选择，单次选择也无法定义一个人。',
    Scene: Scores,
  },
  {
    id: 'C03-L05', question: '同一个人，周一和周末想玩的一样吗？',
    headers: ['此刻的需求', '可提供的选择'],
    rows: [['时间有限', '短任务、随时暂停'], ['想和朋友玩', '可选的合作路线'], ['刚接触玩法', '分步提示，熟悉后可跳过']],
    options: [
      { label: '通勤途中', feedback: '快到站了，可以先存下进度，稍后再玩。', row: 0 },
      { label: '周末相约', feedback: '有朋友在场，这次想一起搭桥过河。', row: 1 },
      { label: '初次搭桥', feedback: '第一次来，先看提示，学会后自己动手。', row: 2 },
    ],
    takeaway: '巴特尔等人的分类有适用情境，具体需求要通过观察和访谈确认。',
    Scene: Outing,
  },
  {
    id: 'C03-L06', question: '同一位熟练玩家，再加多少挑战才合适？',
    headers: ['关卡要求', '可能出现的感受'],
    rows: [['低于技能', '重复熟悉动作，可能无聊'], ['适合技能', '目标明确、反馈及时，更易投入'], ['超出技能', '来不及应对，可能焦虑'], ['GameFlow', '检查设计条件，仍需玩家报告']],
    options: [
      { label: '重复旧关', feedback: '技能已经提高，旧关可能不再吸引人。', row: 0, target: [184, 106, 42, 42] },
      { label: '增加挑战', feedback: '可以尝试新难点，再问玩家是否感到投入。', row: 1, target: [184, 56, 42, 42] },
      { label: '难度骤增', feedback: '一下子增加多项要求，玩家可能应接不暇。', row: 2, target: [184, 4, 42, 42] },
    ],
    takeaway: '心流是高度专注、行动顺畅的体验，图中的匹配关系只提示可能性。',
    Scene: Flow,
  },
]
