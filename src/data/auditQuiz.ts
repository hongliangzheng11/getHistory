import type { QuizQuestion } from './quiz';

// Comparison questions never prove mastery of a single historical article.
export const AUDIT_QUESTIONS: QuizQuestion[] = [
  {
    "id": "audit-study-liangzhu",
    "kind": "evidence",
    "unit": "origins",
    "sourceEventIds": [
      "event-audit-liangzhu",
      "event-five-emperors"
    ],
    "relatedId": "event-audit-liangzhu",
    "anchor": "从传说之外的证据开始",
    "question": "良渚古城与五帝传说同时学习时，哪一种判断最严谨？",
    "options": [
      "有城址便能确定城主是某一位传说帝王",
      "考古遗址证明当时存在复杂社会，但未必能确认传说人物身份",
      "五帝传说没有价值，因此不必阅读"
    ],
    "answer": 1,
    "explanation": "良渚水利、墓葬和玉器支持复杂社会的认识；文献传说与遗址的具体人物对应仍需独立证据。",
    "topics": [
      "event-audit-liangzhu",
      "event-five-emperors"
    ]
  },
  {
    "id": "audit-study-zhou-qin",
    "kind": "cause",
    "unit": "origins",
    "sourceEventIds": [
      "event-zz-fengjian",
      "event-qin-unification"
    ],
    "relatedId": "event-zz-fengjian",
    "anchor": "历史背景",
    "question": "周初分封与秦统一后的郡县治理，最重要的制度差别是什么？",
    "options": [
      "地方官员与统治中心的关系、职位承继及任免方式不同",
      "两者都不需要地方行政组织",
      "两者都由地方君主世袭独立统治"
    ],
    "answer": 0,
    "explanation": "分封以册命和诸侯联系为主，郡县的地方官员受中央任免和行政体系约束。",
    "topics": [
      "event-zz-fengjian",
      "event-qin-unification"
    ]
  },
  {
    "id": "audit-study-land",
    "kind": "cause",
    "unit": "division",
    "sourceEventIds": [
      "event-me-jin-land",
      "event-northern-wei-land",
      "event-two-tax"
    ],
    "relatedId": "event-me-jin-land",
    "anchor": "占田与课田的差别",
    "question": "西晋占田课田、北魏均田和唐代两税法为何不能简单写成同一制度？",
    "options": [
      "三个制度都规定所有土地绝对平均",
      "三者的时代、土地安排和征税对象完全相同",
      "分别处理土地占有、授田及财政征收等问题，具体规则和社会条件不同"
    ],
    "answer": 2,
    "explanation": "制度变化取决于户籍、土地与国家收入；占田课田和均田不完全相同，两税法又调整征收依据。",
    "topics": [
      "event-me-jin-land",
      "event-northern-wei-land",
      "event-two-tax"
    ]
  },
  {
    "id": "audit-study-selection",
    "kind": "cause",
    "unit": "han",
    "sourceEventIds": [
      "event-ae-han-taixue",
      "event-ae-yuan-exam"
    ],
    "relatedId": "event-ae-han-taixue",
    "anchor": "学术与政治关系",
    "question": "汉代太学、察举与元代科举放在一起比较，哪个判断正确？",
    "options": [
      "太学、察举、科举都由郡国按同一考试程序选拔",
      "分别包含教育考核、地方推荐和考试选才，且各时代另有任官渠道",
      "元科举是汉武帝设置太学时即已完整建立的制度"
    ],
    "answer": 1,
    "explanation": "太学以官学培养及考核为主，察举重地方推荐，元科举则通过明确的考试程序选拔；均非唯一任官渠道。",
    "topics": [
      "event-ae-han-taixue",
      "event-ae-yuan-exam"
    ]
  },
  {
    "id": "audit-study-jiangnan",
    "kind": "cause",
    "unit": "song",
    "sourceEventIds": [
      "event-audit-song-south-economy",
      "event-eastern-jin"
    ],
    "relatedId": "event-audit-song-south-economy",
    "anchor": "什么是经济重心南移",
    "question": "东晋南迁与宋代经济重心南移之间应如何理解？",
    "options": [
      "南迁人口与江南生产长期发展相关，宋代经济变化还涉及城市、市场与南北形势",
      "东晋建康建立当日全国经济重心已经完成南移",
      "南渡后的政治变化与江南商业无关"
    ],
    "answer": 0,
    "explanation": "东晋侨户与南方原有居民共同推动开发；宋时稻作、城市、漕运和财政的长期变化使南方作用进一步增强。",
    "topics": [
      "event-audit-song-south-economy",
      "event-eastern-jin"
    ]
  },
  {
    "id": "audit-study-money",
    "kind": "cause",
    "unit": "song",
    "sourceEventIds": [
      "event-me-song-jiaozi",
      "event-republic-fabi",
      "event-audit-gold-yuan"
    ],
    "relatedId": "event-me-song-jiaozi",
    "anchor": "信用和流通边界",
    "question": "交子、法币和金圆券的共同学习线索是什么？",
    "options": [
      "发行纸币可以永久消除财政赤字",
      "三个币制都是由同一朝代和机构发行",
      "货币流通不仅依靠法令，还与发行纪律、信用和商品供给相关"
    ],
    "answer": 2,
    "explanation": "货币制度可以减少交易成本、统一流通，但过度发行及财政失衡会侵蚀公众信用。",
    "topics": [
      "event-me-song-jiaozi",
      "event-republic-fabi",
      "event-audit-gold-yuan"
    ]
  },
  {
    "id": "audit-study-qing",
    "kind": "cause",
    "unit": "empire",
    "sourceEventIds": [
      "event-audit-qing-jiaqing",
      "event-audit-daoguang-silver"
    ],
    "relatedId": "event-audit-qing-jiaqing",
    "anchor": "财政与官场的问题",
    "question": "嘉庆财政压力与道光银钱危机应如何建立联系？",
    "options": [
      "它们是两个阶段的治理压力：前者包括起事、军费和行政成本，后者还涉及银钱兑换及对外贸易",
      "白莲教起事与鸦片贸易发生在同一事件中",
      "嘉庆年间所有经济压力均由银钱比价造成"
    ],
    "answer": 0,
    "explanation": "两者相互衔接但不应合并为一个原因。分析清代长期财政和贸易变化，须区分各自背景与时代。",
    "topics": [
      "event-audit-qing-jiaqing",
      "event-audit-daoguang-silver"
    ]
  },
  {
    "id": "audit-study-revolution",
    "kind": "cause",
    "unit": "modern",
    "sourceEventIds": [
      "event-audit-nanchang-august",
      "event-audit-jinggangshan",
      "event-audit-long-march"
    ],
    "relatedId": "event-audit-nanchang-august",
    "anchor": "由起义转向根据地",
    "question": "南昌起义、井冈山根据地与长征之间如何形成历史脉络？",
    "options": [
      "都是同一天发生的同一次会议",
      "由组织与道路探索走向根据地发展，再经历根据地压力下的战略转移",
      "长征结束后才第一次探索根据地"
    ],
    "answer": 1,
    "explanation": "三者属于不同阶段；理解组织、社会政策与政治环境的变化比单记年月更有价值。",
    "topics": [
      "event-audit-nanchang-august",
      "event-audit-jinggangshan",
      "event-audit-long-march"
    ]
  },
  {
    "id": "audit-study-cooperation",
    "kind": "evidence",
    "unit": "modern",
    "sourceEventIds": [
      "event-first-cooperation",
      "event-xian-incident"
    ],
    "relatedId": "event-first-cooperation",
    "anchor": "合作方式怎样形成",
    "question": "第一次国共合作与西安事变的关系应如何表述？",
    "options": [
      "西安事变发生于1924年国民党一大",
      "第一次国共合作开始后就从未中断",
      "第一次合作在1924年正式建立，1936年西安事变和平解决为后来再次合作创造条件"
    ],
    "answer": 2,
    "explanation": "两次合作有不同背景，不应把1936年谈判直接等同于第二次合作正式形成。",
    "topics": [
      "event-first-cooperation",
      "event-xian-incident"
    ]
  },
  {
    "id": "audit-study-army-tax",
    "kind": "cause",
    "unit": "tang",
    "sourceEventIds": [
      "event-anshi-rebellion",
      "event-two-tax"
    ],
    "relatedId": "event-anshi-rebellion",
    "anchor": "背景与缘由",
    "question": "安史之乱前后，军事组织变化和两税法体现什么共同问题？",
    "options": [
      "国家需要应对长期驻军、户籍土地及财政征收的变化",
      "由于均田制从未变化，税收无须调整",
      "募兵制和两税法都是同一年同步实行的单一制度"
    ],
    "answer": 0,
    "explanation": "长期驻军与财政压力、战后人口土地变化，要求军政与税收制度适应社会现实；改革发生于不同阶段。",
    "topics": [
      "event-anshi-rebellion",
      "event-two-tax"
    ]
  },
  {
    "id": "audit-study-mozi",
    "kind": "evidence",
    "unit": "states",
    "sourceEventIds": [
      "event-ws-mozi"
    ],
    "relatedId": "event-ws-mozi",
    "anchor": "兼爱针对什么问题",
    "question": "理解墨家的兼爱，需要注意哪一点？",
    "options": [
      "兼爱仅指对同一家族成员的关爱",
      "兼爱强调不应只偏爱自身群体，并与对战争和社会利益的讨论相关",
      "兼爱等同于近代国家成文宪法"
    ],
    "answer": 1,
    "explanation": "兼爱回应战国社会冲突，不能用现代法律概念简单替换其历史语境。",
    "topics": [
      "event-ws-mozi"
    ]
  },
  {
    "id": "audit-study-mencius",
    "kind": "cause",
    "unit": "states",
    "sourceEventIds": [
      "event-ws-confucian-mencius"
    ],
    "relatedId": "event-ws-confucian-mencius",
    "anchor": "仁政的具体关切",
    "question": "孟子仁政主张在战国语境中重视什么？",
    "options": [
      "所有国家当即停止治理农业",
      "君主只能依靠战事而无需民生",
      "统治应关切民众生计与基本生活条件"
    ],
    "answer": 2,
    "explanation": "孟子将政治正当性与民众生活、生产和道德相联系，不能把思想主张当作已实施的政策。",
    "topics": [
      "event-ws-confucian-mencius"
    ]
  },
  {
    "id": "audit-study-jixia",
    "kind": "evidence",
    "unit": "states",
    "sourceEventIds": [
      "event-ws-jixia"
    ],
    "relatedId": "event-ws-jixia",
    "anchor": "多元流派",
    "question": "齐国稷下学术活动反映了什么？",
    "options": [
      "不同思想者在齐国受到接纳、交流并讨论治理问题",
      "天下只有一种思想能够在齐国传播",
      "稷下制度等同于现代大学完整组织"
    ],
    "answer": 0,
    "explanation": "稷下的学术环境具有多元性；其实际组织须结合文献理解，不应套用现代大学制度。",
    "topics": [
      "event-ws-jixia"
    ]
  },
  {
    "id": "audit-study-xunzi",
    "kind": "cause",
    "unit": "states",
    "sourceEventIds": [
      "event-ws-xunzi"
    ],
    "relatedId": "event-ws-xunzi",
    "anchor": "性与学习",
    "question": "荀子强调礼法与学习的用意是什么？",
    "options": [
      "认为社会秩序不需要人为培养",
      "强调通过学习、师法、礼义与制度形成和维护秩序",
      "认为所有政治问题只需自然解决"
    ],
    "answer": 1,
    "explanation": "荀子强调后天学习和制度约束，对战国秩序问题提出了自己的回答。",
    "topics": [
      "event-ws-xunzi"
    ]
  }
];
