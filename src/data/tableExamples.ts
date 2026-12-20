// row 从 0 起，按 shiji-tables.json 各卷的原始行序定位，跨分组连续计数。
export const tableExamples: Record<
  number,
  { row: number; heading: string; explanation: string; itemIds: string[] }
> = {
  13: {
    row: 0,
    heading: '黄帝的名字为什么写了好几遍？',
    explanation:
      '先看各栏的“属”字，它指这一支的世系。颛顼、舜、夏三栏都从黄帝生昌意写起，殷、周两栏则从黄帝生玄嚣写起。顺着一栏往下，才能看出后人怎样分支。这里保留的是上古传说中的谱系。',
    itemIds: ['person-huangdi', 'event-five-emperors'],
  },
  14: {
    row: 209,
    heading: '前632年，从城濮到践土、河阳',
    explanation:
      '周襄王二十年、鲁僖公二十八年、晋文公五年、楚成王四十年，都指公元前632年。楚栏记子玉在城濮战败，鲁栏记鲁君赴践土会朝。到冬天，周栏写王在河阳出猎，晋栏写诸侯在河阳朝王。一栏把周王放在中心，一栏则突出了诸侯。',
    itemIds: ['event-jinwen', 'event-sp-jiantu', 'event-sp-heyang'],
  },
  15: {
    row: 255,
    heading: '从秦、齐两栏看统一的那一年',
    explanation:
      '公元前221年，秦王政在位第二十六年，齐王建在位第四十四年。两栏都记下秦军俘获齐王建。读到这里，齐栏以“秦灭齐”收尾，秦栏却接着写“立为皇帝”。两种纪年在这一行交汇，齐国的纪年也到此为止。',
    itemIds: ['event-qin-unification', 'person-qinshihuang'],
  },
  16: {
    row: 2,
    heading: '秦的九月，楚的“三”',
    explanation:
      '秦二世元年九月，秦栏说楚军到了戏，楚栏补出领兵的是周文，并记下败绩。楚栏开头的“三”，从七月陈涉起兵算起，正是第三个月。同月汉栏才写“沛公初起”，刘邦这时刚刚起兵。',
    itemIds: ['event-chen-she', 'person-liubang'],
  },
  17: {
    row: 52,
    heading: '七国之乱后，七处封地都改成郡了吗？',
    explanation:
      '汉景帝三年（前154年），横着数一数，有七处写着“反，诛”。有的后面接着“为郡”，有的却写景帝的儿子刘端这一年开始做王。叛王被诛之后，朝廷对封地的处置各有不同。',
    itemIds: ['event-seven-states', 'person-jingdi'],
  },
  18: {
    row: 14,
    heading: '萧何的功劳，藏在“给军食”三个字里',
    explanation:
      '先从“国名”栏的酇，找到高祖六年受封的萧何，再回看“侯功”。汉军在外作战，萧何守住蜀地和关中，供应军粮。表中还列出制定法令、建立宗庙，最后一栏把他的功臣位次列为第一。',
    itemIds: ['person-xiaohe'],
  },
  19: {
    row: 15,
    heading: '朱虚侯刘章为何升为王却又“国除”？',
    explanation:
      '高后二年，齐悼惠王的儿子刘章受封朱虚侯。接着看孝文一栏，文帝二年，刘章改封城阳王。“国除”说的是原来的朱虚侯国撤销了，刘章本人反而从侯升到了王。',
    itemIds: ['event-lu-hou'],
  },
  20: {
    row: 21,
    heading: '张骞封博望侯，凭的是哪两件事？',
    explanation:
      '先看元朔栏，张骞在元朔六年受封。再读“侯功”，表中先记他随军出击匈奴时熟悉水道，又追记他早先出使远方、到达大夏的功劳。把两栏合起来，就能分清出使和受封的先后。',
    itemIds: ['person-zhangqian', 'event-western-envoy'],
  },
  21: {
    row: 3,
    heading: '句容侯的封国为何无人继承？',
    explanation:
      '“王子号”栏交代刘党是长沙定王的儿子。元光六年，他受封句容侯。到元朔元年，表中连写“薨、无后、国除”，即刘党去世，没有继承人，侯国随之撤销。同样是“国除”，缘由和朱虚侯刘章改封为王不同。',
    itemIds: [],
  },
  22: {
    row: 52,
    heading: '七国之乱中，朝廷怎样分兵？',
    explanation:
      '景帝三年（前154年），“大事纪”用“皆破之”交代战果。再看“将位”，周亚夫出击吴楚，郦寄攻赵，栾布攻齐，窦婴则驻守荥阳。卷十七能查到各封国的结局，这一行能看清各路将领的分工。',
    itemIds: ['event-seven-states', 'person-zhou-yafu'],
  },
};
