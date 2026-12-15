# 《游戏之外》知识呈现 V2.0

## 全库更新

[知识资源库](http://127.0.0.1:4173/library) 的 317 条知识都保留原 ID、原书稿及关联关系。点开「深入阅读」即可同时查看英文名、摘要、完整正文、理论来源、原表格和文献，并能收藏来源。课程和图谱链接仍在折叠区外。演示状态仅保留在当前条目内，不影响已学标记、手账和课程解锁。

原有的挖矿实验继续使用 `diagram` 和 `experiment`。其余 316 条按知识内容选用 `feature`，以下各行可在预览服务运行时直接打开。

| 形式与数量 | 适用场景 | `feature` 的参数 |
| --- | --- | --- |
| [图解切换](http://127.0.0.1:4173/library#KN091) 46 条 | 保持对象，改变观察条件 | `explore` 的 `items` 每项为 [按钮，图，反馈] |
| [并排比较](http://127.0.0.1:4173/library#KN316) 34 条 | 同屏对照两个版本 | `pair` 的 `items` 每项为 [小标题，图，说明] |
| [逐项揭晓](http://127.0.0.1:4173/library#KN015) 35 条 | 先猜想，再核对证据 | `reveal` 的 `items` 每项为 [提示，解释] |
| [情境选择](http://127.0.0.1:4173/library#KN128) 59 条 | 比较决策的后果 | `choice` 的 `options` 每项为 [选项，结果，可选结果图]，有明确优选时才给 `answer` |
| [分类游戏](http://127.0.0.1:4173/library#KN033) 38 条 | 在 125 个情境中辨别相近概念 | `sort` 给出类别 `labels` 和 `rounds`，每轮为 [题干，类别序号，理由] |
| [对照表](http://127.0.0.1:4173/library#KN280) 52 条 | 区分概念、证据或条件 | `table` 的 `headers` 为 2 或 3 列，`rows` 每行与列数对齐 |
| [过程与时间轴](http://127.0.0.1:4173/library#KN016) 29 条 | 阶段变化、历史节点、因果推演 | `trail` 的 `steps` 每项为 [阶段，说明，可选插图] |
| [条形图](http://127.0.0.1:4173/library#KN220) 15 条 | 观察数量、比例和变化 | `bars` 给出图注 `caption`、单位 `unit`、数值对 `values` 和可选刻度上限 `max` |
| [专门实验](http://127.0.0.1:4173/library#KN086) 8 条 | 需要改变数值、运行多轮或作答 | `lab` 用 `model` 选择已实现的实验 |

## 新增条目

在 [presentations](../src/content/presentations/) 目录中按主题维护 JSON 数组。下例节选自现有配置，不能用相同 ID 重复导入。

```json
{
  "id": "KN009",
  "question": "一块小石子，什么时候变成了棋子？",
  "feature": {
    "kind": "trail",
    "steps": [
      ["开局前", "桌上的石子，随手就能拿走。", "origin-stone:0"],
      ["对局中", "约好轮流移动，它代表你的位置。", "origin-stone:1"],
      ["散场后", "棋子收回袋里，胜负仍留在记忆中。", "origin-stone:2"]
    ]
  },
  "takeaway": "魔法圈是参与者共同承认的情境边界，约定让普通物品有了游戏里的意义。",
  "collapseBody": true
}
```

插图键由场景名和画面序号组成，序号从 0 开始。例如 `origin-stone:1` 表示石子图组的第二幅，`C01-L02:-1` 可引用原有课件的起始棋盘。序号 -1 仅适用于有起始状态的课件。场景切换只复用 SVG 绘图，不运行课程或解锁课程。选择、分类、对照表、过程、逐项揭晓均可用 `art` 指定一张配图。过程图既可以共用一张图，也可以为每一步分别指定图。

1. 用 [config.ts](../src/scene/content/presentation/config.ts) 的 `getPresentation(node.id)` 取配置。[KnowledgePresentation](../src/scene/content/presentation/KnowledgePresentation.tsx) 接收 `config`，内部会把 `feature` 传给 [KnowledgeFeature](../src/scene/content/presentation/KnowledgeFeature.tsx)。原文和来源仍从原有节点读取。
2. 如需新图，在 [illustrations](../src/scene/content/presentation/illustrations/) 增加 TSX 文件，默认导出以唯一场景名为键的绘图组件映射。组件根据 `index` 绘制 360 × 180 画布内的 SVG 内容。依赖图形才能作答的题目还应在 [Illustration](../src/scene/content/presentation/Illustration.tsx) 注册读屏描述。
3. [MechanicsLab](../src/scene/content/presentation/MechanicsLab.tsx) 已有升级 `level`、效果计算 `balance`、概率抽样 `dice`、数值曲线 `growth`、库存 `stock`、开门延迟 `feedback`、分差反馈 `race`、工作记忆 `memory`。新增行为时同步更新类型和校验。新知识暂时缺少配置时仍显示原版全文。
4. 执行 `node scripts/check-content.mjs` 检查数据结构及答案序号，执行 `node --experimental-strip-types --test scripts/knowledge-visuals.test.mjs scripts/lesson-visuals.test.mjs scripts/mining.test.mjs` 检查覆盖和绘制，再做类型检查及构建。

## 全库验证记录

在同样的浏览器初始状态下，统计新增的 316 条知识页默认可见文字，包含标题、操作和关联链接，排除空白及折叠正文。总量从 604,518 降至 67,105 个字符。逐条比对全库 317 条的摘要、原文各节、参考来源及跳转链接，并用独立测试档案检查收藏、已学、来源收藏和相关页面。文字量只说明阅读负担的变化，理解程度需要另做用户测试。

## 初版试点

试点使用资源库已有的 [KN035「玩法循环（Core Loop）」](http://127.0.0.1:4173/library#KN035)。在项目根目录运行 `npm run dev` 后，也可以在终端显示的地址后加上 `/library#KN035`。在资源库输入「核心玩法循环」或「Core Gameplay Loop」都能找到同一条记录。

## 试点怎样讲清循环

「只想挖一块矿，怎么就玩了两小时？」四幅图用同一种青绿色矿石串起开采、装车、强化工具和发现新矿。箭头从新矿回到开采。窄屏下按左上、右上、右下、左下的顺序阅读。

| 操作 | 矿石 | 工具等级 | 升级次数 | 图解与反馈 |
| --- | ---: | ---: | ---: | --- |
| 初始或重置 | 0 | 1 | 0 | 提示从挖矿开始 |
| 挖矿 3 次 | 3 | 1 | 0 | 矿车显示本次增量，升级按钮可用 |
| 升级工具 | 0 | 2 | 1 | 高亮新矿，下一次能挖 2 块，再次升级需要 6 块 |
| 再挖一次 | 2 | 2 | 1 | 高亮回到矿车，同样一次采矿，产量从 1 块变成 2 块 |

下一次挖矿仍是同一个动作，上一轮的结果却改变了这次能得到什么。实验中的数值只服务于教学，不代表《我的世界》的实际配方或数值。升级是这个例子中的一种反馈，其他游戏也可以通过信息、技能练习或局面变化形成循环。

## 接入方式

[LibraryScreen.tsx](../src/scene/content/LibraryScreen.tsx) 先按已有知识 ID 查配置。没有配置时沿用原版标题、摘要、正文、参考来源和相关链接。配置命中后，原摘要和各节正文作为子内容传入展示组件。下面的调用片段使用该文件已有的 `node`、`introduction` 和 `sections`。

```tsx
import { getPresentation } from './presentation/config'
import { KnowledgePresentation } from './presentation/KnowledgePresentation'

const presentation = getPresentation(node.id)

// 放在原阅读页的标题之后。未配置时，原摘要仍由页头显示。
{presentation ? (
  <KnowledgePresentation config={presentation}>
    {introduction}
    {sections}
    <References ids={node.sourceIds} inline />
  </KnowledgePresentation>
) : sections}
```

| 文件 | 用途 |
| --- | --- |
| [config.ts](../src/scene/content/presentation/config.ts) | 定义 `Presentation` 和 `Diagram`，通过 Vite 收集各批 JSON，以 ID 建索引 |
| [KnowledgePresentation.tsx](../src/scene/content/presentation/KnowledgePresentation.tsx) | 按配置组合问题、短解释、图解、实验、结论和深入阅读 |
| [KnowledgeDiagram.tsx](../src/scene/content/presentation/KnowledgeDiagram.tsx) | 使用 `<KnowledgeDiagram diagram={diagram} />` 独立展示。传入可选的 `highlight` 可标出当前步骤、起点与本轮增量 |
| [mining.ts](../src/scene/content/presentation/mining.ts) | 计算费用、可用操作、实际产量和状态变更 |
| [MiningExperiment.tsx](../src/scene/content/presentation/MiningExperiment.tsx) | 使用 `<MiningExperiment rules={rules} diagram={diagram} />` 联动图解。省略 `diagram` 也能操作。实验只使用组件本地状态 |
| [presentation.css](../src/scene/content/presentation/presentation.css) | 由 [FocusContent.tsx](../src/scene/content/FocusContent.tsx) 在原阅读样式后加载，适配投影宽度、窄屏和减少动态效果设置 |

正文、理论溯源、表格仍由 `RichText` 和 `ContentBlocks` 渲染。`References` 在深入阅读内显示与文中编号对应的 S40、S50、S51、S18，并保留来源收藏。关联知识、关联课程、图谱和案例沿用原节点上的关系。KN035 在 [design.json](../src/content/design.json) 中仅增加了两个检索关键词，重新生成该教材文件时应保留这两个词。实验不会自动标记已学，也不会写入课程练习或手账。

## 配置格式

可直接查看[试点的完整 JSON](../src/content/presentations/gameplay.json)。每个批次文件是一个非空数组。下方为省略图解和实验的精简写法，用于说明字段组合。它与试点共用同一 ID，不能同时导入。

```json
[
  {
    "id": "KN035",
    "question": "只想挖一块矿，怎么就玩了两小时？",
    "explanation": "挖出的矿石能换来更好的工具，让你想去试试下一座矿洞。",
    "takeaway": "**行动 → 反馈 → 再行动** 这一轮的结果，会改变下一轮的选择。",
    "collapseBody": true
  }
]
```

| 字段 | 约定 |
| --- | --- |
| `id` | 必填，必须是已有知识 ID，每个 ID 在所有批次中只能出现一次 |
| `question`、`explanation`、`takeaway` | 分别可选，支持 `**加粗**`、`[[KN034]]` 和 `[[C02-L02]]` 等站内链接。图解已经讲清的内容可以不写 |
| `diagram` | 可选。包含 `layout`、整图的无障碍说明 `label` 和有序数组 `steps`。布局支持 `sequence` 顺序、`loop` 循环、`comparison` 并排对比 |
| `diagram.steps[]` | 2 至 4 项。每项必填唯一的 `key`、短标题 `title`、素材路径 `image`、替代文字 `alt`。可选 `caption` 标明概念角色 |
| `experiment` | 可选。当前支持 `{"type":"mining","costPerLevel":3,"maxLevel":20,"maxOre":10000}`。与图解联用时按顺序使用 `mine`、`ore`、`upgrade`、`explore` 四个键 |
| `collapseBody` | 可选布尔值。设为 `true` 时先收起原英文名、摘要、完整正文与参考文献，未设置则展开显示 |

每次采矿获得与当前等级相同数量的矿石，到库存上限时按实际增量计算。升级消耗 `costPerLevel × 当前等级`。三个参数都应为正整数，`maxLevel` 至少为 2，且库存上限要能容纳最后一次升级的费用。

## 批量改造方法

1. 从已有知识库选取 ID，按主题输出 UTF-8 JSON 数组到 `src/content/presentations/*.json`。可在一个文件中放多条，也可以分批添加新文件。正文、来源、课程和关联 ID 继续留在原教材中。
2. 把 SVG 放入 [public/knowledge](../public/knowledge/)。`image` 填相对路径，如 `mining/strike.svg`。文件和目录名可用英文字母、数字、下划线和短横线。尽量给同组图保持一致的画幅和视觉尺度，试点使用 `viewBox="0 0 220 160"`。
3. 根据知识性质选组件。时间顺序用 `sequence`，需要从末尾回到起点用 `loop`，并列概念用 `comparison`。每条独立取舍问题、短解释、图解和总结。新增实验机制时，在 `config.ts` 扩展实验类型，在 `KnowledgePresentation` 接入相应组件，并补充校验和状态测试。
4. 运行 `npm run check`。其中 [check-content.mjs](../scripts/check-content.mjs) 会检查知识 ID、重复条目、行内链接、图解步骤、SVG 路径及文件、实验参数和联动键。再运行 `node --experimental-strip-types --test scripts/mining.test.mjs` 验证实验边界。无需额外安装依赖。
5. 重新构建后，逐批抽查一个配置条目和一个普通条目，验证键盘操作、窄屏、正文展开、来源、收藏和已学记录。移除某条配置即可恢复该条目的默认阅读方式。若该批次已经没有条目，移除空批次文件。

## 初版试点验收记录

- Chrome 干净档案中，按默认折叠状态下 `.library-article.innerText` 去掉空白后计数，包含标题、操作、关联链接和来源入口，从 1,643 个字符降至 252 个。展开后逐段核对了原摘要、5 节内容、2 张表格和 4 条来源。
- 测试了连续挖矿、连续升级、20 级上限、10,000 块库存上限、重置及键盘操作。刷新后实验重新开始，已发现、收藏和已学记录仍在。
- 实测原名、别名和编号检索，检查手账、图谱、案例、课程和关联知识跳转。与改动前的 KN034 默认文本对比一致，KN033 仍可打开猜拳实验入口。
- 浏览器中临时替换配置，验证了纯文案、两图对比、三步顺序、无图实验及无配置回退。这些临时组合没有写入知识库。
- 尚未进行新一轮用户测试。可让参与者不展开正文，先预测升级后的下一次采矿结果，再用另一个游戏解释上一轮的反馈如何影响下一轮行动。
