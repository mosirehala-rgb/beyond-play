// 扭蛋机趣味知识库（GDD 13.1 / 16.4 GachaFact）。
// 纸条显示简短出处，新增条目的原始链接见根目录的《扭蛋机趣味知识.md》。
export type GachaFact = {
  id: string
  title: string
  body: string
  source: string
}

export const FACTS: GachaFact[] = [
  {
    id: 'tetris-name',
    title: '「俄罗斯方块」的名字是「四」加「网球」',
    body: '1984 年，阿列克谢·帕日特诺夫在苏联科学院计算中心用一台 Elektronika 60 做出了原型。游戏名由希腊语词根 tetra（四，对应四种方块）和 tennis（网球）拼成。',
    source: 'Alexey Pajitnov 访谈；Tetris 官方历史',
  },
  {
    id: 'mario-cloud-bush',
    title: '初代马里奥里，云和草丛是同一张图',
    body: '1985 年《超级马里奥兄弟》红白机版中，云和草丛用的是同一个精灵图形，只换了调色板。把云和草的颜色对调，画面就成了「草在天上飞」。',
    source: '《超级马里奥兄弟》FC 版精灵表',
  },
  {
    id: 'space-invaders-speed',
    title: '《太空侵略者》越打越快，是硬件逼出来的',
    body: '1978 年《太空侵略者》的外星人越少跑得越快，最初不是刻意设计：硬件每帧能处理的敌人数量有限，敌人减少后负担变轻，剩余敌人自然加速。这个意外后来成了射击游戏的经典手感。',
    source: '西角友宏访谈',
  },
  {
    id: 'konami-code',
    title: '上上下下左右左右 BA',
    body: '这串按键由科乐美程序员桥本和久在 1986 年《宇宙巡航机》红白机移植版里加入，方便自己测试时直接调满装备。玩家发现后，它被保留了下来。',
    source: '桥本和久访谈；Konami 官方',
  },
  {
    id: 'pacman-ghosts',
    title: '《吃豆人》四个幽灵，四种性格',
    body: '四个幽灵不是简单追着玩家跑：红色 Blinky 直接追击，粉色 Pinky 预判玩家前方的位置，青色 Inky 配合 Blinky 夹击，橙色 Clyde 靠近玩家后会掉头躲开。不同策略让同一个追捕动作有了不同的压迫感。',
    source: 'Namco《吃豆人》角色设定',
  },
  {
    id: 'tetris-effect',
    title: '「俄罗斯方块效应」是真实存在的',
    body: '长时间玩俄罗斯方块后，闭眼会看到方块在下落，甚至想把现实里的箱子「旋转」着摆进空位。2000 年，Stickgold 等人在《科学》上发表研究，把这类现象称为「俄罗斯方块效应」。',
    source: 'Stickgold et al., Science, 2000',
  },
  {
    id: 'nintendo-cards',
    title: '任天堂最早是做纸牌的',
    body: '任天堂 1889 年在京都创立，最初的产品是花札纸牌，之后才逐步转向玩具和电子游戏。今天的红白机和 Switch，是在这条一百多年的产品线上长出来的。',
    source: '任天堂公司沿革',
  },
  {
    id: 'link-name',
    title: '林克的名字是「连接」',
    body: '《塞尔达传说》主角 Link 的名字来自英文 link：宫本茂在访谈中解释，希望这个角色成为连接玩家与游戏的纽带。',
    source: '宫本茂访谈',
  },
  {
    id: 'spacewar-starfield',
    title: '1962 年的太空游戏，背后是一张星图',
    body: '《Spacewar!》让两名玩家各开一艘飞船对战。PDP-1 电脑一边计算飞船运动和引力，一边在屏幕上画出按真实星位排列的背景。',
    source: '计算机历史博物馆《Spacewar!》',
  },
  {
    id: 'oregon-trail-classroom',
    title: '《俄勒冈之旅》最早是历史课教具',
    body: '1971 年，三位教师为课堂做出了《俄勒冈之旅》。学生要为一趟西部迁徙决定补给和行程，在一次次取舍里体会路途的艰难。',
    source: '斯特朗国家游戏博物馆',
  },
  {
    id: 'game-watch-dpad',
    title: '十字键先出现在掌机《大金刚》上',
    body: '任天堂的 Game & Watch《大金刚》比红白机早一年用上十字键。上下左右集中在同一块按键上，一根拇指就能控制四个方向。',
    source: '任天堂《社长问》',
  },
  {
    id: 'splatoon-tofu',
    title: '《斯普拉遁》的原型是两块豆腐打架',
    body: '《斯普拉遁》测试涂墨抢地盘时，用方块充当角色。两队的方块一黑一白，开发者开玩笑说，那是芝麻豆腐和硬豆腐在对战。',
    source: '任天堂《社长问》',
  },
  {
    id: 'minecraft-creeper-pig',
    title: '《我的世界》的苦力怕，起初是一只猪',
    body: '开发者制作猪的模型时弄混了坐标，猪的躯干竖了起来。这个造型看着有点吓人，后来被留下来做成了苦力怕。',
    source: 'Minecraft 官方开发轶事',
  },
  {
    id: 'portal-student-project',
    title: '《传送门》从学生做的传送谜题起步',
    body: 'DigiPen 的学生用一对相连的魔法门做出了《Narbacular Drop》，玩家穿过一道门就会从另一道出来。这支学生团队后来参与制作了《传送门》。',
    source: 'DigiPen 游戏馆',
  },
  {
    id: 'super-mario-kart-split-screen',
    title: '初代《马力欧卡丁车》从双人赛车试验起步',
    body: '团队起初想让两个人分屏玩类似《F-ZERO》的高速赛车。主机难以同时显示两条那么长的直道，他们转而试验更紧凑的赛道，后来才让马力欧坐进车里。',
    source: '任天堂《超级马力欧卡丁车》开发访谈',
  },
  {
    id: 'pikmin-thought-chips',
    title: '早期《皮克敏》想过给小生物换芯片',
    body: '开发团队试过用「思考芯片」给一群小生物分派任务。给一只装上战斗芯片，给另一只装上治疗芯片，就能让它们分头行动。',
    source: '任天堂《开发者访谈》',
  },
  {
    id: 'baba-sentence-rules',
    title: '《Baba Is You》的规则可以推着走',
    body: '关卡里的词也是可以推动的积木。把「墙是障碍」这条规则拆开，原本堵路的墙就能穿过去。改句子本身就是解谜。',
    source: 'Hempuli 游戏页',
  },
  {
    id: 'her-story-search',
    title: '《她的故事》用搜索框来破案',
    body: '电脑数据库里存着一段段警方问询录像。听到一个值得追查的名字，就试着把它输进搜索框，找到提到它的片段，再顺着新线索继续查。',
    source: '《她的故事》官方游戏页',
  },
  {
    id: 'obra-dinn-pocket-watch',
    title: '《奥伯拉丁的回归》用怀表勘查现场',
    body: '你扮演登船调查的保险员。一枚怀表能带你回到命案发生的片刻，你可以绕着凝固的场景查看，再把线索记进船员名册。',
    source: '《卫报》游戏评测',
  },
  {
    id: 'journey-anonymous-companion',
    title: '《风之旅人》的旅伴来得很偶然',
    body: '穿过沙漠时，你可能遇见另一名在线玩家。两人可以结伴向山顶走，也可以各自离开。一次没有约好的相遇，就能改变这趟旅程。',
    source: 'thatgamecompany 官方游戏页',
  },
  {
    id: 'left-4-dead-director',
    title: '《求生之路》的「导演」会给玩家喘口气',
    body: '游戏会根据受伤、倒地等事件估算队伍的紧张程度。压力冲到高点后，系统会安排一段缓和期，再让新的威胁逐步出现。',
    source: 'Valve 开发者 Michael Booth 演讲',
  },
  {
    id: 'katamari-growing-ball',
    title: '《块魂》把地上的杂物滚成星星',
    body: '推着球从小物件开始滚，黏上去的东西越多，球就越大，原本太大的物件也能跟着卷走。国王毁掉的星空，就靠这些滚出来的球来补。',
    source: '万代南梦宫《块魂》官方游戏页',
  },
  {
    id: 'goose-stock-photo',
    title: '《捣蛋鹅》的主角来自群聊里的一张照片',
    body: '有位开发者在同事群里贴了一张大白鹅的素材照片，随口提议做个关于它的游戏。这个玩笑后来有了任务清单，玩家真的可以扮成鹅去偷东西、吓村民。',
    source: '发行商 Panic 的开发访谈',
  },
  {
    id: 'ghost-of-tsushima-wind',
    title: '《对马岛之魂》让风给你指路',
    body: '在地图上设好目的地后，可以召来「指引之风」。跟着风吹去的方向走，探索时抬头看风景也能认路。',
    source: 'PlayStation 官方新手指南',
  },
  {
    id: 'labo-cardboard-piano',
    title: '任天堂的纸板钢琴靠红外线认琴键',
    body: '按下 Toy-Con 的纸琴键，会带动里面贴着反光标记的部件。右侧 Joy-Con 的红外摄像头读出哪个标记动了，游戏就能弹出对应的音。',
    source: '任天堂 Labo 开发访谈',
  },
  {
    id: 'celeste-assist-speed',
    title: '《蔚蓝》可以把跳跃的节奏放慢',
    body: '卡在一连串跳跃上时，可以开启辅助模式，调低游戏速度，给自己多一点反应时间。这个模式也可以单独开启无敌，让落到尖刺上时还能继续练习。',
    source: 'Maddy Thorson 受访报道',
  },
  {
    id: 'xbox-adaptive-controller',
    title: '手柄的按键可以摆到自己够得着的地方',
    body: 'Xbox 自适应控制器能连接外接开关、按钮和摇杆。玩家可以自行安排它们的位置，比如把大按钮放在脚边，用脚完成一个原本靠拇指的操作。',
    source: 'Xbox 自适应控制器官方说明',
  },
  {
    id: 'forza-blind-driving',
    title: '《极限竞速》可以听着提示过弯',
    body: '《极限竞速》的盲人驾驶辅助有专门的声音提示，用来传达弯道方向、弯道急缓和车辆在赛道上的位置。练熟这些声音，就能靠听觉判断何时转向。',
    source: 'Xbox Wire 无障碍功能介绍',
  },
  {
    id: 'last-of-us-enhanced-listen',
    title: '《最后生还者 第二部》可以用声音找物品',
    body: '开启增强聆听模式后，玩家可以扫描周围可拾取的物品。系统会从物品所在的方向发出提示音，帮助玩家判断该往哪里找。',
    source: 'PlayStation 官方无障碍指南',
  },
  {
    id: 'goldeneye-split-screen',
    title: '《黄金眼 007》的分屏对战是赶在最后做的',
    body: '游戏开发了将近三年，导演回忆，多人模式却是在项目末期才加上的。开发组用大约一个月做出了同屏对战，这个临时加进去的模式后来成了游戏最出名的部分之一。',
    source: '导演 Martin Hollis 的 GDC 演讲报道',
  },
  {
    id: 'hades-god-mode',
    title: '《黑帝斯》的神力模式让失败换来减伤',
    body: '打开「神力模式」后，角色承受的伤害会减少。此后每次倒下，减伤还会再提高一点，让下一次闯关多一些试招的余地。',
    source: 'Supergiant Games 官方问答',
  },
  {
    id: 'nintendogs-voice',
    title: '《任天狗》要用自己的声音给小狗取名',
    body: '在任天堂 DS 版里，你要对着麦克风念出自己给小狗起的名字，让它熟悉这个声音。之后可以叫它的名字，也可以吹口哨把它唤过来。',
    source: '任天堂《任天狗》说明书',
  },
  {
    id: 'pacman-pizza-shape',
    title: '少一片的披萨，像一张张开的嘴',
    body: '《吃豆人》的设计师岩谷彻回忆，拿掉一片披萨后，剩下的圆形像是张开了一张嘴。这个形状成了吃豆人造型的灵感之一。',
    source: '《连线》岩谷彻访谈',
  },
  {
    id: 'tennis-for-two-oscilloscope',
    title: '1958 年有人在示波器上打网球',
    body: '美国布鲁克海文国家实验室用示波器显示球场侧面和弹跳的小光点。两名访客各拿一只控制器，用旋钮调角度，再按按钮击球。',
    source: '布鲁克海文国家实验室档案',
  },
  {
    id: 'magnavox-odyssey-overlays',
    title: '早期家用主机的背景，要贴到电视上',
    body: '1972 年的 Magnavox Odyssey 只能画出简单的白色图形。玩家把印着场地的半透明彩膜贴在电视上，屏幕上的光点就能在冰球场里移动。',
    source: '美国国家历史博物馆馆藏',
  },
  {
    id: 'game-boy-photo-printer',
    title: 'Game Boy 拍的照片还能印成贴纸',
    body: '装上 Game Boy Camera 后，可以在掌机上拍照和编辑。再接上配套的热敏打印机，照片就能印在背面带胶的纸带上。',
    source: '英国科学博物馆集团馆藏',
  },
  {
    id: 'dreamcast-vmu-screen',
    title: 'Dreamcast 的记忆卡本身就能玩游戏',
    body: '世嘉的 Visual Memory 有液晶屏和自己的按键。插进手柄时可以透过窗口看屏幕，取下来还能玩专门为它设计的小软件。',
    source: '世嘉 Dreamcast 周边档案',
  },
  {
    id: 'pokemon-trade-collection',
    title: '《宝可梦》把交换做成了收集的一部分',
    body: '早期《宝可梦》就可以让两台掌机通信，让伙伴把各自抓到的宝可梦交换过去。遇到自己版本里少见的宝可梦，朋友手里的卡带也可能是一条线索。',
    source: '任天堂《社长问》宝可梦访谈',
  },
  {
    id: 'simcity-map-editor',
    title: '《模拟城市》从一款游戏的地图编辑器长出来',
    body: '威尔·赖特做完《Raid on Bungeling Bay》后，还在用地图编辑器摆道路和建筑。他继续做了些实验，后来把建造城市这件事发展成了《模拟城市》。',
    source: 'Game Developer 威尔·赖特访谈',
  },
  {
    id: 'breath-of-the-wild-2d',
    title: '《旷野之息》先用俯视像素场景试玩法',
    body: '任天堂做过一版像初代《塞尔达传说》的俯视原型。团队用它测试火、水和物体之间的反应，好在大规模制作 3D 世界之前先看这些规则玩起来怎样。',
    source: '任天堂 GDC 开发演讲',
  },
  {
    id: 'astros-playroom-ball-haptics',
    title: '《宇宙机器人无线控制器使用指南》能用手柄摸路面',
    body: '穿上球形套装滚动时，DualSense 会随经过的表面改变振动。换成弹簧套装，扳机的阻力又能模拟给弹簧蓄力的手感。',
    source: 'Team Asobi 官方开发文章',
  },
  {
    id: 'dead-space-spine-meter',
    title: '《死亡空间》把血条装在角色背上',
    body: '角色的生命值沿着防护服的脊柱显示，背后的亮条会随状态变化。背包和地图也会投影在角色身边，像是防护服上真正带着的设备。',
    source: '制作人 Chuck Beaver 撰文',
  },
  {
    id: 'hellblade-binaural',
    title: '《地狱之刃 II》让声音像是从耳边掠过',
    body: '音频团队用双耳录音捕捉声音到达左右耳的差异。戴上耳机时，可以分辨一些声音是从身侧传来，还是近得像有人贴着耳朵在说话。',
    source: 'Xbox Wire 音频团队访谈',
  },
  {
    id: 'rez-beat-synesthesia',
    title: '《Rez Infinite》的颜色和音效会一起踩拍',
    body: '在《Rez Infinite》里，画面的色彩变化和动作触发的音效会跟着电子乐的节拍走。画面、操作和音乐可以同时给玩家一个节奏提示。',
    source: 'Enhance 官方开发文章',
  },
  {
    id: 'necrodancer-beat-movement',
    title: '《节奏地牢》连走路也要跟着拍子',
    body: '在《节奏地牢》里，音乐给探索定了速度。你得跟着拍子选择下一步往哪儿走，一边找路，一边留意敌人下一拍会往哪儿动。',
    source: 'Klei 官方游戏介绍',
  },
  {
    id: 'lumines-timeline',
    title: '《Lumines》拼好方块，要等音乐来消',
    body: '把同色积木凑成方块之后，还要等一条跟着音乐移动的线扫过它，才会消除得分。趁线还没来到，可以继续多拼几组。',
    source: 'Ars Technica《Lumines》玩法报道',
  },
  {
    id: 'monkey-island-imuse',
    title: '《猴岛小英雄 2》的配乐会跟着你换场景',
    body: '卢卡斯艺术的 iMUSE 系统能让音乐对玩家的行动做出反应。角色走进新场景时，上一段旋律可以顺着节奏接到下一段配乐。',
    source: '作曲家 Peter McConnell 访谈',
  },
  {
    id: 'alyx-bottle-shader',
    title: '《半衰期：爱莉克斯》用光影做了一瓶会晃的液体',
    body: '晃一晃游戏里的瓶子，里面的液面会摇动，甚至冒出泡沫。开发者用材质效果根据瓶子的方向和运动改变液面的样子，省去了模拟整瓶液体的开销。',
    source: 'Polygon 对开发者 Matt Wilde 的访谈',
  },
  {
    id: 'outer-wilds-loop',
    title: '《星际拓荒》的太阳系会一遍遍重来',
    body: '每轮探索里，星球会随时间发生变化。某处入口在这一轮错过了，下一轮还可以带着已经知道的线索，挑另一个时刻再去。',
    source: 'Annapurna 官方游戏页',
  },
  {
    id: 'the-witness-perspective',
    title: '《见证者》有些谜题要站对地方才看得见',
    body: '从特定位置望出去，原本分散的景物会在视野里连成一条线。看到能一笔连起来的轮廓时，可以试试像在题板上一样直接描过去。',
    source: '《见证者》环境谜题研究',
  },
  {
    id: 'stanley-parable-narrator',
    title: '《史丹利的寓言》连走错门都有剧情',
    body: '旁白说史丹利走进左边那扇门，你却可以走进右边那扇。旁白会接着回应你的选择，连和叙述者唱反调本身都成了玩法。',
    source: 'Ars Technica《史丹利的寓言》评测',
  },
  {
    id: 'the-sims-architecture',
    title: '《模拟人生》的小人最早是来给房子打分的',
    body: '威尔·赖特最初想做一款盖房子的游戏，让虚拟住户住进去，用他们的生活表现反映设计好坏。后来，观察住户怎么生活成了游戏的主角。',
    source: 'ICON 威尔·赖特访谈',
  },
  {
    id: 'viewfinder-photo-world',
    title: '《取景器》能把照片里的路贴进现实',
    body: '拿起一张照片，对准眼前的场景放下，照片里的东西就会成为可进入的空间。一张带着楼梯的照片，能让你走到原本够不到的地方。',
    source: '《取景器》官方游戏页',
  },
  {
    id: 'gorogoa-picture-panels',
    title: '《画中世界》的画框就是拼图零件',
    body: '你可以重新摆放手绘画面，把原本分在两张图里的细节对到一起。拼对之后，画中的物体能在另一格里接上一段新的动作。',
    source: '《画中世界》官方游戏页',
  },
  {
    id: 'unpacking-life-story',
    title: '《Unpacking》讲故事靠一箱箱行李',
    body: '玩家把物件从搬家纸箱里取出来，再给它们找地方。哪些东西一直跟着主人，哪些只出现过一回，整理着整理着就能读出这个人的生活变化。',
    source: 'Witch Beam 官方游戏页',
  },
  {
    id: 'chants-of-sennaar-glyphs',
    title: '《巴别塔圣歌》让你从路牌猜一门语言',
    body: '在塔里遇见陌生文字时，可以观察路牌、人物动作和对话，再把猜出的含义记进笔记本。几个字一旦读懂，原来看不懂的场景也会出现新线索。',
    source: 'Focus Entertainment 玩法介绍',
  },
  {
    id: 'kirby-camera-hit',
    title: '卡比的攻击只要看着打中，就可能算命中',
    body: '《星之卡比 探索发现》会考虑卡比和镜头的位置。如果画面上看起来像是打中了，系统会让一些原本只差一点的攻击也命中。',
    source: '任天堂《开发者访谈》',
  },
  {
    id: 'animal-crossing-resetti-autosave',
    title: '《动物森友会》一开启自动存档，鼹鼠就少了份差事',
    body: '以前没存档就关游戏，下次回来会被鼹鼠先生训一顿。《集合啦！动物森友会》改用自动存档，开发者说，这等于让鼹鼠先生丢了原来那份工作。',
    source: '京极彩访谈报道',
  },
  {
    id: 'stardew-urchin-hat',
    title: '《星露谷物语》的海胆能戴帽子',
    body: '把海胆放进鱼缸之后，还可以把闲置的帽子交给它。海胆戴着帽子在缸里活动，玩家想换造型时也能把帽子取下来。',
    source: '《星露谷物语》Wiki 海胆条目',
  },
  {
    id: 'metroid-dread-emmi-hearing',
    title: '《密特罗德 生存恐惧》的追兵会听脚步',
    body: 'E.M.M.I. 能用视线和声音发现萨姆斯。被它抓住时还有很短的反击机会，但提示闪光的时机会变化，记住上次的节奏也未必来得及。',
    source: '任天堂《密特罗德》开发报告',
  },
  {
    id: 'ring-fit-offline-reps',
    title: 'Switch 睡着时，《健身环》还能偷偷记次数',
    body: '开启多任务模式后，可以关掉主机，拿着装有 Joy-Con 的健身环在别处做挤压和拉伸。下次打开游戏，离线做的动作次数还能用来领奖励。',
    source: '任天堂《健身环》多任务模式说明',
  },
  {
    id: 'wii-fit-two-scales',
    title: '《Wii Fit》的平衡板，原型是两台体重秤',
    body: '开发组让人一只脚踩一台秤，再把两边的读数接到电脑上。站上去试图让两边一样重，这个小实验后来成了平衡训练玩法的起点。',
    source: '任天堂《社长问》Wii Fit 访谈',
  },
  {
    id: 'warioware-pick-a-nose',
    title: '《瓦力欧制造》有一关专门比谁挖鼻孔挖得准',
    body: '初代《瓦力欧制造》的这道小关里，一根手指会在大鼻子下方滑动。玩家只有几秒钟，要看准它滑到鼻孔正下方的时机，再按键往上一戳。',
    source: 'GameSpot 初代《瓦力欧制造》评测',
  },
  {
    id: 'super-mario-64-lakitu-camera',
    title: '《超级马力欧 64》的摄影师是云上的球盖姆',
    body: '游戏把镜头变成了球盖姆兄弟手里的摄像机。他们会跟拍马力欧，你也能用手柄上的 C 键改变拍摄角度。',
    source: '任天堂《超级马力欧 64》说明书',
  },
]

// 抽蛋规则（GDD 13.1 重复规则）：一轮内不重复，抽完一轮再重置；
// 重置时保证新一轮第一颗不等于上一轮最后一颗，避免短时间内连续重复。
export function createFactBag(size: number) {
  let bag: number[] = []
  let last = -1

  return function draw(): number {
    if (bag.length === 0) {
      bag = Array.from({ length: size }, (_, index) => index)
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        const swap = bag[i]
        bag[i] = bag[j]
        bag[j] = swap
      }
      if (size > 1 && bag[size - 1] === last) {
        const swap = bag[0]
        bag[0] = bag[size - 1]
        bag[size - 1] = swap
      }
    }
    last = bag.pop() as number
    return last
  }
}
