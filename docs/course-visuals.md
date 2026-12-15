# 《游戏之外》课程图解

[第一关](http://127.0.0.1:4173/learning#C00-L01) 从书桌找卡开始。翻开书、挪开花盆、拉开抽屉时，图中出现下一条线索，表格同步标出正在讲解的设计环节。也可以用 Tab 选择图下的按钮，再按 Enter 或空格操作。

37 关都使用已有课程 ID。起始页用提问、图解、短表、操作反馈和结论讲清一个重点。学习目标、原文和案例在「深入阅读」中，原有实验、应用练习与参考答案在「动手练习」中。过关测验、关联知识、图谱和参考来源继续使用原数据。

## 选用合适的展示方式

| 需求 | 可以参考的课程 | 学习者做什么 |
| --- | --- | --- |
| 看清不同概念 | 1.1 游戏的定义与边界 | 用同一套积木切换自由搭建、比赛与合作 |
| 找到行动和后果的关系 | 2.2 核心玩法与循环 | 用一枚金币开始种植，出售番茄再投入下一轮 |
| 比较相同均值下的风险 | 3.4 玩家行为 | 多次选择稳定得分或随机得分，再比较期望值 |
| 观察提示的作用 | 4.6 包容性与无障碍 | 对比只靠声音、静音、字幕与单按开门 |
| 解释规则的边界 | 5.3 游戏设计文档 | 对比库存充足和不足时的结算顺序 |
| 用所学完成任务 | 6.3 严肃游戏基础认知 | 对照两侧纹样，挑一块碎片补好陶罐 |

## 配置与调用

入口在 [CourseScreen.tsx](../src/scene/content/CourseScreen.tsx)。它通过课程 ID 查询 [LessonGuide.tsx](../src/scene/content/lessonVisuals/LessonGuide.tsx) 中的映射。父组件按课程 ID 设置 key，换课时清空演示状态。没有图解时直接显示原文。

```tsx
const visual = lessonVisuals.get(lesson.id)
// 在课程 JSX 中渲染图解
{visual && <LessonGuide key={lesson.id} visual={visual} />}
```

每关对应一条 [LessonVisual](../src/scene/content/lessonVisuals/types.ts) 记录。下表中的行号和选项序号都从 0 开始。

| 字段 | 内容 |
| --- | --- |
| `id` | 课程 ID，如 `C02-L02`，与知识条目的 `KN035` 分开管理 |
| `question`、`takeaway` | 学习者可以尝试回答的问题、从结果中提炼的结论 |
| `headers`、`rows` | 两个列名和若干对简短的概念与实例 |
| `options` | 每个选项含按钮文字 `label`、反馈 `feedback` 和要高亮的 `row` |
| `options[].target` | 可选的图上点击范围，按 360 × 180 的画布填写 `[左, 上, 宽, 高]`，同一动作始终有按钮 |
| `intro` | 可选的初始提示和表格行。配置后从 `index = -1` 开始，并显示重置按钮。对比类图解可直接展示第一项 |
| `play(state, choice)` | 可选的交互规则，返回 `index` 和按需使用的 `round`、`value`、`feedback`。未配置时直接切换选项 |
| `Scene` | 接收状态的 React 组件，只生成 SVG 内部图形。外层画布、按钮、实时反馈和表格由 LessonGuide 统一生成 |

## 扩展与检查

第 0、1 章在 `foundations.tsx`，第 2、3 章在 `mechanics.tsx`，第 4 章在 `experience.tsx`，第 5、6 章在 `designCamp.tsx` 和 `design.tsx`。文件均位于 [lessonVisuals](../src/scene/content/lessonVisuals/)。

批量编辑可将问题、结论、表格和选项保存在结构化数据中，用课程 ID 匹配对应的 `Scene` 和可选的 `play`。这两项需要在项目代码里实现。将新的一组记录并入 `visualEntries` 即可复用现有界面。

即时演示只在当前课程内运行。展开状态按浏览器标签页和课程分别保存，方便回到原阅读位置。原有练习、收藏、答题和解锁记录仍由学习档案管理，演示结果不参与过关判定。

在项目根目录运行以下命令，核对课程覆盖、表格行、插图变化、点击范围及多轮规则。

```sh
node --test scripts/lesson-visuals.test.mjs
node scripts/check-content.mjs
node node_modules/typescript/bin/tsc --noEmit -p .
node node_modules/vite/bin/vite.js build
```

本次用同一套已通关、尚未答题的测试数据，对比 37 关课程文章的 `innerText`。统计去掉空白，包含测验和操作文字，不含浏览器工具栏与折叠内容。总量从 39,329 降至 11,927 个字符。可在后续试玩中请学习者用自己的话解释为什么卖掉番茄后还想继续种，以及换一只陶罐时如何判断缺片，单独检验理解效果。
