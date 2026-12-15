// x and y locate the reading focus on each original plate, as percentages.
// These independent maps have different projections and must not be overlaid.
type Focus = [place: string, x: number, y: number, explanation: string, event: string];
type Plate = {
  id: string;
  period: string;
  label: string;
  title: string;
  file: string;
  author: string;
  license: 'by-sa/4.0' | 'by-sa/3.0';
  width: number;
  height: number;
  guide: string;
  change: string;
  points: Focus[];
};
export const plates: Plate[] = [
  {
    id: '610',
    period: '610',
    label: '隋大业',
    title: '隋朝的郡县与西北经营',
    file: 'Sui Dynasty.png',
    author: 'SY',
    license: 'by-sa/4.0',
    width: 1272,
    height: 900,
    guide:
      '原图大字标出的雍州、荆州等为传统地理名称，不是610年的实际郡级行政区。图中虚线勾出隋朝及周边的大致范围。留意黄河中下游密集的城市，再向西看河西走廊。图上的西北据点与内地郡县，控制的方式和强度并不相同。',
    change:
      '589年隋灭陈。到大业年间，隋已营建东都，分段开通南北运河。这里取610年的形势，不能直接当作灭陈当年的疆域。',
    points: [
      [
        '大兴',
        57.5,
        38.9,
        '图中 Daxing 在关中。隋文帝营建的新都，为唐代长安城留下了街道和宫城的基础。',
        'daxing',
      ],
      [
        '东都',
        65,
        38,
        'Luoyang 靠近中原水运交通线。对照大兴，想一想把粮食送到两座城市各要经过哪些水陆路段。',
        'east-capital',
      ],
      ['江都', 81, 42, '长江下游与运河相接，向北通往淮河一带。后来隋炀帝在江都遇害。', 'grand-canal'],
    ],
  },
  {
    id: 'taizong',
    period: '627—648',
    label: '贞观',
    title: '唐太宗时期的统治层次',
    file: '唐太宗时疆域图（简）.png',
    author: '玖巧仔',
    license: 'by-sa/3.0',
    width: 623,
    height: 567,
    guide:
      '先看左下图例。两种橙色分别表示贞观初年的直辖地区和至648年增加的直辖地区。外围轮廓还包括其他统辖方式。',
    change:
      '同一张图叠画了二十余年的变化。比较长安周边与北方、西域时，注意区分州县、都护府与当地首领管理的地区。',
    points: [
      ['关中', 60, 59, '这里是唐朝早期的政权中心。李渊在长安称帝时，东面仍有多个政权。', 'tang-founding'],
      [
        '漠南',
        57,
        40,
        '630年东突厥汗国瓦解。唐朝安置归附部众，借助当地首领维持秩序，不能将图中外圈都算成内地州县。',
        'turk',
      ],
      [
        '高昌',
        35,
        40,
        '640年唐朝平定高昌，设西州，并设置安西都护府。都护府的治所和辖境此后多次调整。',
        'gao-chang',
      ],
    ],
  },
  {
    id: '660',
    period: '660—663',
    label: '读图辨误',
    title: '十道图里的时间差',
    file: 'Tang circuits 660.png',
    author: 'SY',
    license: 'by-sa/4.0',
    width: 1319,
    height: 931,
    guide:
      '图中编号代表十道，红色网纹帮助辨认内地行政区。再看西面和北面的都护府、部族与绿洲，大片空白不等于同样密集的行政管理。',
    change: '贞观以后，唐的影响向西伸展。用这张图观察交通与管辖层次，不宜将短期军事优势换算为长期直辖面积。',
    points: [
      [
        '两京',
        72,
        57,
        '在关中与黄河中游之间寻找长安、洛阳。高宗即位后，唐廷继承太宗朝的行政体系。',
        'gaozong',
      ],
      [
        '北庭辨误',
        42.3,
        35.7,
        '图上 Beiting Protectorate 指北庭都护府。庭州当时已经存在，北庭都护府要到武周长安二年才在这里设立。',
        'beiting',
      ],
      [
        '安东辨误',
        90.4,
        38.6,
        '图上 Andong Protectorate 指安东都护府。668年高句丽灭亡后才有这项建制，原图将它提前标在高宗前期。',
        'goguryeo-end',
      ],
    ],
  },
  {
    id: '742',
    period: '742',
    label: '十五道',
    title: '天宝初年的十五道',
    file: '742 Tang 15Circuit.png',
    author: 'らりた',
    license: 'by-sa/4.0',
    width: 1000,
    height: 850,
    guide:
      '底色表示制图者绘出的唐朝诸道，虚线分隔各道。道用于分区监察，节度使管辖的军镇另有范围。图中地名用日文汉字标写。',
    change:
      '从早期十道到开元年间十五道，两京周边单独划分，江南、山南等地也进一步分区。比较江南东道、江南西道的位置。',
    points: [
      [
        '河北道',
        74,
        45,
        '河北道位于黄河以北、太行山以东。后来河朔诸镇都在这一带，但道与镇不能一一对应。',
        'frontier',
      ],
      [
        '陇右道',
        44,
        43,
        '从关中往西经河西走廊，可以到达西域。下一幅边镇图能看到同一方向上设有多个军镇。',
        'kaiyuan',
      ],
      [
        '江南东道',
        82,
        74,
        '江南东部是重要的财赋来源。沿运河北上，经江淮、中原向两京输送物资。',
        'grand-canal',
      ],
    ],
  },
  {
    id: '745',
    period: '745',
    label: '边防',
    title: '军镇沿边分布',
    file: 'Ten Jiedushi of Tang.png',
    author: 'SY',
    license: 'by-sa/4.0',
    width: 1032,
    height: 725,
    guide:
      '图中黑点标出军镇治所，数字为制图者列出的兵力。传统所说的十个边防系统还包括岭南经略，不宜把所有建制都理解为完全一样。',
    change:
      '同上一张十五道图对照。边防指挥区重在调动驻军。安禄山兼领范阳、平卢和河东三镇的局面到751年才形成。',
    points: [
      [
        '范阳',
        66,
        41,
        'Youzhou 即幽州，范阳军的治所。沿河北平原南行可以接近洛阳。755年安禄山自这里起兵。',
        'anshi-rebellion',
      ],
      [
        '河东',
        61,
        49,
        'Taiyuan 即太原，位于太行山以西。河东与范阳是两个不同的军镇，后来一度由安禄山兼领。',
        'frontier',
      ],
      [
        '河西',
        48,
        50,
        'Liangzhou 即凉州，是河西走廊东端的重要节点。安史之乱后唐廷调兵内地，西北形势随之变化。',
        'tubo-capital',
      ],
    ],
  },
  {
    id: '820',
    period: '820',
    label: '元和末',
    title: '方镇深入内地',
    file: 'Tang Fanzhen 820.png',
    author: 'SY',
    license: 'by-sa/4.0',
    width: 1275,
    height: 1802,
    guide:
      '红字为方镇名，黑字为地名。与745年边防图对看，京城周边、河北、中原、江南都布有军镇。图中列出方镇，并不代表每一镇都抗命。',
    change:
      '元和末年，淮西已平，原淄青辖地拆分。河北部分军镇接受朝廷调任。两年后局势再次改变，可以转到藩镇页对照。',
    points: [
      [
        '河朔三镇',
        55,
        19.6,
        '由北向南依次是卢龙、成德、魏博。原图中间的红旗没有标出镇名，中文标签为补注。切换到藩镇变迁，比较820年与822年三镇主帅的变化。',
        'three-return',
      ],
      [
        '淄青旧地',
        66,
        23,
        '原来李师道控制的地区已经分为三道。图中可找到 Pinglu、Tianping 等地名。',
        'huaixi',
      ],
      [
        '淮南',
        77,
        36.5,
        'Huainan 在扬州一带。它与以蔡州为中心的淮西不是同一处，不能把平定淮西理解为攻取扬州。',
        'salt',
      ],
    ],
  },
  {
    id: 'late',
    period: '唐末',
    label: '群雄',
    title: '唐末地方势力分布',
    file: 'End of Tang Warlords.jpg',
    author: 'SY',
    license: 'by-sa/4.0',
    width: 2480,
    height: 3508,
    guide:
      '这是一张跨年份概览。原作者注明其中包含早于901年就已离任的人物。各色只用于观察势力重心，不能据此断言图中人物同时在位。',
    change:
      '不同于820年的方镇分布，这幅图按军政首领着色。同一人可以控制多个军镇。要查看904年的迁都与主要人物，请用事件图或藩镇页。',
    points: [
      ['朱温', 53, 35, '朱温以汴州为根基，逐步控制中原。904年，他迫使昭宗从长安迁往洛阳。', 'move-luoyang'],
      ['李克用', 42, 12, '李克用经营河东，与朱温长期对抗。黄巢起义后，两支力量各自壮大。', 'rivals'],
      ['王建', 10, 51, '四川盆地是王建经营的重心。唐亡后，他在成都称帝，建立前蜀。', 'tang-end'],
    ],
  },
];
export const plateUrl = (p: Plate) =>
  'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(p.file.replaceAll(' ', '_'));
export const plateLicense = (p: Plate) => 'https://creativecommons.org/licenses/' + p.license + '/';
export const territoryLinks: Record<string, string> = {
  daxing: '610',
  'east-capital': '610',
  'grand-canal': '610',
  zhenguan: 'taizong',
  turk: 'taizong',
  'gao-chang': 'taizong',
  gaozong: '660',
  kaiyuan: '742',
  frontier: '745',
  'tubo-capital': '745',
  'tang-end': 'late',
};
