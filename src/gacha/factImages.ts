type FactImage = {
  file: string
  alt: string
  caption: string
  width: number
  height: number
  credit?: { label: string; url: string }
}

export const factImages: Partial<Record<string, FactImage>> = {
  'mario-cloud-bush': {
    file: "mario-cloud-bush.webp",
    alt: "左右两块图形用相同的方格轮廓表示云和草丛，颜色不同。",
    caption: "示意图 · 相同块面，两套颜色",
    width: 1000,
    height: 353
  },
  'space-invaders-speed': {
    file: "space-invaders-speed.webp",
    alt: "左图六个敌人排成两行，右图只剩一个，配有更长的移动箭头。",
    caption: "示意图 · 敌人变少时，单帧需要更新的对象变少",
    width: 1000,
    height: 353
  },
  'konami-code': {
    file: "konami-code.webp",
    alt: "前三组分别是上上、下下、左右左右，最后按 B 和 A。",
    caption: "示意图 · 十个按键按顺序输入",
    width: 1000,
    height: 353
  },
  'pacman-ghosts': {
    file: "pacman-ghosts.webp",
    alt: "红追当前点，粉瞄前方，青结合红的位置，橙接近后折返。",
    caption: "示意图 · 四种追击思路",
    width: 1000,
    height: 679
  },
  'nintendo-cards': {
    file: "nintendo-cards.webp",
    alt: "昭和初期任天堂发行的花札纸牌，牌面印有花草与鸟兽。",
    caption: "昭和初期的任天堂花札",
    width: 960,
    height: 574,
    credit: {
      label: "Nintendo · 公有领域",
      url: "https://commons.wikimedia.org/wiki/File:Mushibana_by_Nintendo_(early_Sh%C5%8Dwa_era).jpg"
    }
  },
  'spacewar-starfield': {
    file: "spacewar-starfield.webp",
    alt: "计算机历史博物馆恢复运行的 PDP-1，圆形显示器上可见星点和飞船。",
    caption: "PDP-1 上运行的《Spacewar!》",
    width: 960,
    height: 646,
    credit: {
      label: "Joi Ito · CC BY 2.0",
      url: "https://commons.wikimedia.org/wiki/File:Spacewar!-PDP-1-20070512.jpg"
    }
  },
  'oregon-trail-classroom': {
    file: "oregon-trail-classroom.webp",
    alt: "Apple IIe 的绿色字符屏上是 1985 年版《俄勒冈之旅》的结算画面，列出补给、衣物和现金等项目。",
    caption: "1985 年 Apple IIe 版结算画面",
    width: 562,
    height: 750,
    credit: {
      label: "Vigilantcosmicpenguin · CC BY 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Apple_IIe_running_The_Oregon_Trail,_points_screen.jpg"
    }
  },
  'game-watch-dpad': {
    file: "game-watch-dpad.webp",
    alt: "橙色双屏 Game & Watch《大金刚》，下屏左侧是十字方向键。",
    caption: "Game & Watch《大金刚》实物",
    width: 696,
    height: 750,
    credit: {
      label: "Orlando105 · CC BY-SA 3.0",
      url: "https://commons.wikimedia.org/wiki/File:Game_and_watch_donkey_kong.JPG"
    }
  },
  'splatoon-tofu': {
    file: "splatoon-tofu.webp",
    alt: "黑白抽象方块分居两边，地面色块表示两边已涂到的区域。",
    caption: "示意图 · 两块方块在地面争夺面积",
    width: 725,
    height: 353
  },
  'minecraft-creeper-pig': {
    file: "minecraft-creeper-pig.webp",
    alt: "相同的长方体先横放再竖放，抽象表示模型坐标弄反后的身体变化。",
    caption: "示意图 · 躯干的长边改变方向",
    width: 1000,
    height: 353
  },
  'portal-student-project': {
    file: "portal-student-project.webp",
    alt: "左边箭头进入橙色门，右边箭头从蓝色门出来，两端有连线表示配对。",
    caption: "示意图 · 进入一端，从另一端出来",
    width: 725,
    height: 353
  },
  'super-mario-kart-split-screen': {
    file: "super-mario-kart-split-screen.webp",
    alt: "左边一幅画展示长直道，右边一块屏横向切成两个较短的赛道视角。",
    caption: "示意图 · 双人需要在一台主机上显示两个视角",
    width: 1000,
    height: 353
  },
  'pikmin-thought-chips': {
    file: "pikmin-thought-chips.webp",
    alt: "两个抽象小生物上方分别安装战斗芯片和治疗芯片。",
    caption: "示意图 · 换装不同芯片，分派不同任务",
    width: 1000,
    height: 353
  },
  'baba-sentence-rules': {
    file: "baba-sentence-rules.webp",
    alt: "规则完整时路径被墙截断；把属于句子的障碍词块推开后，路径越过墙。",
    caption: "示意图 · 移动规则块会改变通行条件",
    width: 1000,
    height: 353
  },
  'her-story-search': {
    file: "her-story-search.webp",
    alt: "抽象例子表示从录像听见车站后，把车站作为关键词，在另一批片段里找线索。",
    caption: "示意图 · 一句话带出下一轮检索",
    width: 1000,
    height: 353
  },
  'obra-dinn-pocket-watch': {
    file: "obra-dinn-pocket-watch.webp",
    alt: "左边怀表指向右边凝固的抽象场景，圆形箭头表示可以换角度绕看。",
    caption: "示意图 · 以怀表进入一个固定时刻",
    width: 1000,
    height: 353
  },
  'journey-anonymous-companion': {
    file: "journey-anonymous-companion.webp",
    alt: "两条不同颜色的徒步路线在途中合并，朝着远处同一个山顶延伸。",
    caption: "示意图 · 原本各走各的路线在途中相遇",
    width: 725,
    height: 353
  },
  'left-4-dead-director': {
    file: "left-4-dead-director.webp",
    alt: "非实测曲线先上升到强度门槛，缓和一段后再进入下一轮。",
    caption: "示意图 · 紧张度上升、达峰，再留出缓和段",
    width: 725,
    height: 353
  },
  'katamari-growing-ball': {
    file: "katamari-growing-ball.webp",
    alt: "左边小球旁有小物件，右边较大的球面附着多种物件，旁边再靠近一个大方块。",
    caption: "示意图 · 卷进更多物件后，可接住更大的东西",
    width: 1000,
    height: 353
  },
  'goose-stock-photo': {
    file: "goose-stock-photo.webp",
    alt: "一只橙嘴白色家鹅站在草地上，作为与游戏形象对照的参考照片。",
    caption: "白色家鹅参考照片",
    width: 567,
    height: 750,
    credit: {
      label: "JJ Harrison · CC BY-SA 3.0",
      url: "https://commons.wikimedia.org/wiki/File:Domestic_Goose.jpg"
    }
  },
  'ghost-of-tsushima-wind': {
    file: "ghost-of-tsushima-wind.webp",
    alt: "画面左侧是随风弯动的草和连续气流，右侧是地图上已选定的方向。",
    caption: "示意图 · 风向提示当前目的地",
    width: 725,
    height: 353
  },
  'labo-cardboard-piano': {
    file: "labo-cardboard-piano.webp",
    alt: "俯视简图左边一枚琴键下沉，右边红外相机发出光线并读取标记的位置变化。",
    caption: "示意图 · 纸键位移经反光标记传给红外相机",
    width: 1000,
    height: 353
  },
  'celeste-assist-speed': {
    file: "celeste-assist-speed.webp",
    alt: "两条时间轴上相同三个跳跃节点，辅助模式的节点间距更宽。",
    caption: "示意图 · 同一段动作允许更宽的反应时间",
    width: 1000,
    height: 353
  },
  'xbox-adaptive-controller': {
    file: "xbox-adaptive-controller.webp",
    alt: "白色 Xbox 自适应控制器正面有方向键和两枚大圆按钮。",
    caption: "Xbox 自适应控制器实物",
    width: 960,
    height: 720,
    credit: {
      label: "InclusiveGameLab · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:InclusiveGameLab_Xbox-Adaptive-Controller_4_CC-BY-SA_01.jpg"
    }
  },
  'forza-blind-driving': {
    file: "forza-blind-driving.webp",
    alt: "抽象弯道中小车偏向一侧，两侧音符用不同位置表示转弯与边线提示。",
    caption: "示意图 · 音调提示转弯，声像提示横向位置",
    width: 725,
    height: 353
  },
  'last-of-us-enhanced-listen': {
    file: "last-of-us-enhanced-listen.webp",
    alt: "从玩家位置向外的同心圈遇到右上物品，播放来自该方位的提示音。",
    caption: "示意图 · 扫描后，提示音从物品方位传来",
    width: 725,
    height: 353
  },
  'goldeneye-split-screen': {
    file: "goldeneye-split-screen.webp",
    alt: "屏幕切成四格，每格标有不同玩家编号和独立视角。",
    caption: "示意图 · 一台电视里同时放四个玩家视角",
    width: 725,
    height: 353
  },
  'hades-god-mode': {
    file: "hades-god-mode.webp",
    alt: "两根等宽伤害条，后一次承伤部分较短，抵消部分较长。",
    caption: "示意图 · 同样的伤害，被抵消的比例随失败提高",
    width: 1000,
    height: 353
  },
  'nintendogs-voice': {
    file: "nintendogs-voice.webp",
    alt: "从麦克风传出的波形连向抽象的小狗头像，表示用声音叫它回头。",
    caption: "示意图 · 收音与已经训练的呼叫关联",
    width: 1000,
    height: 353
  },
  'pacman-pizza-shape': {
    file: "pacman-pizza-shape.webp",
    alt: "俯视的圆披萨缺一角，被取走的一片摆在右侧。",
    caption: "示意图 · 取走一角后出现张口的轮廓",
    width: 725,
    height: 353
  },
  'tennis-for-two-oscilloscope': {
    file: "tennis-for-two-oscilloscope.webp",
    alt: "杜蒙示波器屏幕上的横线是球场，竖起的短线是球网。",
    caption: "布鲁克海文实验室的球场画面",
    width: 705,
    height: 626,
    credit: {
      label: "Brookhaven National Laboratory (BNL) · 公有领域",
      url: "https://commons.wikimedia.org/wiki/File:Tennis_For_Two_on_a_DuMont_Lab_Oscilloscope_Type_304-A.jpg"
    }
  },
  'magnavox-odyssey-overlays': {
    file: "magnavox-odyssey-overlays.webp",
    alt: "贴在电视上的半透明彩色印片，照片中摆出两种不同尺寸的游戏背景。",
    caption: "Odyssey 随机附送的屏幕贴片",
    width: 960,
    height: 480,
    credit: {
      label: "Evan-Amos · 公有领域",
      url: "https://commons.wikimedia.org/wiki/File:Magnavox-Odyssey-Overlays-Sizes.jpg"
    }
  },
  'game-boy-photo-printer': {
    file: "game-boy-photo-printer.webp",
    alt: "灰色 Game Boy 热敏打印机，照片纸从机身上方的狭缝输出。",
    caption: "Game Boy 热敏打印机实物",
    width: 543,
    height: 750,
    credit: {
      label: "Prime Blue · CC0",
      url: "https://commons.wikimedia.org/wiki/File:Game_Boy_Printer.png"
    }
  },
  'dreamcast-vmu-screen': {
    file: "dreamcast-vmu-screen.webp",
    alt: "Dreamcast VMU 记忆卡正面有液晶屏、方向键和两个圆形按键。",
    caption: "世嘉 VMU 记忆卡实物",
    width: 557,
    height: 750,
    credit: {
      label: "Evan-Amos · 公有领域",
      url: "https://commons.wikimedia.org/wiki/File:Sega-Dreamcast-VMU.jpg"
    }
  },
  'pokemon-trade-collection': {
    file: "pokemon-trade-collection.webp",
    alt: "两台通用掌机由连接线相连，上下两支箭头表示交换是双向的。",
    caption: "示意图 · 两台掌机连线互换",
    width: 725,
    height: 353
  },
  'simcity-map-editor': {
    file: "simcity-map-editor.webp",
    alt: "左边网格画出粗略道路，右侧在同一条道路旁长出房子和街区。",
    caption: "示意图 · 地图编辑的工具变成游戏的主要操作",
    width: 1000,
    height: 353
  },
  'breath-of-the-wild-2d': {
    file: "breath-of-the-wild-2d.webp",
    alt: "俯视方格示例中一块草地被点燃，火向相邻草方格传播，水隔在另一侧。",
    caption: "示意图 · 俯视原型可以快速试验物体之间的连锁反馈",
    width: 725,
    height: 353
  },
  'astros-playroom-ball-haptics': {
    file: "astros-playroom-ball-haptics.webp",
    alt: "两组概念波形分别表示密细的振动和稀疏而强的振动，并非设备实测。",
    caption: "示意图 · 不同材质对应不同振动模式",
    width: 1000,
    height: 353
  },
  'dead-space-spine-meter': {
    file: "dead-space-spine-meter.webp",
    alt: "抽象背影沿脊柱排列四段灯格，箭头标出玩家在背后看到的生命提示。",
    caption: "示意图 · 角色背部的亮条代替角落里的状态栏",
    width: 725,
    height: 353
  },
  'hellblade-binaural': {
    file: "hellblade-binaural.webp",
    alt: "发声点在人物头部左前方，左耳和右耳分别收到不同路径的声音。",
    caption: "示意图 · 两个收音点保留声音抵达双耳的差异",
    width: 725,
    height: 353
  },
  'rez-beat-synesthesia': {
    file: "rez-beat-synesthesia.webp",
    alt: "上排多组颜色块，下排是相同横轴上的音符脉冲，竖线标出对应点。",
    caption: "示意图 · 色彩脉冲和音效跟随同一组拍点",
    width: 725,
    height: 353
  },
  'necrodancer-beat-movement': {
    file: "necrodancer-beat-movement.webp",
    alt: "四拍各有一个跳格点，示例依次向右、向右、向上，再等待一拍。",
    caption: "示意图 · 动作与节拍共用时间格",
    width: 725,
    height: 353
  },
  'lumines-timeline': {
    file: "lumines-timeline.webp",
    alt: "左图有一个二乘二同色方块，竖线还没到，右图显示扫过后的空位。",
    caption: "示意图 · 同色方格被清除线扫过后才消失",
    width: 1000,
    height: 353
  },
  'monkey-island-imuse': {
    file: "monkey-island-imuse.webp",
    alt: "A 场景的音乐线在节拍交界接入 B 场景，保留节奏连续。",
    caption: "示意图 · 配乐在音乐节点跟上场景变化",
    width: 725,
    height: 353
  },
  'alyx-bottle-shader': {
    file: "alyx-bottle-shader.webp",
    alt: "瓶子一正一斜，瓶内的液面仍在画面里接近水平，说明瓶体方向与液面方向分别变化。",
    caption: "示意图 · 瓶身倾斜时，材质重新计算液面",
    width: 1000,
    height: 353
  },
  'outer-wilds-loop': {
    file: "outer-wilds-loop.webp",
    alt: "三枚时间刻度围成一圈，玩家从已知线索出发，在另一次循环改选到访时刻。",
    caption: "示意图 · 同一个地点在循环中会经过不同状态",
    width: 725,
    height: 353
  },
  'the-witness-perspective': {
    file: "the-witness-perspective.webp",
    alt: "左边三个片段错位，右边三个原样片段在投影视角下对齐成路径。",
    caption: "示意图 · 换个站位，分散的线段可以接起来",
    width: 1000,
    height: 353
  },
  'stanley-parable-narrator': {
    file: "stanley-parable-narrator.webp",
    alt: "旁白说走左门，分支一是照做，分支二是选右门并引出另一个旁白反应。",
    caption: "示意图 · 同一条旁白指令可以接出两段剧情",
    width: 725,
    height: 353
  },
  'the-sims-architecture': {
    file: "the-sims-architecture.webp",
    alt: "左边是一套抽象平面布置，右边住户在走廊、用餐区和出口移动的路径。",
    caption: "示意图 · 以住户表现反馈房屋布局",
    width: 1000,
    height: 353
  },
  'viewfinder-photo-world': {
    file: "viewfinder-photo-world.webp",
    alt: "左边相纸里只画了一段楼梯，右边同样的楼梯轮廓插在两层平台之间。",
    caption: "示意图 · 一张照片进入空间后成为可走的楼梯",
    width: 1000,
    height: 353
  },
  'gorogoa-picture-panels': {
    file: "gorogoa-picture-panels.webp",
    alt: "左边两幅画框中的路径上下错开，右边移动其中一幅画框后线形在边缘相接。",
    caption: "示意图 · 相邻画框里的线形可以接成一条路",
    width: 1000,
    height: 353
  },
  'unpacking-life-story': {
    file: "unpacking-life-story.webp",
    alt: "第一次搬家和下一次搬家各有一个箱子，同一盏灯在两次搬家中都出现。",
    caption: "示意图 · 重复出现的行李可以追踪人物变化",
    width: 1000,
    height: 353
  },
  'chants-of-sennaar-glyphs': {
    file: "chants-of-sennaar-glyphs.webp",
    alt: "自制虚构符号出现在门牌上，随后记到笔记上，对照其他线索来验证意思。",
    caption: "示意图 · 先从环境猜字，再用其他出现的地方检验",
    width: 1000,
    height: 353
  },
  'kirby-camera-hit': {
    file: "kirby-camera-hit.webp",
    alt: "俯视平台里目标和攻击点有小间距，画面投影把两者靠近，外环表示命中补偿。",
    caption: "示意图 · 画面看似相接时，也计入一个补偿范围",
    width: 1000,
    height: 353
  },
  'animal-crossing-resetti-autosave': {
    file: "animal-crossing-resetti-autosave.webp",
    alt: "左边手动存档需要玩家按键，右边循环箭头表示系统自动保存。",
    caption: "示意图 · 自动存档把保存动作交给系统",
    width: 1000,
    height: 353
  },
  'stardew-urchin-hat': {
    file: "stardew-urchin-hat.webp",
    alt: "原画风以外的简图，展示一只圆圆的海胆举着一顶帽子，右侧是鱼缸里的海草。",
    caption: "示意图 · 戴帽子的鱼缸海胆",
    width: 725,
    height: 353
  },
  'metroid-dread-emmi-hearing': {
    file: "metroid-dread-emmi-hearing.webp",
    alt: "左侧活动脚印周围有声音扩散环，右侧带探测器的抽象追兵收到声音方向。",
    caption: "示意图 · 脚步先泄露了位置",
    width: 725,
    height: 353
  },
  'ring-fit-offline-reps': {
    file: "ring-fit-offline-reps.webp",
    alt: "黑色 Ring-Con 健身环，顶端有 Joy-Con 卡槽，两侧包裹握把。",
    caption: "Ring-Con 健身环实物",
    width: 916,
    height: 750,
    credit: {
      label: "Kyu3a · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Ring-Con_of_RingFit_Adventure.jpg"
    }
  },
  'wii-fit-two-scales': {
    file: "wii-fit-two-scales.webp",
    alt: "量产版白色 Wii 平衡板，双脚站上同一块板来测量重心变化。",
    caption: "量产版 Wii 平衡板",
    width: 960,
    height: 720,
    credit: {
      label: "Dddeco · CC BY 2.5",
      url: "https://commons.wikimedia.org/wiki/File:Wii_Balance_Board.JPG"
    }
  },
  'warioware-pick-a-nose': {
    file: "warioware-pick-a-nose.webp",
    alt: "简图里代表手指的游标从下方滑过两个圆孔，正对左孔时向上移动。",
    caption: "示意图 · 移动指针与目标对齐时按键",
    width: 725,
    height: 353
  },
  'super-mario-64-lakitu-camera': {
    file: "super-mario-64-lakitu-camera.webp",
    alt: "左侧的摄像机与抽象人物相连，虚线视野往前扫，表示玩家能改变旁观角度。",
    caption: "示意图 · 把摄像机想成跟着人物移动的角色",
    width: 725,
    height: 353
  },
}
