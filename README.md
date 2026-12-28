# 游戏之外 · Beyond Play

游戏设计与游戏化体验知识博物馆。首次进入时按下画面中央的开关，伴随按键声从中心向外揭开黑幕，露出米白墙面和居中的桌子。点击任意位置后，镜头推近到桌前。

开关音效来自 SpliceSound 的 [Heavy metal light switch, flipping.wav](https://freesound.org/people/SpliceSound/sounds/188194/)，采用 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。使用 [OpenSCAD Assistive Forge 整理的单次合闸录音](https://github.com/BrennenJohnston/openscad-assistive-forge/blob/main/public/sounds/switches/lever-on-1.wav)，并调整了峰值音量。

胶片颗粒（`src/Grain.tsx`）是一层全屏的流动 RGB 噪点，以 soft-light 叠在整页之上，做法来自 Henry Heffernan 的作品集（[henryjeff/portfolio-website](https://github.com/henryjeff/portfolio-website)，MIT），经上游模板移植；系统开启「减少动态效果」时只画一帧。

## 本地运行

使用 Node.js 22（22.12 或以上）和 npm。在项目根目录运行以下命令。

```sh
npm ci
npm run dev
```

`npm run check` 校验内容编号和关联、检查 TypeScript 并生成 `dist/`。使用 `npm run preview` 在本地通过 HTTP 预览构建产物。静态发布时将子路径回退到 `index.html`，以支持直接打开和刷新。

## GitHub Pages 构建

源码位于 `codex/knowledge-library-source` 分支。运行 `npm run build:pages` 生成使用 `/beyond-play/` 前缀的 `dist/`，包括六个模块入口、`404.html` 和 `.nojekyll`。该命令仅在本地构建。发布时将构建内容放到 `main` 分支根目录，保留该分支的 `README.md`。

## 第一阶段迁移

代码底座为 [hitianqi/desk-portfolio 的 4d1bd70](https://github.com/hitianqi/desk-portfolio/tree/4d1bd70fdd5919acf95c07e917d924db75db14cb)。版权声明与 MIT 许可见 [LICENSE](LICENSE)。React、TypeScript、Vite、React Three Fiber、Three.js 和 Drei 沿用上游锁定版本，本项目仅从锁文件中清理部署工具和原场景后处理相关依赖。

| 位置 | 职责 |
| --- | --- |
| `src/App.tsx` | 开场四个阶段（开关、揭开、等待点击、推近）和应用界面，保持同一个场景实例 |
| `src/Grain.tsx` | 全屏胶片颗粒层 |
| `src/route.ts` | 全景和六个核心媒介的路径，支持浏览器前进和后退 |
| `src/scene/RoomScene.tsx` | React Three Fiber Canvas 和共享透视相机，接收路由与开场状态；画布透明，背景交给 CSS 的两层渐变 |
| `src/scene/CameraRig.tsx` | 同一相机在预设机位间缓起缓停，联动观察目标、视场角和视口适配；从开场宽景推近的那一次放慢 |
| `src/scene/DeskNavigation.tsx` | 将真实链接投影到桌面物件旁，支持键盘操作和浏览器历史 |
| `src/scene/shots.ts` | 集中定义 INTRO、全景和六个媒介镜头，聚焦位置从部件坐标推导 |
| `src/content/knowledge.ts` | 知识和课程数据类型、正式编号链接与检索 |

| 媒介 | 路径 | 镜头 |
| --- | --- | --- |
| 桌面全景 | `/` | `landing` |
| 电脑 | `/learning` | `learning` |
| 投影仪 | `/library` | `library` |
| 掌机 | `/cases` | `cases` |
| 工作台 | `/lab` | `lab` |
| 手账 | `/journal` | `journal` |
| 知识板 | `/graph` | `graph` |

## 第二阶段桌面场景

桌面、投影光幕、六个核心部件和扭蛋机均在共享 Canvas 中实时渲染。场景以 `场景美术概念图_2.png` 的相对布局为依据：电脑和掌机使用外部 GLB 模型，其余部件使用程序化模型和本地生成的纹理。掌机包含倾斜支架，投影光束从镜头指向背景光幕。

### 真实比例与写实造型

全场景按真实尺寸建模：`src/scene/desk/layout.ts` 里的 `U` 是「1 米 = 多少场景单位」（桌面 2.4m 宽 = 5.12 单位）。桌面以上的小件在模型内部直接用米书写，外层统一乘以 `U`，所以各组件之间的大小比例就是真实的——27 寸一体机宽 0.65m、投影仪 0.30m、Switch 宽 0.239m、A5 手账 0.155m × 0.22m、台式扭蛋机高 0.53m、桌面高 0.75m。新增或调整部件时同样用米书写，不要再直接写场景单位。

几何分段随细节尺寸调整。桌边和外壳用多段倒角，透明球罩采用 64×44 球面分段，玻璃罐采用 64 段的旋转网格。球罩、罐体、投影镜头的折射率分别设为 1.49、1.51、1.52，保留透射和厚度。木材、软木和皮革用细纹凹凸，金属和塑料的反光来自 `DeskScene.tsx` 的柔光环境。

场景背景默认是米白色。投影光幕宽 1.42m，高 0.78m。点击投影仪时，镜头对准光幕，画布后面的 `.projection-backdrop` 同步淡入，返回全景时淡出。全景中，光束里的浮尘由 `Projection.tsx` 的 `Dust` 组件绘制。系统开启「减少动态效果」时，浮尘静止。

| 位置 | 职责 |
| --- | --- |
| `src/scene/desk/layout.ts` | 桌面尺寸、部件位置、投影镜头与光幕坐标 |
| `src/scene/desk/DeskScene.tsx` | 桌面主体、灯光和各部件的组装 |
| `src/scene/desk/BackRow.tsx` | 电脑、投影仪、知识板、扭蛋机 |
| `src/scene/desk/FrontRow.tsx` | 掌机、实验台和手账 |
| `src/scene/desk/Models.tsx` | 一体机和 Switch 的模型载入、摆位和课程屏幕 |
| `src/scene/desk/Projection.tsx` | 光幕画面、与投影仪相连的光束，以及光束里的浮尘 |

### 一体机和掌机模型

| 模型 | 文件 | 说明 |
| --- | --- | --- |
| 一体机（课程学习） | `public/models/monitor.glb` | 机身宽 0.65m，课程画面贴在模型内独立的 `CourseDisplay` 上 |
| Switch（案例馆） | `public/models/switch.glb` | 机身宽 0.239m，按键、摇杆和熄屏玻璃使用独立的几何和材质 |

两个 GLB 使用米制尺寸，正面朝 +Z。修改模型造型后，运行 `node scripts/build-desk-models.mjs` 重新导出。`useModel` 在模型载入后主动刷新阴影贴图并重画。`ModelSlot` 在加载中或加载失败时显示替代模型，物件入口和桌面导航仍可操作。

全景中，把指针移到物件上会让物件抬升 2 厘米，并在物件旁显示名称。点击后，镜头对准内容所在的表面，同时收起邻近模型。手账自动打开封面并翻到双页，实验台上方出现可点击的电子光幕。电脑课程「2.1 规则与机制」可以打开猜拳实验，投影光幕可以检索并打开 `/library#KN005`，掌机近景可以切换案例。键盘可用 Tab 聚焦物件标签并按 Enter 打开，按 Esc 或点击「返回全景」可以拉回桌面。

## 扭蛋机｜随机趣味知识

进入扭蛋机后，转动旋钮开始抽取。镜头固定，灯带随着扭蛋转速变化，出球后逐渐熄灭。打开知识纸条后，选择「再玩一次」可保留桌面的扭蛋壳继续抽取。收下纸条或离开扭蛋机时清空桌面的扭蛋壳。纸条与手账、课程和资源库共用 Noto Sans SC 字体，授权文件位于 `public/fonts/noto-sans-sc-OFL.txt`。

| 位置 | 职责 |
| --- | --- |
| `src/gacha/facts.ts` | 趣味知识库与抽蛋规则：一轮内不重复，抽完一轮再重置 |
| `src/gacha/GachaSlip.tsx` | 知识纸条浮层，Esc 或点击空白处关闭 |
| `src/scene/shots.ts` | `GACHA` 机位，机器抬到画面上部，给纸条留位置 |
| `src/useReducedMotion.ts` | 尊重系统「减少动态效果」，此时跳过出蛋动作 |

当前知识库有 64 条纸条，每轮抽完后重新洗牌。[扭蛋机趣味知识](./扭蛋机趣味知识.md)收录了其中 56 条新增纸条及出处链接。

## 内容接入

`src/content/foundation.json` 收录「游戏本质与定义」模块的 `KN001` 至 `KN009`，以及基础课程 V1.1 的 1.1、1.2 和 2.1。课程提供客观题反馈和应用题参考答案。井字棋、猜拳与俄罗斯方块三个案例有分析及关联入口，猜拳案例和 2.1 共用实验台的计分实验。

`src/content/design.json` 收录「游戏类型与形式」「规则设计」「玩法设计」三个模块，以及课程 1.3 和 2.2。资源库支持按模块检索，2.2 带有种植循环排序练习。带原稿的环境可运行 `node scripts/import-design-content.mjs <课程资料所在目录>` 重新生成这一批数据。

`src/content/history-theory.json` 收录 `KN015` 至 `KN027`，以及 1.4 游戏的观察与分析。1.3 增加游戏史拓展与史料辨识练习，1.4 增加模拟观察记录的分类练习。历史与理论条目通过各自的课程链接进入 1.1 至 1.4。重新生成第三批时，在导入命令末尾加 `--history-theory`。

`src/content/challenge-rewards.json` 收录 `KN040` 至 `KN049`，以及 2.3 挑战与难度和 2.4 反馈与奖励。2.3 可用相同起跳点对比两组模拟参数，2.4 可比较相同计数操作的两种反馈。重新生成第四批时，在导入命令末尾加 `--challenge-rewards`。

`src/content/progression-economy.json` 收录 `KN050` 至 `KN063`，以及 2.5 游戏系统。课程可调节每轮产出与计划消耗，查看五轮库存和短缺，并提供原稿中的客观题和应用题。重新生成第五批时，在导入命令末尾加 `--progression-economy`。

`src/content/feedback-social.json` 收录 `KN064` 至 `KN073`、2.6 MDA游戏设计框架的配套正文 `KN178` 及课程。2.6 可分类 MDA 卡片，也可用两组落点练习对照规则、选择和体验自评。重新生成第六批时，在导入命令末尾加 `--feedback-social`。

`src/content/balance-motivation.json` 收录「系统平衡与动态」的 `KN074` 至 `KN078`、「动机心理」的 `KN079` 至 `KN083`，以及 3.1 玩家动机。课程提供游玩理由选择、自我决定理论的需求匹配和原稿练习。重新生成第七批时，在导入命令末尾加 `--balance-motivation`。

`src/content/cognition-emotion.json` 收录「认知心理」的 `KN084` 至 `KN091`、「情绪心理」的 `KN092` 至 `KN097`，以及 3.2 玩家认知和 3.3 玩家情绪。3.2 对比两版指令的误选与主观负担，3.3 支持在两种失败情境中多选感受。重新生成第八批时，在导入命令末尾加 `--cognition-emotion`。

`src/content/behavior-social.json` 收录「行为心理」的 `KN098` 至 `KN104`、「社会心理」的 `KN105` 至 `KN110`，以及 3.4 玩家行为。课程提供虚拟得分的风险选择实验、客观题反馈和应用题参考答案。重新生成第九批时，在导入命令末尾加 `--behavior-social`。

`src/content/player-models-regulation.json` 收录「玩家差异与玩家模型」的 `KN111` 至 `KN120`、「元认知与自我调节」的 `KN121` 至 `KN123`，以及 3.5 玩家差异和 3.6 心流体验。3.5 可以为同一玩家的不同情境多选需求，3.6 可以切换三档编号规律挑战并记录成功率和专注自评。重新生成第十批时，在导入命令末尾加 `--player-models-regulation`。

`src/content/narrative-audiovisual.json` 收录「游戏叙事」的 `KN124` 至 `KN130`、「视听感官与美术」的 `KN131` 至 `KN137`，以及 4.1 认识游戏体验、4.2 游戏叙事和 4.3 游戏美术与视听。互动练习分别为体验证据匹配、研究站线索布局与对话比较、同一保存任务的两套视听反馈对照。重新生成第十一批时，在导入命令末尾加 `--narrative-audiovisual`。

`src/content/space-interaction.json` 收录「空间设计」的 `KN138` 至 `KN143`、「交互设计」的 `KN144` 至 `KN151`，以及 4.4 游戏空间与关卡和 4.5 游戏交互。4.4 可搭建四乘四微型关卡并查看可达性与最短路线，4.5 可修复模拟收藏界面的标签、键位、反馈、重试和撤销。重新生成第十二批时，在导入命令末尾加 `--space-interaction`。

`src/content/haptics-experience.json` 收录「触觉与身体交互」的 `KN152` 至 `KN155`、「玩家体验结果」的 `KN156` 至 `KN164`，以及 4.6 包容性与无障碍和 4.7 综合游戏体验分析。「能动性体验」可检索到 `KN163`。4.6 可比较开门状态的多通道提示和键盘导航。4.7 提供两组模拟案例、五项报告输入、自查及 Markdown 导出。重新生成第十三批时，在导入命令末尾加 `--haptics-experience`。

`src/content/accessibility-design-thinking.json` 收录「无障碍与多模态体验」的 `KN165` 至 `KN171`、「设计思维」的 `KN172` 至 `KN177`，以及 5.1 定义设计问题。5.1 提供问题改写画布，保存的草稿可在同一浏览器重新打开。重新生成第十四批时，在导入命令末尾加 `--accessibility-design-thinking`。

`src/content/remaining-content.json` 补齐 `KN179` 至 `KN317`，以及原稿中的 0.1–0.2、5.2–5.6、6.1–6.6。全站共 7 个知识领域、49 个模块、317 篇知识正文、37 节课程。案例馆关联教案案例和百科案例，实验台可直接打开互动实验和应用练习。手账收录当前浏览器的书签、已学卡片和应用练习，图谱可按领域、模块或编号查看知识点及其关系。

带原稿的环境可重新生成剩余正文和课程，并对照正式注册表及 V1.1 教案复核全站覆盖范围。

```sh
node scripts/import-design-content.mjs "<课程资料所在目录>" --remaining-content
node scripts/check-content.mjs "<课程资料所在目录>"
```

资源库以 `/library#KN005` 打开具体正文，课程以 `/learning#C02-L01` 打开具体章节。书签和图谱使用知识点的正式 `id`，`sourceId` 用于对照原稿。扩充数据时按正式注册表分配知识编号，并检查 `relatedIds`、`nodeIds`、`courseIds` 和 `sourceIds` 都指向已接入的条目。

## 第五阶段手账

- 学习进度（`/journal#progress`）汇总每章完成数、最近阅读、已学知识卡和上次课程。课程记录滚动位置，可主动标记完成和撤销。
- 收藏（`/journal#favorites`）汇总知识、课程与引用来源。资源库、图谱、课程和手账共享收藏状态，知识收藏继续以正式编号定位。
- 练习记录（`/journal#practice`）保留客观题每次作答、提交的应用练习与保存的实验结果，按课程及类型筛选。猜拳每次出拳自动记录，其他实验可保存实际参数与结果。

档案保存在当前浏览器的本站存储中，刷新后恢复。旧书签、已学记录、问题画布和应用练习草稿由新版手账读取。
