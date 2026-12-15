# 知识小屋 · 交接说明

给接手的 AI / 协作者看的上下文。读完这一份就能改代码，不用再翻聊天记录。

## 1. 项目在哪、怎么跑

| 项 | 值 |
| --- | --- |
| 项目根 | `D:/Users/Mosir/Documents/ChatGPT/交互体验设计/`（包名 `knowledge-room`） |
| 当前预览 | `http://127.0.0.1:4173/`（`vite preview` 静态服务在跑，HTTP 200；它是 `dist/` 的预览，改完代码要 `npm run build` 才会更新） |
| 运行 | `npm ci` → `npm run dev` |
| 检查 | `npm run check`（= `tsc --noEmit -p .` + `vite build`） |
| 产物 | `dist/`（已按最新源码重建） |
| 版本控制 | **已有 git 仓库**。基线提交 `66f3525`，外部模型接入是第二个提交。改动前先 `git status` 确认干净，改坏可以 `git checkout -- <文件>` 回退 |

技术栈（版本已锁在 `package-lock.json`，不要随意升级）：
React 19.3 · TypeScript 7.0 · Vite 8.3 · three 0.186 · @react-three/fiber 9.8 · @react-three/drei 10.7。

## 2. 相关文档

| 文档 | 路径 |
| --- | --- |
| GDD（需求依据，**改行为前先读**） | `E:/硕士/课程/交互体验/GDD_v1.2_镜头方案同步修订版.md` |
| 场景美术概念图 | `E:/硕士/课程/交互体验/场景美术概念图_2.png` |
| 知识点总表 / 注册表 | 同目录 `全站知识点总表_V2.1_知识节点与审计.md`、`正式知识节点注册表_V1.0.csv` |
| 项目说明 | 本目录 `README.md` |
| 旧静态原型（可查照） | `prototypes/static-desk/` |

