import type { ClueDef, SceneDef } from "@/lib/types";

export const AMOM_SCENARIO = {
  scenarioId: "amom" as const,
  title: "疯狂的山脉（单人调查 DEMO）",
  tagline: "学术、远征与不可名状的回声。",
};

export const AMOM_SCENES: SceneDef[] = [
  {
    sceneId: "S1_ARCHIVES",
    title: "米斯卡托尼克大学 · 档案室",
    type: "hub",
    publicIntro:
      "灯光在尘埃里呈现出缓慢的雪。档案室的空气带着纸张和胶水的味道，仿佛每一次呼吸都在吞咽旧时代。你被一份被“删节”的南极报告吸引——那些被抹去的段落，像被刮掉的皮肤，留下发白的底色。",
    interactiveAnchors: ["旧报剪辑", "地质报告", "删节的远征报告", "失踪名单", "赞助人往来信"],
    cluePool: ["C1", "C2", "C3"],
    gates: {
      leave: {
        S2_BRIEFING: { type: "either", anyOf: [{ type: "clues", requiresClues: ["C2"] }, { type: "check", skill: "libraryUse", difficulty: "regular" }] },
      },
    },
    bgmTag: "base",
    voiceMoments: [],
  },
  {
    sceneId: "S2_BRIEFING",
    title: "远征筹备会 · 赞助人会谈",
    type: "investigation",
    publicIntro:
      "会议室里有人刻意把窗帘拉得更紧，仿佛南极的风会从城市的玻璃缝里钻进来。领队谈论补给、航线、科学意义；赞助人则只关心“成果”和“保密”。你注意到几句闪烁其词，像避开锋利的词汇。",
    interactiveAnchors: ["领队", "赞助人", "飞行员", "摄影师", "保密条款"],
    cluePool: ["C4", "C5"],
    gates: {
      enter: { type: "none" },
      leave: {
        S3_VOYAGE: { type: "clues", requiresClues: ["C4"] },
      },
    },
    bgmTag: "base",
    voiceMoments: [],
  },
  {
    sceneId: "S3_VOYAGE",
    title: "南极航程 · 补给站",
    type: "travel",
    publicIntro:
      "船身在黑海里发出疲惫的呻吟。越往南，白昼越像被漂白过的纸；夜晚则被风撕成碎片。电台偶尔吐出几段杂讯——不连贯，却隐约有某种“节律”，像远处有人用牙齿敲击玻璃。",
    interactiveAnchors: ["电台", "天气日志", "队员梦魇", "甲板", "补给清单"],
    cluePool: ["C6"],
    gates: {
      leave: { S4_BASE: { type: "none" } },
    },
    bgmTag: "tension",
    voiceMoments: [],
  },
  {
    sceneId: "S4_BASE",
    title: "内陆基地 · 第一批样本",
    type: "investigation",
    publicIntro:
      "内陆基地像插在冰原上的一枚钉子。发电机的嗡鸣持续不断，像某种不愿停下的心跳。样本箱被搬进临时实验区，箱盖掀开的瞬间，冷气和一股难以描述的腥甜味同时涌出。",
    interactiveAnchors: ["样本箱", "照片底片", "地形图", "队员精神状态", "实验记录"],
    cluePool: ["C7", "C8"],
    gates: {
      leave: { S5_STORM_CAMP: { type: "clues", requiresClues: ["C7"] } },
    },
    bgmTag: "tension",
    voiceMoments: [
      {
        id: "VM_S4_ENTER",
        trigger: "scene_enter",
        ttsText:
          "发电机的嗡鸣像一颗不愿停下的心脏。你忽然意识到，在这片冰原上，任何“多余的声音”都显得刺耳——包括你自己的呼吸。",
      },
      {
        id: "VM_C8_REVEAL",
        trigger: "clue_reveal",
        clueId: "C8",
        ttsText:
          "那不是任何你认识的生命形态。更糟的是：它曾被以近乎“熟练”的手法处理过——像是某种古老的外科手术，目标并非拯救，而是拆解。",
      },
    ],
  },
  {
    sceneId: "S5_STORM_CAMP",
    title: "风暴 · 失联营地",
    type: "revelation",
    publicIntro:
      "风暴把世界压成一团噪音。你循着坐标抵达失联营地时，帐篷被撕开得像破旧的肺叶；雪地上没有血迹，却有某些“痕迹”让你不愿仔细辨认。你能听见自己心脏的撞击声，比风更真实。",
    interactiveAnchors: ["帐篷残骸", "地上的痕迹", "遗落的记录", "被切割的器材", "无线电残件"],
    cluePool: ["C9"],
    gates: {
      leave: { S6_MOUNTAIN_GATE: { type: "clues", requiresClues: ["C9"] } },
    },
    bgmTag: "dread",
    voiceMoments: [
      {
        id: "VM_SAN_HARD",
        trigger: "san_loss",
        sanThreshold: 5,
        ttsText:
          "你的胃部收缩，仿佛身体先于理智做出了判断。风在耳边尖叫，而你脑海里却只剩一个念头：这里发生的事，不该发生在人类的尺度里。",
      },
    ],
  },
  {
    sceneId: "S6_MOUNTAIN_GATE",
    title: "黑色山脉脚下 · 禁忌入口",
    type: "revelation",
    publicIntro:
      "山脉的颜色不像岩石，更像冻住的阴影。你在冰壁与裸露的黑石之间发现一道不自然的“断面”，符号的边缘锋利得像新切开的玻璃——它们并不属于地质年代，而像是某种刻意的语言。",
    interactiveAnchors: ["壁画碎片", "石质门楣", "符号", "地形裂缝", "撤退路线"],
    cluePool: ["C10"],
    gates: {
      leave: {
        S7_RUINS: {
          type: "either",
          anyOf: [
            { type: "check", skill: "occult", difficulty: "regular" },
            { type: "check", skill: "libraryUse", difficulty: "regular" },
          ],
        },
      },
    },
    bgmTag: "revelation",
    voiceMoments: [
      {
        id: "VM_S6_ENTER",
        trigger: "scene_enter",
        ttsText:
          "黑色山脉像一排竖起的牙齿。你突然明白：这里并非等待被发现，而是等待被重新记起——而记起本身，可能就是一种诅咒。",
      },
    ],
  },
  {
    sceneId: "S7_RUINS",
    title: "遗迹深处 · 壁画的真相",
    type: "revelation",
    publicIntro:
      "通道的角度让人困惑：它们像在拒绝你熟悉的方向感。墙面上有连贯的刻痕，仿佛某个文明把自己的历史刻在这里，却又把最关键的部分藏进你理解能力的死角。你的手电光束扫过时，影子像活物一样移动。",
    interactiveAnchors: ["连环壁画", "标本槽", "器具", "回廊", "记号与对照"],
    cluePool: ["C11"],
    gates: {
      leave: { S8_CONTACT_ENDING: { type: "clues", requiresClues: ["C11"] } },
    },
    bgmTag: "revelation",
    voiceMoments: [
      {
        id: "VM_S7_ENTER",
        trigger: "scene_enter",
        ttsText:
          "你走进的并不是一座建筑，而是一段被封存的历史。空气里没有尘埃，只有某种古老的、被压抑的安静，像在等待你犯错。",
      },
      {
        id: "VM_C11_REVEAL",
        trigger: "clue_reveal",
        clueId: "C11",
        ttsText:
          "壁画讲述的不是神话，而是“曾经的日常”。你看到他们的城市、他们的创造、他们的失败——以及他们在黑色山脉下留下的最后一条路。最可怕的不是他们存在过，而是：他们并未真正离开。",
      },
    ],
  },
  {
    sceneId: "S8_CONTACT_ENDING",
    title: "第一接触 · 撤离与结局",
    type: "end",
    publicIntro:
      "你听见某种声音：不是脚步，也不是风。它更像是空间本身在收缩时发出的摩擦。回声从远处传来，却仿佛贴着你的耳膜。你知道自己必须做出选择：继续、带走证据、或者——活着离开。",
    interactiveAnchors: ["撤离路线", "证据", "电台", "队员呼喊", "黑暗深处"],
    cluePool: ["C12"],
    gates: { leave: {} },
    bgmTag: "end",
    voiceMoments: [
      {
        id: "VM_FIRST_CONTACT",
        trigger: "first_contact",
        ttsText:
          "你终于理解了“接触”的含义：不是你看见了什么，而是有什么——开始注意到你。",
      },
      {
        id: "VM_ENDING",
        trigger: "ending",
        ttsText:
          "真相并不需要被相信。它只需要存在，并在某个夜晚，回到你的梦里。",
      },
    ],
  },
];

