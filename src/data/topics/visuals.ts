export type TopicVisual = {
  title: string;
  nodes: [string, string, string];
  caption: string;
  event: string;
  artifact: string;
  url: string;
  question: string;
};
export const topicVisuals: Record<string, TopicVisual> = {
  origins: {
    title: '从克商到建立秩序',
    nodes: ['武王克商', '周公辅政与东征', '分封与王室联系'],
    caption: '学习结构图。三个节点概括周初进程，不能据此确定所有封国建立在同一年。',
    event: 'zhou-gong',
    artifact: '利簋与商周文物',
    url: 'https://www.chnmuseum.cn/portals/0/web/zt/gudai/detail2.html',
    question: '先看器物年代与铭文，再与《周本纪》比较。利簋属于当时材料，传世史书编成较晚。',
  },
  spring: {
    title: '齐国霸业的支撑',
    nodes: ['整顿内政', '组织会盟与征战', '诸侯承认与利益协调'],
    caption: '学习结构图。内政、实力与外交互相影响，霸主地位也可能因内乱而衰退。',
    event: 'qihuan',
    artifact: '春秋战国青铜与礼乐',
    url: 'https://www.chnmuseum.cn/portals/0/web/zt/gudai/detail3.html',
    question: '观察器形、铭文与出土地域。器物制度与诸侯身份有关，不能仅凭华丽程度判断某人称霸。',
  },
  states: {
    title: '从诸侯竞争到郡县帝国',
    nodes: ['变法与军事动员', '秦相继灭六国', '皇帝、郡县与统一规范'],
    caption: '学习结构图。郡县在统一以前已有发展，图中表达前后联系，不表示全部制度都在同一年创立。',
    event: 'qin-unification',
    artifact: '秦兵马俑与统一制度材料',
    url: 'https://www.chnmuseum.cn/portals/0/web/zt/gudai/detail4.html',
    question: '兵马俑是秦陵陪葬体系的一部分。可与刻石、权量等材料分别观察军事形象与行政规范。',
  },
  chu: {
    title: '楚汉战争的多线配合',
    nodes: ['关中粮饷支持', '荥阳、成皋相持', '北方战场与诸侯合兵'],
    caption: '学习结构图。箭头表示理解顺序，三种行动在时间上有重叠，不是三场依次发生的战役。',
    event: 'xingyang',
    artifact: '《秦楚之际月表》',
    url: 'https://zh.wikisource.org/wiki/史記/卷016',
    question: '横向比较同时期不同政治集团，能发现一篇人物传记里看不到的并行事件。',
  },
  han: {
    title: '两汉与新朝的先后',
    nodes: ['西汉', '新朝与更始等政权', '东汉'],
    caption: '王朝顺序示意。中间存在战乱和多个政治力量，不能把西汉到东汉画成同一位皇帝的直接传位。',
    event: 'eastern-han',
    artifact: '汉代交通与科技材料',
    url: 'https://www.chnmuseum.cn/portals/0/web/zt/gudai/detail4.html',
    question: '文物可以帮助了解交通、生产和书写。纸在蔡伦以前已经出现，105年是呈报改良成果的常见纪年。',
  },
  three: {
    title: '三个建国年份',
    nodes: ['220年 曹丕建魏', '221年 刘备称帝', '229年 孙权称帝'],
    caption: '建国年份并列对照。曹操在220年去世，没有亲自代汉称帝；三国并非在赤壁当年同时成立。',
    event: 'three-kingdoms-start',
    artifact: '《三国志》各国纪传',
    url: 'https://zh.wikisource.org/wiki/三國志',
    question: '对读武帝纪、文帝纪、先主传与吴主传，区分生前名号、追尊和史家的篇章分类。',
  },
  division: {
    title: '南朝与北朝同时发展',
    nodes: ['南方 东晋与宋齐梁陈', '北方 十六国与北魏等政权', '589年 隋灭陈'],
    caption: '并立格局示意。前两个节点在时间上交错并行，并非南朝先亡才有北朝。',
    event: 'sui-unification',
    artifact: '北朝造像与南北社会',
    url: 'https://www.chnmuseum.cn/portals/0/web/zt/gudai/detail5.html',
    question: '佛教造像、墓志和生活器具反映不同人群的交流，不能用单件文物代替全部南北差异。',
  },
  song: {
    title: '北宋与南宋之间',
    nodes: ['960年 北宋建立', '1127年 靖康与高宗即位', '1279年 崖山终局'],
    caption: '宋代主要转折示意。辽、西夏、金、蒙古与元应另外追踪，不能在一条线里被隐去。',
    event: 'jingkang',
    artifact: '宋辽夏金元城市与贸易',
    url: 'https://www.chnmuseum.cn/portals/0/web/zt/gudai/detail7.html',
    question: '钱币、瓷器与城市材料可补充战争叙事。经济发展与政权并立常常同时发生。',
  },
  empire: {
    title: '都城与海路并行',
    nodes: ['元 大都与粮运', '明 南京、北京与远航', '清 盛京、北京与沿海治理'],
    caption: '空间主题示意。各朝持续时间和制度不同，箭头只表示专题阅读顺序。',
    event: 'treasure-voyages',
    artifact: '明清工艺与中外交流',
    url: 'https://www.chnmuseum.cn/portals/0/web/zt/gudai/detail8.html',
    question: '地图、器物与航海文献的用途不同。图像上的船只不一定按真实尺寸绘制，需查作者与年代。',
  },
  qing: {
    title: '改革方案的变化',
    nodes: ['洋务 军工、交通与教育', '维新 制度改革倡议', '清末立宪与革命'],
    caption: '学习比较图。几种方案有交错、延续与冲突，不意味着所有参与者共享同一目标。',
    event: 'reform-1898',
    artifact: '近代中国史料与实物',
    url: 'https://www.chnmuseum.cn/portals/0/web/zt/fuxing/article_atc_8.html',
    question: '读条约、诏令与报刊时，先确认形成时间和发布主体，再看它怎样影响地方与普通人的生活。',
  },
  modern: {
    title: '1945年的三个日期',
    nodes: ['8月15日 天皇广播宣布接受《波茨坦公告》', '9月2日 东京湾签字', '9月9日 中国战区在南京受降'],
    caption: '日期对照图。三个节点属于投降与受降的不同环节，不能互相替代。',
    event: 'victory',
    artifact: '抗战胜利与受降史料',
    url: 'https://www.chnmuseum.cn/portals/0/web/zt/fuxing/article_atc_8.html',
    question: '照片先看说明、地点和日期。东京湾签字照片不能作为南京受降现场的配图。',
  },
};
