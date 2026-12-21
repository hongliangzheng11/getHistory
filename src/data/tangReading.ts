// 《旧唐书》卷九至十一、卷一百二十、卷二百上。每处日期仅标本节点，按唐代纪年归年。
export const anshiChronology: [string, string][] = [
  ['755年冬', '安禄山从范阳起兵。河北多地相继失守，叛军渡过黄河，战火逼近东都洛阳。'],
  ['756年初', '安禄山在洛阳称帝，国号燕。长安仍在唐廷手中，东西两京分属两方。'],
  ['756年夏', '潼关失守，玄宗离开长安。马嵬兵变后，玄宗继续入蜀，太子李亨北上。'],
  ['756年七月（唐历）', '李亨在灵武即位，尊玄宗为太上皇。长安尚未收复，唐军已经有了新的号令中心。'],
  ['757年初', '安禄山被杀，儿子安庆绪接掌燕政权。叛军依然控制长安和洛阳。'],
  ['757年秋冬', '广平王李俶、郭子仪等在回纥援军协助下先取长安，再取洛阳。安庆绪退守邺城。'],
  ['758年', '唐廷从各地调集九位节度使的军队围攻邺城。安庆绪向一度归唐、随后再叛的史思明求援。'],
  ['759年', '唐军在邺城附近战败。史思明杀安庆绪，接掌燕政权，随后再占洛阳。长安仍由唐廷控制。'],
  ['760年', '李光弼在河阳、怀州一带与燕军相持。战事持续，饥荒和粮价上涨又加重了百姓的负担。'],
  ['761年', '唐军在洛阳北面的北邙失利。随后燕军发生内变，史思明被杀，史朝义继位。'],
  ['762年', '玄宗、肃宗相继去世，代宗即位。唐军与回纥军再度收复洛阳，史朝义向河北退走。'],
  ['763年初', '史朝义的部将陆续降唐。史朝义败亡，安、史两家相继执掌的燕政权瓦解。'],
  ['763年起', '唐廷授予部分降将节度使等官职。河北若干军镇保留了原来的将领和部众，朝廷仍需与他们协商地方事务。'],
];

// 同一篇分事件只在最贴合的一处出现。没有对应详文的年份保留为文字节点。
export const anshiMilestones: Record<string, string> = {
  '756年夏': 'event-mawei',
  '756年七月（唐历）': 'event-lingwu',
  '757年秋冬': 'event-capitals',
  '759年': 'event-shi-return',
  '763年初': 'event-end-rebellion',
  '763年起': 'event-hebei',
};

// 相关者包括亲历战乱的诗人。《旧唐书》卷一百九十下记李白入永王幕、杜甫辗转投奔肃宗。
export const extraPeople: Record<string, string[]> = {
  'event-anshi-rebellion': [
    'person-li-heng',
    'person-li-yu',
    'person-an-qingxu',
    'person-shi-chaoyi',
    'person-li-guangbi',
    'person-li-bai',
    'person-du-fu',
  ],
  'event-mawei': ['person-li-heng'],
  'event-lingwu': ['person-li-guangbi'],
  'event-capitals': ['person-li-longji'],
  'event-shi-return': ['person-guoziyi'],
  'event-end-rebellion': ['person-li-huaixian'],
};

// 标注阅读理由，区分同代经历、历史背景与实际后果。
export const readingPaths: Record<string, [string, string][]> = {
  kaiyuan: [
    ['开元用人 · 张九龄罢相后，谁影响了玄宗的决策？', 'event-linfu'],
    ['边镇变化 · 安禄山怎样兼领三镇？', 'event-frontier'],
  ],
  linfu: [['玄宗与边将 · 追踪安禄山得到的三次任命', 'event-frontier']],
  poets: [
    ['诗人的遭遇 · 战乱中杜甫困在长安，李白卷入永王事件', 'event-anshi-rebellion'],
    ['唐诗与民生 · 后来的白居易、元稹怎样写百姓的处境？', 'event-new-yuefu'],
  ],
  guifei: [['宫廷变故 · 杨贵妃受册十一年后，马嵬驿发生了什么？', 'event-mawei']],
  frontier: [['四年后 · 手握三镇兵权的安禄山从范阳起兵', 'event-anshi-rebellion']],
  'jian-zhen': [['佛教交流 · 回看玄奘西行求法后如何把佛经带回长安', 'event-xuanzang']],
  'anshi-rebellion': [
    ['战前 · 玄宗为何让安禄山兼领三镇？', 'event-frontier'],
    ['诗人的经历 · 回到战前的洛阳，看李白与杜甫初识', 'event-poets'],
    ['边防余波 · 燕政权瓦解当年，吐蕃为何能进入长安？', 'event-tubo-capital'],
    ['战后生计 · 刘晏如何把江淮的粮食运往京城？', 'event-salt'],
  ],
  mawei: [['父子分途 · 李亨为何北上，在灵武即位？', 'event-lingwu']],
  lingwu: [['一年后 · 肃宗朝廷怎样收复两京？', 'event-capitals']],
  capitals: [['局势逆转 · 安庆绪退到邺城后，洛阳为何再度失守？', 'event-shi-return']],
  'shi-return': [['燕政权的结局 · 史朝义接手后为何守不住洛阳？', 'event-end-rebellion']],
  'end-rebellion': [
    ['河北 · 归降的将领如何成为唐朝节度使？', 'event-hebei'],
    ['关中 · 同年，代宗又因吐蕃进军而离开长安', 'event-tubo-capital'],
  ],
  hebei: [['河朔后续 · 唐廷一度能调换节度使，为何又遇兵变？', 'event-three-return']],
  'tubo-capital': [['西北变局 · 河西的沙州后来如何与唐廷恢复联系？', 'event-guiyi']],
  salt: [['财政变革 · 盐利之外，朝廷怎样重订户税和田税？', 'event-two-tax']],
  'two-tax': [['三年后 · 战事如何让朝廷再度面临军费与供给难题？', 'event-fengtian']],
};

// The local resistance and civilian experience complement the route through the two capitals.
export const anshiWiderSources = [
  'https://zh.wikisource.org/wiki/舊唐書/卷104',
  'https://zh.wikisource.org/wiki/舊唐書/卷128',
  'https://zh.wikisource.org/wiki/新唐書/卷192',
  'https://zh.wikisource.org/wiki/石壕吏',
];
export const anshiWiderFront = {
  title: '两京之外的抵抗与民生',
  paragraphs: [
    '战争初期，封常清在洛阳组织新军、高仙芝退守潼关，两人于天宝十四载十二月奉诏被杀。哥舒翰接掌关防后在756年出战失利。与此同时颜杲卿与颜真卿在常山、平原等地举兵抵抗，影响燕军在河北的交通和征调。',
    '757年张巡、许远在睢阳长期守城，牵制燕军向江淮扩张，城内军民遭受严重饥荒，最终城陷。各地攻守与两京反攻彼此影响。759年邺城战败后，招募和征发又加重普通家庭的负担，杜甫行经华州、洛阳等地留下表现征兵与离别的诗篇。',
    '战争的代价包括死亡、迁徙、土地荒废和户籍缺失。战后官方户数下降也受到登记范围变化影响，不能直接将消失的户籍人口都当成战争死亡人数。应结合地方治理、农业恢复和财赋运输观察长期社会后果。',
  ],
};