export const AMOM_CLUES: ClueDef[] = [
  {
    clueId: "C1",
    name: "删节处的注记",
    kind: "document",
    sceneId: "S1_ARCHIVES",
    revealText:
      "你在删节报告的空白处发现铅笔压痕。用侧光照射后，几行几乎不可见的字浮现：\n“不要相信‘空白’。它是被刮掉的皮肤。”\n落款是一位你熟悉的校友，字迹颤抖。",
    gmNotes: "用来建立“删节/保密”主题，为后续壁画真相埋伏笔。",
    requirements: { type: "none" },
    once: true,
    tags: ["expedition", "secrecy"],
  },
  {
    clueId: "C2",
    name: "模糊坐标与山脉轮廓",
    kind: "document",
    sceneId: "S1_ARCHIVES",
    revealText:
      "旧报夹页里有一张折得发脆的航线草图。坐标被墨水涂抹过，但山脉轮廓仍清晰：一段锯齿般的黑线，旁边写着“像齿——但更像门”。",
    gmNotes: "这是推进到筹备会/远征的主要门槛线索。",
    requirements: { type: "check", skill: "libraryUse", difficulty: "easy" },
    once: true,
    tags: ["expedition", "map"],
  },
  {
    clueId: "C3",
    name: "不合常理的图样",
    kind: "document",
    sceneId: "S1_ARCHIVES",
    revealText:
      "一份边角烧焦的拓印纸上有重复的图样：五角放射、弯曲的节段、像海百合又像齿轮。你越看越觉得它并非装饰，而是某种符号系统的“字母”。",
    gmNotes: "与 S6 的符号对应，允许通过图书馆 + occult 的组合理解入口。",
    requirements: { type: "none" },
    once: true,
    tags: ["symbols", "elder-things"],
  },
  {
    clueId: "C4",
    name: "补给与保密条款",
    kind: "document",
    sceneId: "S2_BRIEFING",
    revealText:
      "保密条款强调“任何发现须先交由赞助方审阅”。而补给清单上却出现与科学调查无关的项目：额外的密封箱、未登记的化学试剂，以及一套过量的摄影耗材。",
    gmNotes: "离开 S2 的硬门槛线索；也用于玩家质疑动机时的合理支撑。",
    requirements: { type: "none" },
    once: true,
    tags: ["secrecy", "sponsor"],
  },
  {
    clueId: "C5",
    name: "未寄出的信",
    kind: "document",
    sceneId: "S2_BRIEFING",
    revealText:
      "你在废纸篓底部找到一封揉皱的信。\n“如果我们真的找到了什么……不要把它带回去。它会跟着你，像冰里的一根刺。”\n信的署名被撕掉了。",
    gmNotes: "强化恐怖预期，让玩家在后续选择“带不带证据”时有心理重量。",
    requirements: { type: "check", skill: "psychology", difficulty: "regular" },
    once: true,
    tags: ["warning"],
  },
  {
    clueId: "C6",
    name: "电台杂讯的节律",
    kind: "observation",
    sceneId: "S3_VOYAGE",
    revealText:
      "杂讯里夹杂着不自然的停顿与重复，像一种被切碎的语言。你记录下节拍后发现它并非随机：间隔呈现某种“对称性”。这让你想起数学里令人不适的优美。",
    gmNotes: "为“非人智能/语言”铺垫，后面可用作 SAN 检定理由或象征。",
    requirements: { type: "check", skill: "listen", difficulty: "regular" },
    once: true,
    tags: ["signal", "pattern"],
  },
  {
    clueId: "C7",
    name: "航拍照片的几何错误",
    kind: "photo",
    sceneId: "S4_BASE",
    revealText:
      "航拍照片里，山脉投下的阴影方向与太阳角度对不上。更诡异的是：阴影边缘像被尺子切过一样笔直，仿佛某种巨大结构在“折叠”光线。",
    gmNotes: "允许玩家推进到风暴与失联营地；也作为 navigate 检定的叙事依据。",
    requirements: { type: "check", skill: "spotHidden", difficulty: "regular" },
    once: true,
    tags: ["mountains", "geometry"],
  },
  {
    clueId: "C8",
    name: "样本的“手术痕”",
    kind: "artifact",
    sceneId: "S4_BASE",
    revealText:
      "样本组织结构呈现出一种令人发冷的“规律”：切面干净得不合常理，像被某种工具拆解。它的形态远离地球生命的谱系，却又在某些部分显得……过于熟悉，像刻意模拟。",
    gmNotes: "第一波强恐怖线索；建议触发 SAN 0/1 或 1/1d3。",
    requirements: { type: "check", skill: "libraryUse", difficulty: "hard" },
    once: true,
    tags: ["biology", "elder-things"],
    sanImpact: { lossOnReveal: "0/1" },
  },
  {
    clueId: "C9",
    name: "失联营地的最后一页",
    kind: "document",
    sceneId: "S5_STORM_CAMP",
    revealText:
      "日志的最后一页被雪水泡得发胀，字迹断裂。\n“它们不是动物。”\n“它们知道我们在想什么。”\n“不要——”\n句子在这里被一条深深的划痕截断，像有人用力把真相刮出纸面。",
    gmNotes: "推进到山脉入口的关键线索；可作为 SAN 损失触发点。",
    requirements: { type: "none" },
    once: true,
    tags: ["camp", "warning"],
    sanImpact: { lossOnReveal: "0/1" },
  },
  {
    clueId: "C10",
    name: "符号与拓印的对应",
    kind: "observation",
    sceneId: "S6_MOUNTAIN_GATE",
    revealText:
      "你把拓印纸上的图样与门楣符号一一比对，发现对应关系几乎完美。它们像是某种“标识”，不是装饰。你忽然产生一种荒谬的感觉：你站在一扇被标记好的门前，而门并非为你而设。",
    gmNotes: "作为进入遗迹的前置理解线索。",
    requirements: { type: "requiresClues", requiresClues: ["C3"] },
    once: true,
    tags: ["symbols", "gate"],
  },
  {
    clueId: "C11",
    name: "壁画的文明史",
    kind: "document",
    sceneId: "S7_RUINS",
    revealText:
      "壁画并非神话：它以近乎工程图的方式记录了一个文明的起落。你看见它们在冰原之前就已存在，看见它们“制造”生命，看见它们与某种蠕动的黑暗发生战争。\n最后一段壁画被刻得更深：像恐惧本身压住了刻刀。",
    gmNotes: "核心真相拼图线索，允许进入结局场景。",
    requirements: { type: "check", skill: "occult", difficulty: "hard" },
    once: true,
    tags: ["history", "truth"],
    sanImpact: { lossOnReveal: "0/1" },
  },
  {
    clueId: "C12",
    name: "底片里的“多余形体”",
    kind: "photo",
    sceneId: "S8_CONTACT_ENDING",
    revealText:
      "你在相机底片上看到一团“多余”的形体：它不在取景器里，却被记录下来。轮廓像花状的放射，又像折叠的器官。你无法确定那是光学瑕疵，还是某种你本不该看见的存在，借由胶片留下了影子。",
    gmNotes: "结局证据。拥有它可达成“带回证据”的结局分支，但更容易触发 SAN 风险。",
    requirements: { type: "none" },
    once: true,
    tags: ["evidence", "ending"],
    sanImpact: { lossOnReveal: "0/1" },
  },
];

export const AMOM_SCENE_BY_ID: Record<string, SceneDef> = Object.fromEntries(
  AMOM_SCENES.map((s) => [s.sceneId, s]),
);

export const AMOM_CLUE_BY_ID: Record<string, ClueDef> = Object.fromEntries(
  AMOM_CLUES.map((c) => [c.clueId, c]),
);

