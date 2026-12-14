export type TimelineSource = {
  id: string;
  title: string;
  url: string;
  note: string;
};

export type TimelineMilestone = {
  id: string;
  date: string;
  title: string;
  summary: string;
  basis: string;
  chapterId: string;
  chapterTitle: string;
  eventId?: string;
  sourceIds?: string[];
};

export type TimelineEra = {
  id: string;
  name: string;
  range: string;
  confidence: string;
  note: string;
  group: string;
  milestones: TimelineMilestone[];
  sourceIds: string[];
};

export const TIMELINE_SOURCES: TimelineSource[] = [
  {
    id: 'palace-calendar',
    title: '故宫博物院《中国历史年表》',
    url: 'https://www.dpm.org.cn/Uploads/File/2022/01/10/u61dbce1939294.pdf#page=25',
    note: '列出传说时代、夏商周、春秋战国、秦汉等常用分期；早期断代仍有不同方案。',
  },
  {
    id: 'shang-relocation',
    title: '故宫博物院《盘庚迁殷与商代思想文化重构》',
    url: 'https://www.dpm.org.cn/Uploads/File/2024/07/22/u669dd3ff9be31.pdf#page=3',
    note: '文章依据夏商周断代工程方案，将盘庚迁殷列在约公元前1300年。',
  },
  {
    id: 'six-states-table',
    title: '《史记·六国年表》（卷十五，维基文库点校本）',
    url: 'https://zh.wikisource.org/zh-hans/%E5%85%AD%E5%9B%BD%E5%B9%B4%E8%A1%A8',
    note: '司马迁说明此表“起周元王，表六国时事，讫二世”；适合对照战国诸国纪年。',
  },
  {
    id: 'chu-han-table',
    title: '《史记·秦楚之际月表》（卷十六，维基文库点校本）',
    url: 'https://zh.wikisource.org/zh-hans/%E5%8F%B2%E8%A8%98/%E5%8D%B7016',
    note: '记录秦末至楚汉之际的纪年与诸侯更替；适合对读汉元年、汉五年等原书年号。',
  },
  {
    id: 'qin-conquest',
    title: '陕西省地方志办公室《陕西故事·秦灭六国》',
    url: 'https://dfz.shaanxi.gov.cn/zslm/fzzlk/dqcs/201803/P020250630548327427771.pdf#page=95',
    note: '按秦王政纪年换算列出前230至前221年韩、赵、魏、楚、燕、齐相继灭亡。',
  },
  {
    id: 'chengpu-date',
    title: '洛阳市政府所载襄王二十一年纪事',
    url: 'https://oss.ly.gov.cn/upload-file/files/20241218/4bf4f3e74241441c9b6f9dc5f46ace8f.pdf#page=18',
    note: '将周襄王二十一年换算为前632年，并记城濮之战及践土会盟。',
  },
  {
    id: 'han-rulers',
    title: '澳大利亚国立大学《汉帝年表：西汉》',
    url: 'https://openresearch-repository.anu.edu.au/server/api/core/bitstreams/3df5d9aa-26db-44c1-8372-14d21d5a4250/content#page=27',
    note: '学术年表列高祖、吕后、文帝、景帝、武帝等西汉统治者的公元前年份。',
  },
  {
    id: 'shiji-endpoint',
    title: '中央纪委国家监委网站《皇皇史册 传读千年》',
    url: 'https://xian.qinfeng.gov.cn/info/1048/44082.htm',
    note: '文中说明《史记》记事讫于汉武帝太初年间，即约前104年至前101年。',
  },
  {
    id: 'shiji-endpoint-study',
    title: '刘学伦《司马迁调整〈史记〉断限之原因》',
    url: 'https://skjournal.upc.edu.cn/ch/reader/view_abstract.aspx?file_no=20200114&flag=1',
    note: '学术论文讨论太初（前104—前101）、天汉（前100—前97）及武帝末年（前87）等下限说法。',
  },
  {
    id: 'taichu-calendar-source',
    title: '陕西省地方志《西安市志》历法条目',
    url: 'https://dfz.shaanxi.gov.cn/zslm/fzzlk/xbsxsxz/xbsxz/xas_16198/201405/P020240923624255718437.pdf#page=104',
    note: '记载汉武帝太初元年（前104年）颁行太初历。',
  },
  {
    id: 'national-museum-periods',
    title: '中国国家博物馆“古代中国”基本陈列',
    url: 'https://www.chnmuseum.cn/portals/0/web/zt/gudai/default.html',
    note: '按秦汉、三国两晋南北朝、隋唐五代、辽宋夏金元、明清等阶段组织展示；用于补充分期框架。',
  },
];

