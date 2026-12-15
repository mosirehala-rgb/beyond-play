// Registry IDs are shared by section anchors, search results, bookmarks and graph nodes.
// sourceId is only for matching the encyclopedia manuscript during import.
const knowledgeNodes = {
  KN005: {
    sourceId: 'G01-M01-005',
    title: '游戏的构成要素：玩家、规则、目标、行动与结果',
    category: '游戏基础认知 / 游戏本质与定义',
    keywords: ['游戏构成', '游戏要素', '形式元素', 'game elements', 'formal elements'],
    intro: '玩家在规则限定的范围内采取行动，尝试实现目标，并通过行动获得结果。这些关系构成了理解游戏结构的基础。',
    overview: '为了快速拆解一款游戏，初学者可以从玩家、规则、目标、行动与结果五个方面提问。这五个问题是本站的入门归纳。',
    elements: [
      ['玩家', '谁参与并作出选择？', '两名参与者'],
      ['规则', '哪些行为有效，如何判断其效果？', '同时出拳，按克制关系判断'],
      ['目标', '玩家希望实现什么？', '赢得这一轮'],
      ['行动', '玩家具体可以做什么？', '选择石头、剪刀或布'],
      ['结果', '行动经过规则处理后发生什么？', '胜、负或平局'],
    ],
    connection: '目标让行动有方向，规则限定行动，玩家的行动改变局势，结果让玩家知道发生了什么。以猜拳为例，胜利是游戏结果，屏幕提示和分数变化是表达结果的反馈。',
    framework: 'Fullerton 在《Game Design Workshop》中提出的形式元素框架还列出了程序、资源、冲突和边界。程序指活动的操作流程，资源指对玩家有价值的可管理对象，冲突是妨碍目标实现的因素，边界是有效活动的范围。入门问题里的「行动」与框架中的程序和规则有关。',
    example: '井字棋中，两名玩家轮流在空格落子，目标是率先连线。规则限定落子位置，一局可能以胜负或平局结束。如果每人最多能放三枚棋子，之后只能移动已有棋子，资源和程序的变化就会改变可用策略。',
  },
};
