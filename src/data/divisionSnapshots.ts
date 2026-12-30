export type RegimeSnapshot = {
  year: string;
  note: string;
  lanes: [region: string, name: string, context: string, event: string][];
  evidence?: {title:string;locator:string;url:string}[];
};

// Snapshots after the named year's main changes; the labels refer to major regimes.
export const divisionSnapshots: RegimeSnapshot[] = [
  {
    "year": "304年",
    "note": "西晋尚未灭亡，北方与西南已经出现独立政权。",
    "lanes": [
      [
        "中原",
        "西晋 · 洛阳",
        "晋惠帝仍在位，宗室诸王内战。",
        "eight-princes"
      ],
      [
        "并州",
        "汉 · 刘渊",
        "刘渊自称汉王。",
        "sixteen-beginnings"
      ],
      [
        "西南",
        "成国前身 · 成都",
        "李雄称成都王。",
        "sixteen-beginnings"
      ]
    ]
  },
  {
    "year": "318年",
    "note": "长安的西晋朝廷覆亡后，晋的国号在江南延续。",
    "lanes": [
      [
        "北方",
        "汉 · 平阳及关中",
        "汉国内部动荡，刘曜次年（319）改国号为赵。石勒在东部经营。",
        "sixteen-beginnings"
      ],
      [
        "江南",
        "东晋 · 建康",
        "司马睿即皇帝位。",
        "eastern-jin"
      ],
      [
        "西南",
        "成 · 成都",
        "李雄统治益州。",
        "sixteen-beginnings"
      ]
    ]
  },
  {
    "year": "376年",
    "note": "前秦刚刚统一北方大部，东晋仍在江南。",
    "lanes": [
      [
        "北方",
        "前秦 · 长安",
        "前凉、代等政权被并入，前秦也控制梁益地区。",
        "former-qin-unified"
      ],
      [
        "江南",
        "东晋 · 建康",
        "谢安等主持朝廷，江淮边防继续经营。",
        "fei-river"
      ]
    ]
  },
  {
    "year": "383年",
    "note": "淝水战败后前秦仍存在，次年起北方政局继续变化。",
    "lanes": [
      [
        "北方",
        "前秦 · 战败后",
        "苻坚撤回；从次年起，原附属军事力量陆续建立后燕、后秦等。",
        "fei-river"
      ],
      [
        "江南",
        "东晋 · 建康",
        "谢石、谢玄等率军获胜，江南政权继续存在。",
        "fei-river"
      ]
    ]
  },
  {
    "year": "439年",
    "note": "十六国主要政权竞争告一段落，南北分别由魏与刘宋统治。",
    "lanes": [
      [
        "北方",
        "北魏 · 平城",
        "拓跋焘取姑臧，北凉都城陷落，北方主要区域归北魏；部分残余力量继续活动。",
        "north-unified"
      ],
      [
        "江南",
        "刘宋 · 建康",
        "宋文帝刘义隆在位，国号为宋。",
        "liu-song"
      ]
    ]
  },
  {
    "year": "535年",
    "note": "北魏分裂，东西魏分别拥有自己的皇帝和军政集团。",
    "lanes": [
      [
        "北方东部",
        "东魏 · 邺",
        "元善见为帝，高欢掌军政。",
        "six-towns"
      ],
      [
        "北方西部",
        "西魏 · 长安",
        "元宝炬为帝，宇文泰掌军政。",
        "six-towns"
      ],
      [
        "江南",
        "梁 · 建康",
        "梁武帝萧衍在位。",
        "southern-succession"
      ]
    ]
  },
  {
    "year": "557年",
    "note": "北周取代西魏，陈取代南梁，北齐仍在北方东部。",
    "lanes": [
      [
        "北方东部",
        "北齐 · 邺",
        "高氏于550年取代东魏。",
        "north-qi-zhou"
      ],
      [
        "北方西部",
        "北周 · 长安",
        "宇文觉代西魏。",
        "north-qi-zhou"
      ],
      [
        "江南",
        "陈 · 建康",
        "陈霸先代梁；江陵另有西梁。",
        "houjing"
      ]
    ]
  },
  {
    "year": "577年",
    "note": "北周已灭北齐，但陈朝与西梁仍然存在。",
    "lanes": [
      [
        "北方",
        "北周 · 长安",
        "周武帝宇文邕统一北方。",
        "north-qi-zhou"
      ],
      [
        "江南",
        "陈 · 建康",
        "陈朝继续统治长江下游等地区。",
        "houjing"
      ],
      [
        "江陵",
        "西梁 · 江陵",
        "萧氏西梁依附北周。",
        "sui-start"
      ]
    ]
  },
  {
    "year": "589年",
    "note": "陈亡，隋朝统一南北，岭南等地区的接管随后继续。",
    "lanes": [
      [
        "主要统一政权",
        "隋 · 大兴",
        "隋文帝杨坚，隋军攻克建康。",
        "sui-unification"
      ],
      [
        "江南",
        "陈亡 · 建康",
        "后主陈叔宝被俘，州县陆续归入隋。",
        "sui-unification"
      ]
    ]
  }
];