export const TIMELINE_ERAS: TimelineEra[] = [
  {
    id: 'legend',
    name: '上古传说',
    range: '约前3000—前2000',
    confidence: '传统年表参考范围',
    group: '上古',
    note: '《史记》从五帝写起。这里的公元前年份是故宫年表所列的宽泛参考期，不是已证实的个人生年或逐年纪年；该参考范围与夏代估年有交叠，不表示两者可以精确划界。',
    sourceIds: ['palace-calendar'],
    milestones: [
      {
        id: 'five-emperors',
        date: '无可核定的单一年份',
        title: '五帝叙事',
        summary: '《五帝本纪》叙述黄帝、颛顼、帝喾、尧、舜的传承，属于上古传说脉络。',
        basis: '传说叙事；不换算为个人生年',
        chapterId: 'shiji-001',
        chapterTitle: '五帝本纪',
      },
      {
        id: 'yu-and-shun',
        date: '传说时代',
        title: '尧舜禅让与禹受命',
        summary: '《史记》在五帝世系中叙述禹治水、受舜禅让，为夏本纪铺陈背景。',
        basis: '《五帝本纪》《夏本纪》',
        chapterId: 'shiji-002',
        chapterTitle: '夏本纪',
      },
    ],
  },
  {
    id: 'xia',
    name: '夏',
    range: '约前2070—约前1600',
    confidence: '约数；断代方案有差异',
    group: '夏商',
    note: '这是用于阅读导航的一套常见年表范围。《史记·夏本纪》以世次和事件叙述夏史，并未提供可直接换算的完整公元前年表。',
    sourceIds: ['palace-calendar'],
    milestones: [
      {
        id: 'xia-lineage',
        date: '年代未能逐年考定',
        title: '禹、启与夏的世次',
        summary: '从禹治水、受舜禅让到启继位，《夏本纪》以传承和治乱组织早期王朝叙事。',
        basis: '《夏本纪》记事；不强配具体公元前年份',
        chapterId: 'shiji-002',
        chapterTitle: '夏本纪',
      },
      {
        id: 'xia-end',
        date: '夏商之际 · 约前1600',
        title: '桀失国，商汤代夏',
        summary: '《夏本纪》《殷本纪》分别记夏末失政与商汤兴起；前1600是所采用年表的约数边界。',
        basis: '篇章叙事 + 现代年表换算',
        chapterId: 'shiji-003',
        chapterTitle: '殷本纪',
        sourceIds: ['palace-calendar'],
      },
    ],
  },
  {
    id: 'shang',
    name: '商',
    range: '约前1600—前1046',
    confidence: '约数；末年依通行年表',
    group: '夏商',
    note: '商代前段年代仍属推定；下列迁殷年份采用现代研究方案，商末年份采用故宫博物院年表。',
    sourceIds: ['palace-calendar', 'shang-relocation'],
    milestones: [
      {
        id: 'shang-start',
        date: '约前1600',
        title: '商汤建立商',
        summary: '《殷本纪》记汤伐桀、诸侯归商；此处年份取年表分期边界，不能视作原书的精确纪年。',
        basis: '《殷本纪》叙事 + 现代年表约数',
        chapterId: 'shiji-003',
        chapterTitle: '殷本纪',
        sourceIds: ['palace-calendar'],
      },
      {
        id: 'pan-geng',
        date: '约前1300',
        title: '盘庚迁殷',
        summary: '盘庚迁都后，商王朝后期以殷为中心；迁殷年份采用夏商周断代工程相关方案。',
        basis: '现代研究换算；不同方案可能有异',
        chapterId: 'shiji-003',
        chapterTitle: '殷本纪',
        sourceIds: ['shang-relocation'],
      },
      {
        id: 'shang-end',
        date: '前1046',
        title: '牧野之战，商亡周兴',
        summary: '《殷本纪》《周本纪》记商周易代；前1046是常用年表的武王克商年份。',
        basis: '《殷本纪》《周本纪》 + 通行年表',
        chapterId: 'shiji-004',
        chapterTitle: '周本纪',
        sourceIds: ['palace-calendar'],
      },
    ],
  },
  {
    id: 'western-zhou',
    name: '西周',
    range: '前1046—前771',
    confidence: '通行年表',
    group: '周',
    note: '周是王朝名；西周、东周是通常使用的分期，不能与后来的诸侯国并列为同一种政治单位。',
    sourceIds: ['palace-calendar'],
    milestones: [
      {
        id: 'zhou-start',
        date: '前1046',
        title: '周武王克商',
        summary: '周取代商，建立周王朝。周初分封与周公事迹见《周本纪》及相关世家。',
        basis: '《周本纪》 + 通行年表',
        chapterId: 'shiji-004',
        chapterTitle: '周本纪',
        sourceIds: ['palace-calendar'],
      },
      {
        id: 'zhou-gong',
        date: '西周初年',
        title: '周公辅政与分封秩序',
        summary: '《鲁周公世家》等篇记周公东征、辅成王及周初政治安排；史书未将这些事件逐项换算成公元前年份。',
        basis: '《鲁周公世家》《周本纪》',
        chapterId: 'shiji-033',
        chapterTitle: '鲁周公世家',
      },
      {
        id: 'western-end',
        date: '前771',
        title: '幽王死于骊山，西周结束',
        summary: '犬戎入关、周幽王被杀，周室随后东迁。',
        basis: '《周本纪》 + 通行年表',
        chapterId: 'shiji-004',
        chapterTitle: '周本纪',
        sourceIds: ['palace-calendar'],
      },
    ],
  },
  {
    id: 'spring-autumn',
    name: '东周 · 春秋',
    range: '前770—前476',
    confidence: '常用历史分期',
    group: '春秋',
    note: '东周时期诸侯并立。齐、晋、楚、秦、吴、越等国的兴衰交错发生，不是先后相承的一串王朝。前475年前后是春秋、战国分期交界，范围按常用年表阅读。',
    sourceIds: ['palace-calendar'],
    milestones: [
      {
        id: 'eastward-move',
        date: '前770',
        title: '平王东迁，东周开始',
        summary: '周平王迁都洛邑，周王室控制力减弱，诸侯间的会盟与争霸逐渐突出。',
        basis: '《周本纪》 + 通行年表',
        chapterId: 'shiji-004',
        chapterTitle: '周本纪',
        sourceIds: ['palace-calendar'],
      },
      {
        id: 'qihuan',
        date: '春秋前期',
        title: '齐桓公称霸',
        summary: '齐国借会盟和号令诸侯扩大影响；相关事迹见《齐太公世家》。',
        basis: '《齐太公世家》叙事；未强配单一年份',
        chapterId: 'shiji-032',
        chapterTitle: '齐太公世家',
      },
      {
        id: 'jinwen',
        date: '前632',
        title: '晋文公与城濮之战',
        summary: '晋文公复国后与楚争衡，城濮之战成为春秋霸政叙事中的关键节点。',
        basis: '《晋世家》等篇纪事 + 后世纪年换算',
        chapterId: 'shiji-039',
        chapterTitle: '晋世家',
        sourceIds: ['chengpu-date'],
      },
      {
        id: 'wu-yue',
        date: '春秋末期',
        title: '吴越相争与勾践复国',
        summary: '吴、越的兴衰在《吴太伯世家》《越王勾践世家》中分别展开，可对读两国视角。',
        basis: '《吴太伯世家》《越王勾践世家》',
        chapterId: 'shiji-041',
        chapterTitle: '越王勾践世家',
      },
    ],
  },
  {
    id: 'warring-states',
    name: '战国',
    range: '前475—前221',
    confidence: '常用历史分期；起点另有说法',
    group: '战国',
    note: '韩、赵、魏、齐、燕、楚、秦是并立的诸侯国。战国分期通常延至前221年，而周王朝本身通常以周赧王亡于前256年为终点；两种时间口径并不相同。赵国都城陷落与代国余部覆亡也不是同一年。',
    sourceIds: ['palace-calendar', 'six-states-table', 'qin-conquest'],
    milestones: [
      {
        id: 'three-jins',
        date: '前403',
        title: '三家分晋，韩赵魏列为诸侯',
        summary: '韩、赵、魏由晋国卿族发展为独立诸侯，战国格局进一步成形。',
        basis: '《六国年表》纪年；战国起点也有前475等不同口径',
        chapterId: 'shiji-015',
        chapterTitle: '六国年表',
        sourceIds: ['six-states-table'],
      },
      {
        id: 'shang-yang',
        date: '秦孝公时 · 前4世纪',
        title: '商鞅变法，秦国势力增长',
        summary:
          '《秦本纪》《商君列传》记秦孝公任用商鞅、推行变法；此处按世纪标示，避免把改革过程压成单一年份。',
        basis: '《秦本纪》《商君列传》',
        chapterId: 'shiji-068',
        chapterTitle: '商君列传',
      },
      {
        id: 'changping',
        date: '约前260',
        title: '长平之战',
        summary: '秦、赵大战改变战国后期力量格局；《白起王翦列传》《赵世家》可互相对照。',
        basis: '《六国年表》及相关篇章换算',
        chapterId: 'shiji-073',
        chapterTitle: '白起王翦列传',
        sourceIds: ['six-states-table'],
      },
      {
        id: 'jingke',
        date: '前227',
        title: '荆轲入秦',
        summary: '燕太子丹派荆轲刺秦王，失败后秦对燕的攻势加剧。',
        basis: '《刺客列传》《燕召公世家》纪事 + 后世换算',
        chapterId: 'shiji-086',
        chapterTitle: '刺客列传',
        sourceIds: ['six-states-table'],
      },
    ],
  },
  {
    id: 'qin',
    name: '秦 · 帝国',
    range: '前221—前206（通行朝代年表）',
    confidence: '朝代分期；秦末月份换年需谨慎',
    group: '秦汉',
    note: '这里的“秦”指统一后的帝国。此前作为诸侯国的秦已经列在战国并立阶段；《史记》秦汉交界处常用秦历月份，故保留原书纪月。',
    sourceIds: ['palace-calendar'],
    milestones: [
      {
        id: 'qin-unification',
        date: '前221 · 秦王政二十六年',
        title: '秦并天下，建立帝国',
        summary: '《秦始皇本纪》记“初并天下”，随后推行郡县制并统一制度。',
        basis: '《秦始皇本纪》 + 通行年表',
        chapterId: 'shiji-006',
        chapterTitle: '秦始皇本纪',
        sourceIds: ['palace-calendar'],
      },
      {
        id: 'qin-death',
        date: '秦始皇三十七年 · 前210',
        title: '秦始皇死，二世继位',
        summary: '巡行途中秦始皇去世，胡亥即位；秦政局迅速恶化。',
        basis: '《秦始皇本纪》纪年',
        chapterId: 'shiji-006',
        chapterTitle: '秦始皇本纪',
      },
      {
        id: 'chen-she',
        date: '前209 · 秦二世元年',
        title: '陈胜、吴广起事',
        summary: '戍卒起义引发各地响应，秦末战争扩展。',
        basis: '《陈涉世家》《秦始皇本纪》纪年换算',
        chapterId: 'shiji-048',
        chapterTitle: '陈涉世家',
      },
      {
        id: 'xiangliang',
        date: '前208年 · 秦二世二年',
        title: '项梁拥立楚怀王',
        summary: '楚军在陈胜败亡后需要一个可以号召各部的名义。项梁找到旧楚王室后人熊心，立他为王。',
        basis: '《项羽本纪》《秦楚之际月表》',
        chapterId: 'chapter-xiangyu',
        chapterTitle: '项羽本纪',
        sourceIds: ['chu-han-table'],
      },
      {
        id: 'julu',
        date: '秦二世三年十二月 · 约前207年',
        title: '巨鹿之战，项羽救赵',
        summary: '秦军围困巨鹿。项羽接掌援军后击破围城的王离军，取得诸侯联军的指挥权。',
        basis: '《项羽本纪》《黥布列传》《秦楚之际月表》',
        chapterId: 'chapter-xiangyu',
        chapterTitle: '项羽本纪',
        sourceIds: ['chu-han-table'],
      },
      {
        id: 'qin-surrender',
        date: '汉元年十月 · 秦汉历岁首',
        title: '刘邦入关，秦王子婴出降',
        summary:
          '《高祖本纪》记沛公先诸侯至霸上，秦王子婴降。秦汉初以十月为岁首，月份会跨公历年界，故此处保留原书纪月。',
        basis: '《高祖本纪》纪月；不把十月强换成单一公元前年份',
        chapterId: 'chapter-gaozu',
        chapterTitle: '高祖本纪',
        eventId: 'event-entry',
      },
    ],
  },
  {
    id: 'chu-han',
    name: '楚汉相争',
    range: '约前206—前202',
    confidence: '按汉元年至汉五年纪事换算',
    group: '秦汉',
    note: '汉元年、汉五年是《史记》原书纪年；鸿门宴按原书纪月展示，不将月份硬换成某一个公历年份。',
    sourceIds: ['chu-han-table'],
    milestones: [
      {
        id: 'hongmen',
        date: '汉元年十二月中',
        title: '鸿门宴',
        summary: '刘邦赴鸿门见项羽，谢罪、舞剑与樊哙陈词使这场会面成为政治危局。',
        basis: '《高祖本纪》《项羽本纪》纪月',
        chapterId: 'chapter-xiangyu',
        chapterTitle: '项羽本纪',
        eventId: 'event-hongmen',
      },
      {
        id: 'han-king',
        date: '前206年 · 汉元年四月',
        title: '诸侯就封，刘邦赴汉中',
        summary: '项羽分封诸侯，刘邦受封汉王并赴汉中；“汉王”是封号，汉朝尚未建立。',
        basis: '《高祖本纪》《项羽本纪》原书纪年',
        chapterId: 'chapter-gaozu',
        chapterTitle: '高祖本纪',
        eventId: 'event-westward',
      },
      {
        id: 'hanxin-appointed',
        date: '前206年 · 汉元年',
        title: '萧何追韩信，汉王拜将',
        summary: '在南郑，韩信一度离开汉军。萧何亲自追回他，说服刘邦以大将之礼任用。',
        basis: '《淮阴侯列传》《萧相国世家》',
        chapterId: 'shiji-092',
        chapterTitle: '淮阴侯列传',
        sourceIds: ['chu-han-table'],
      },
      {
        id: 'sanqin',
        date: '前206—前205年 · 汉元年至二年',
        title: '刘邦还定三秦',
        summary: '汉军从汉中返回关中，在陈仓击退章邯。塞王、翟王先后归降，废丘直到次年才陷落。',
        basis: '《高祖本纪》《淮阴侯列传》',
        chapterId: 'chapter-gaozu',
        chapterTitle: '高祖本纪',
        sourceIds: ['chu-han-table'],
      },
      {
        id: 'pengcheng',
        date: '前205年 · 汉二年四月',
        title: '彭城之战，汉军由胜转败',
        summary: '刘邦联合诸侯进入楚都彭城，项羽从齐地回师击败汉军。刘邦开始重新考虑如何联合各方。',
        basis: '《项羽本纪》《高祖本纪》《留侯世家》',
        chapterId: 'chapter-xiangyu',
        chapterTitle: '项羽本纪',
        sourceIds: ['chu-han-table'],
      },
      {
        id: 'xingyang',
        date: '前205—前203年 · 汉二年至四年',
        title: '荥阳、成皋相持',
        summary: '汉军背靠关中，楚军在梁地受牵制。荥阳附近的粮仓和运粮通道，左右了两军进退。',
        basis: '《高祖本纪》《陈丞相世家》《魏豹彭越列传》',
        chapterId: 'chapter-gaozu',
        chapterTitle: '高祖本纪',
        sourceIds: ['chu-han-table'],
      },
      {
        id: 'jingxing',
        date: '汉三年冬 · 约前204年',
        title: '井陉之战，韩信破赵',
        summary: '韩信、张耳攻赵，在井陉背水列阵。赵军出营追击，回头时发现营中已换上汉旗。',
        basis: '《淮阴侯列传》《张耳陈余列传》',
        chapterId: 'shiji-092',
        chapterTitle: '淮阴侯列传',
        sourceIds: ['chu-han-table'],
      },
      {
        id: 'honggou',
        date: '前203年 · 汉四年',
        title: '鸿沟议和，楚汉又起战事',
        summary: '楚汉约定以鸿沟为界，项羽送回刘邦家属。撤兵不久，刘邦改变决定，转身追击。',
        basis: '《项羽本纪》《高祖本纪》',
        chapterId: 'chapter-xiangyu',
        chapterTitle: '项羽本纪',
        sourceIds: ['chu-han-table'],
      },
      {
        id: 'gaixia',
        date: '汉五年 · 约前202',
        title: '垓下之围，楚汉战争终局',
        summary: '刘邦与诸侯合兵击败项羽，楚汉相争走向结束。',
        basis: '《高祖本纪》《项羽本纪》纪年 + 后世换算',
        chapterId: 'chapter-xiangyu',
        chapterTitle: '项羽本纪',
        eventId: 'event-gaixia',
      },
    ],
  },
  {
    id: 'western-han',
    name: '西汉 · 高祖至武帝',
    range: '前202—约前104',
    confidence: '常见说法止于太初；另有异说',
    group: '秦汉',
    note: '中央纪委国家监委网站所载文章采用太初年间（约前104—前101）说；学术论文还讨论天汉（前100—前97）及汉武帝末年（前87）等说法。西汉王朝本身延续到公元8年，长于《史记》的主要叙事范围。',
    sourceIds: ['palace-calendar', 'han-rulers', 'shiji-endpoint', 'shiji-endpoint-study'],
    milestones: [
      {
        id: 'han-founded',
        date: '前202',
        title: '汉朝建立',
        summary: '楚汉战争后刘邦称帝，汉成为新的王朝。',
        basis: '《高祖本纪》纪事 + 通行年表',
        chapterId: 'chapter-gaozu',
        chapterTitle: '高祖本纪',
        sourceIds: ['palace-calendar'],
      },
      {
        id: 'lu-hou',
        date: '前195—前180年',
        title: '吕后临朝与诸吕兴衰',
        summary:
          '刘邦去世后，吕雉成为皇太后。前188年惠帝去世，吕后开始临朝称制。她去世后，陈平、周勃等人迎立文帝。',
        basis: '《吕太后本纪》纪年',
        chapterId: 'shiji-009',
        chapterTitle: '吕太后本纪',
      },
      {
        id: 'wen-jing',
        date: '前180—前141',
        title: '文景时期',
        summary: '文帝、景帝时期的政治与社会变化分见本纪、世家和列传；这里以帝王在位年作阶段索引。',
        basis: '汉帝年表；不是单一事件日期',
        chapterId: 'shiji-010',
        chapterTitle: '孝文本纪',
        sourceIds: ['han-rulers'],
      },
      {
        id: 'wudi',
        date: '前141（即位）',
        title: '汉武帝时期',
        summary:
          '《史记》多篇进入武帝时代，涉及对匈奴用兵、张骞出使、郡国与礼制等主题；下限通常置于太初，也有天汉及武帝末等异说。',
        basis: '汉帝年表 + 《史记》断限研究',
        chapterId: 'shiji-012',
        chapterTitle: '孝武本纪',
        sourceIds: ['han-rulers', 'shiji-endpoint', 'shiji-endpoint-study'],
      },
      {
        id: 'taichu-calendar-event',
        date: '太初元年 · 前104',
        title: '太初改历',
        summary: '《历书》记述汉武帝时期改用太初历，是理解纪年换算的重要节点。',
        basis: '《历书》纪年 + 地方志历法条目',
        chapterId: 'shiji-026',
        chapterTitle: '历书',
        sourceIds: ['taichu-calendar-source'],
      },
    ],
  },
];