代码底座来自 [hitianqi/desk-portfolio@4d1bd70](https://github.com/hitianqi/desk-portfolio/tree/4d1bd70fdd5919acf95c07e917d924db75db14cb)（MIT，见 `LICENSE`）。胶片颗粒来自 henryjeff/portfolio-website（MIT）。

## 3. 文件地图

```
src/
  main.tsx                 入口（5 行）
  App.tsx                  顶层状态机：电源阶段 + 路由 + 扭蛋机 + 界面文字
  Grain.tsx                全屏胶片颗粒（WebGL canvas，soft-light 叠在整页之上）
  route.ts                 路径路由：landing + 六个媒介；Hoverable = 媒介 | 'gacha'
  useReducedMotion.ts      系统「减少动态效果」订阅
  styles.css               全部样式（背景渐变、暗角、标签、纸条、颗粒层）
  content/knowledge.ts     已核对的 KN005 单条数据（内容层尚未接入）
  opening/
    PowerSwitch.tsx        黑场墙面开关 + 黑幕径向揭开
    WallSwitch.tsx         开关的 SVG 造型
    power-switch.css
    switch-click.wav       开关音效（CC0）
  gacha/
    facts.ts               趣味知识库（64 条）+ createFactBag 抽蛋规则
    GachaSlip.tsx          知识纸条浮层
  scene/
    RoomScene.tsx          R3F <Canvas>（透明画布）+ 背景渐变层 + 暗角 + 标签层
    CameraRig.tsx          单相机在机位间临界阻尼过渡；ShotKey = Route | 'intro' | 'gacha'
    shots.ts               全部机位：SHOTS / INTRO / GACHA
    DeskNavigation.tsx     把真实 <a>/<button> 标签投影到物件旁（tags 表里是标签偏移）
    desk/
      layout.ts            米制换算 U、桌面尺寸、各部件落点 PLACEMENT、光幕与镜头坐标
      Parts.tsx            Block（3mm 倒角方块）/ Cyl（32 段圆柱）/ Rod
      textures.ts          程序化 Canvas 纹理（木纹、软木、屏幕画面、投影画面等）
      Models.tsx           外部 GLB 模型的载入与摆位（MonitorModel / SwitchModel）
      DeskScene.tsx        桌子、灯光、影棚环境、接触阴影、地面光斑、部件组装与点击
      BackRow.tsx          电脑（一体机模型 + 键盘鼠标）、投影仪、知识板、扭蛋机（含出蛋动画）
      FrontRow.tsx         掌机（Switch 模型 + 支架）、实验台、手账
      Projection.tsx       光幕画面、投影光束、光束里的浮尘 Dust
public/models/
  monitor.glb              一体机模型（压缩后 1.76MB，3.1 万面）
  switch.glb               Switch 模型（压缩后 1.58MB，3.4 万面）
```

## 4. 状态与数据流

`App.tsx` 是唯一的状态源：

- `power`: `'off' → 'lighting' → 'standby' → 'on'`
  - `off` 黑场墙面开关；`lighting` 黑幕揭开中；`standby` **暗场宽景 + 等待一次点击**；`on` 镜头推近、场景全亮。
  - 直接打开子路径（如 `/library`）时初始就是 `on`，不走开场。
- `route`: `'landing' | learning | library | cases | lab | journal | graph`（`route.ts`）
- `gacha`: 是否正聚焦扭蛋机（驱动相机到 `GACHA` 机位，聚焦期间标签隐藏）
- `dispense`: 出蛋计数，递增即触发一次出蛋动画
- `slip`: 当前打开的知识纸条索引（`null` 为关闭）

派生量：`wide = route === 'landing' && power !== 'on'`（暗场宽景）；`interactive = power === 'on' && route === 'landing' && 镜头已落定`。

镜头：`CameraRig` 每帧按 `wide ? INTRO : gacha ? GACHA : SHOTS[route]` 选机位，临界阻尼逼近；**离开 `intro` 的那一次推近刻意放慢**（`pace = 0.3`），其余切换速度不变。落定时通过 `onShotChange` 回调告知 `App`。

渲染：`frameloop="demand"`。**任何持续动画（相机过渡、浮尘、淡入淡出）都必须自己调 `invalidate()`**，否则画面会卡住不动。

## 5. 硬性约定（改代码前必读）

1. **用米写尺寸。** `layout.ts` 的 `U = 5.12 / 2.4` 是「1 米 = 多少场景单位」。桌面以上的小件在模型内部直接用米书写，外层 `<group scale={U}>` 放大。新增部件照这个来，不要直接写场景单位，否则比例会失真。
   现有真实尺寸：桌面 2.4 × 0.96 × 0.75m；27 寸显示器 0.61 × 0.37m；投影仪 0.30m；掌机 0.24m；A5 手账 0.155 × 0.22m；软木板 0.5 × 0.38m；扭蛋机高 0.53m；光幕 1.42 × 0.60m。
2. **硬边靠小倒角。** `Block` 默认 `radius = 0.003`（3mm）。不要为了「圆润」调大，圆形件用 `Cyl`（≥32 段）。
3. **背景是 CSS 不是 three。** 画布透明（`gl={{ alpha: true }}`，`scene.background = null`），渐变在 `.scene`（暗场）和 `.backdrop`（全亮）两层 CSS 径向渐变里交叉淡入，`.vignette` 是暗场压暗。改背景色只改 `styles.css`。
4. **加色混合的东西在浅色底上看不见。** 光束和浮尘用 `AdditiveBlending`，所以全亮背景必须保持中灰（中心 `#ded8cc` → 边缘 `#968e81`）。把背景调亮会让光束和浮尘消失。
5. **扭蛋机是彩蛋，不是第七个媒介**（GDD 13.1 / 4.2 / 16.2）：不切路由、不解锁正式知识、不发知识卡片、不影响课程进度、不加黄色光效或粒子。抽蛋规则是「一轮内不重复，抽完一轮重置，且新一轮第一颗不等于上一轮最后一颗」。
6. **尊重「减少动态效果」。** 相机此时直接切镜不缓动；出蛋动作跳过；浮尘静止；CSS 动画在 `@media (prefers-reduced-motion: reduce)` 里关掉。
7. **标签是真实 DOM。** 六个媒介是 `<a href>`（支持浏览器前进后退），扭蛋机是 `<button>`；位置由 `DeskTagTracker` 每帧投影，偏移量在 `DeskNavigation.tsx` 的 `tags` 表里。改了部件尺寸/位置，要同步调 `tags` 的 `offset` 和 `shots.ts` 的机位。
8. **外部模型按「模型单位 → 米」换算，不要改模型本身。** `Models.tsx` 里每个模型有一个 `scale`（1 模型单位 = 多少米），外层照旧乘 `U`。载入用 `useModel`（drei 的 `useGLTF`），它会在载入后刷新阴影贴图并 `invalidate()`——**新增外部模型时必须走这个 hook**，否则 `frameloop="demand"` 下模型会不显示或没有阴影。外面用 `<Suspense fallback={null}>` 包住。模型压缩用 `@gltf-transform/cli optimize --compress false --simplify-ratio 0.35 --simplify-error 0.002 --texture-size 1024`，不要用 meshopt/draco（会引入解码器依赖）。

## 6. 已完成

- 开场三段：墙面开关 → 暗场宽景（桌子小而居中、主光 + 地面光斑 + 投影、四周压暗）→「点击任意位置开始」→ 镜头推轨到桌前、背景由暗转亮、标签出现。
- 全屏胶片颗粒（暗场最明显，全亮很轻）。
- 真实比例 + 有棱有角的写实模型；影棚环境光提供金属/塑料反射；**桌下无抽屉柜**（四条方腿 + 望板）。
- 背景深浅渐变（中心亮、四周暗）。
- 投影光束 + 约 700 颗漂浮灰尘（着色器内漂浮、闪烁、锥边淡出）。
- 扭蛋机：点击（机器或标签）→ 镜头推近 → 旋钮转一圈、扭蛋滚到桌面 → 底部弹出知识纸条 → 关闭（按钮 / 点空白 / Esc）后镜头回全景、焦点回到扭蛋机标签，可再扭。
- 六个媒介的路由与近景镜头（内容浮层未接）。
- **外部模型接入**：课程学习换成一体机 GLB（0.65m 宽，屏幕前贴发光面片显示课程页面），案例馆换成 Switch GLB（0.239m 宽，斜靠在加宽的支架上）。两个模型已压缩（减面到约 1/3、贴图 1024²）。

验证状态：`npx tsc --noEmit` 通过；`npm run build` 通过；浏览器实测（内置浏览器 819×882 竖屏 + 用户 Edge 1874×956 横屏）开场、全景、六个媒介近景、扭蛋机全流程正常。

## 7. 未完成 / 已知问题

1. **六个媒介只有镜头和标题，没有内容浮层。** README 里写明「内容浮层将在后续接入」。`src/content/knowledge.ts` 目前只有 `KN005` 一条已核对数据。
2. **趣味知识库有 64 条纸条。** 新增 56 条的出处链接见 [扭蛋机趣味知识](./扭蛋机趣味知识.md)。起步的 8 条仍待逐条核对出处。
3. **Switch 模型的配色是左手柄红、右手柄蓝**（按键布局是对的：左摇杆在上）。真机霓虹配色是左蓝右红，颜色写在模型贴图里，要改得改贴图，不是改朝向。
4. **一体机模型正面下巴带 Apple 标志**（贴在 base color 贴图里）。课程作业一般无妨；若要公开发布，需要遮掉（贴图修补或盖一块同色面片）。
5. **扭蛋机 3MF 没有接入**，现在仍是程序化扭蛋机。`E:/硕士/课程/交互体验/美术资产/咖啡胶囊机38mm.3mf` 是**打印排版**（23 个零件摊在 594×594mm 板上，无装配关系、无颜色、27.4 万面、球罩另配），许可证是 Standard Digital File License（作者「自鱼制乐」，禁止未授权商用与二创）。要接入得先在 Bambu Studio 装配并导出 GLB，并确认授权。
6. 打包体积告警：主 chunk 约 1.31MB（gzip 368KB），未做代码分割。属于已知提示，不影响运行。

## 8. 改完怎么验

```sh
cd "D:/Users/Mosir/Documents/ChatGPT/交互体验设计"
npx tsc --noEmit -p .     # 类型检查，必须零报错
npm run build             # 确认能构建
```

然后在浏览器走一遍：开关 → 暗场宽景 → 点击 → 全景 → 点扭蛋机 → 纸条 → 关闭 → 点任一媒介 → Esc 返回。再直接打开 `http://127.0.0.1:4173/library` 确认子路径直开不走开场。

浏览器自动化注意：内置浏览器工具偶发 DOM 快照为空或截图超 10MiB，是工具状态异常而非代码问题，重开标签页即可；截图用 `format: "jpeg"` + `quality: 70~80` 比较稳。内置浏览器视口偏竖（约 819×882），要验横屏构图用用户的 Edge（`browser_id: 2`，约 1874×956）——但 Edge 标签页在后台时 rAF 和 CSS 动画会被节流，开场会卡在「照明中」（开关按钮一直是 disabled），**先 `tab_focus` 再操作**。