export const WARRING_STATES = [
  { name: '韩国', date: '前230', note: '韩王安降秦' },
  { name: '赵国', date: '前228', note: '赵王迁降；代国余部于前222年覆亡' },
  { name: '魏国', date: '前225', note: '魏王假降秦' },
  { name: '楚国', date: '前223', note: '秦军俘楚王负刍' },
  { name: '燕国', date: '前222', note: '燕王喜被俘' },
  { name: '齐国', date: '前221', note: '齐王建降，秦并天下' },
];

export type HistoricalRegime = { name: string; range: string; note?: string };
export type LaterHistoryEra = {
  id: string;
  name: string;
  range: string;
  note: string;
  regimes: HistoricalRegime[];
};

export const LATER_HISTORY_ERAS: LaterHistoryEra[] = [
  {
    id: 'han-after-shiji',
    name: '西汉后期至东汉',
    range: '前104—公元220',
    note: '《史记》主要记事到汉武帝时期，西汉王朝仍延续到公元8年。以下起止年按故宫年表列示；王朝更替年份采用同一来源口径。',
    regimes: [
      { name: '西汉', range: '前202—公元8', note: '《史记》记载只覆盖西汉前半段。' },
      { name: '新朝', range: '9—23', note: '王莽改国号为新。' },
      { name: '更始政权', range: '23—25', note: '两汉交替时期的过渡政权。' },
      { name: '东汉', range: '25—220', note: '官渡、赤壁等战事均发生在汉献帝在位期间。' },
    ],
  },
  {
    id: 'three-kingdoms',
    name: '三国',
    range: '220—280',
    note: '赤壁之战在东汉末年。220年曹丕代汉，221年刘备称帝。孙权在222年改元黄武，229年称帝。263年魏灭蜀，265年晋代魏，280年晋灭吴。',
    regimes: [
      { name: '曹魏', range: '220—265' },
      { name: '蜀汉', range: '221—263' },
      { name: '孙吴', range: '222—280', note: '以黄武改元为起点，孙权于229年称帝。' },
    ],
  },
  {
    id: 'jin-sixteen',
    name: '两晋与十六国',
    range: '265—439',
    note: '西晋、东晋与北方十六国时期彼此交叠。北方政权并立，不宜排列成一条前后相接的王朝线。',
    regimes: [
      { name: '西晋', range: '265—316' },
      { name: '东晋', range: '317—420' },
      { name: '十六国诸政权', range: '304—439', note: '北方多政权并立；此范围概括其主要兴亡时段。' },
    ],
  },
  {
    id: 'north-south',
    name: '南北朝',
    range: '420—589',
    note: '南朝与北朝同时存在。北魏在南北朝开始之前已建立，故政权年份会与本阶段区间交叠。',
    regimes: [
      { name: '南朝宋', range: '420—479' },
      { name: '南齐', range: '479—502' },
      { name: '梁', range: '502—557' },
      { name: '陈', range: '557—589' },
      { name: '北魏', range: '386—534' },
      { name: '东魏 / 西魏', range: '534—557', note: '两魏并立。' },
      { name: '北齐 / 北周', range: '550—581', note: '北齐、北周先后并立。' },
    ],
  },
  {
    id: 'sui-tang',
    name: '隋唐',
    range: '581—907',
    note: '隋于589年灭陈统一南北；唐朝结束于907年。',
    regimes: [
      { name: '隋', range: '581—618' },
      { name: '唐', range: '618—907' },
    ],
  },
  {
    id: 'five-dynasties',
    name: '五代十国',
    range: '902—979',
    note: '五代主要在中原更替，十国在南方及河东等地并立，范围比五代更早开始、也更晚结束。',
    regimes: [
      { name: '五代：后梁、后唐、后晋、后汉、后周', range: '907—960' },
      {
        name: '十国诸政权',
        range: '902—979',
        note: '吴、前蜀、吴越、楚、闽、南汉、荆南、后蜀、南唐、北汉等。',
      },
    ],
  },
  {
    id: 'song-liao-xia-jin',
    name: '宋辽夏金',
    range: '916—1279',
    note: '多个政权在不同地区并立。此处分别列年，不把北宋、辽、西夏、金、南宋误排成单线朝代。',
    regimes: [
      { name: '辽', range: '916—1125' },
      { name: '北宋', range: '960—1127' },
      { name: '西夏', range: '1038—1227' },
      { name: '金', range: '1115—1234' },
      { name: '南宋', range: '1127—1279' },
    ],
  },
  {
    id: 'yuan-ming-qing',
    name: '元明清',
    range: '1271—1912',
    note: '1616年为后金建立之年，1636年改国号为清，1644年入关；因此常见年表对“清朝起点”的写法不同。',
    regimes: [
      { name: '元', range: '1271—1368' },
      { name: '明', range: '1368—1644' },
      { name: '清 / 后金', range: '1616—1912', note: '改国号清：1636；入关：1644。' },
    ],
  },
  {
    id: 'late-qing',
    name: '晚清与近代开端',
    range: '1839—1912',
    note: '与元明清的朝代年表部分重叠，用事件线索观察鸦片战争、太平天国、甲午战争和辛亥革命；这些事件不会把清朝起止年改写成单一年份。',
    regimes: [
      {
        name: '清朝',
        range: '1616—1912',
        note: '1616年后金建立、1636年改国号为清、1644年入关；起点口径需区分。',
      },
      { name: '中华民国临时政府', range: '1912年起', note: '辛亥革命的政权交接跨越1911—1912年。' },
    ],
  },
  {
    id: 'republic',
    name: '近代转型',
    range: '1912—1949',
    note: '当前事件线索补到1949年；战争分期和政权更替的结束时间并非总在同一年。',
    regimes: [{ name: '中华民国（大陆时期）', range: '1912—1949' }],
  },
];
