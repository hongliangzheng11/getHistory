// Each outline is a schematic reading area around a historical seat, not a survey.
// The same areas stay fixed for comparison. Their administrative names and status change.
export const areas = [
  {
    name: '幽州',
    seat: '幽州 · 今北京',
    x: 178,
    y: 37,
    path: 'M123 34L143 13L167 17L186 7L222 19L256 14L268 36L234 62L213 62L192 78L159 71L162 58L139 54Z',
  },
  {
    name: '成德',
    seat: '恒州、镇州 · 今河北正定',
    x: 135,
    y: 96,
    path: 'M114 70L147 75L169 87L184 84L179 114L155 122L142 138L111 127L102 95Z',
  },
  {
    name: '魏博',
    seat: '魏州 · 今河北大名一带',
    x: 145,
    y: 155,
    path: 'M110 131L144 142L159 126L193 116L194 137L179 150L159 178L135 186L117 167Z',
  },
  {
    name: '淮西',
    seat: '蔡州 · 今河南汝南',
    x: 120,
    y: 273,
    path: 'M90 227L112 232L131 219L155 231L151 256L166 280L140 299L115 291L80 302L70 274L86 251Z',
  },
  {
    name: '淄青',
    seat: '青州、郓州一带 · 今山东',
    x: 226,
    y: 159,
    path: 'M163 182L197 140L199 121L229 118L236 138L262 139L284 119L321 133L287 145L262 160L253 178L236 193L207 185L196 198L177 198Z',
  },
  {
    name: '河东',
    seat: '太原 · 今山西太原',
    x: 51,
    y: 110,
    path: 'M33 61L72 48L103 57L94 98L103 130L87 147L70 140L63 172L33 165L22 128L27 102Z',
  },
  {
    name: '汴州',
    seat: '汴州 · 今河南开封',
    x: 131,
    y: 214,
    path: 'M89 184L112 173L131 190L160 183L173 202L154 224L131 214L111 226L87 219Z',
  },
];
export const categories = [
  { name: '地方自掌', fill: '#e6ac86', ink: '#803921' },
  { name: '听命朝廷', fill: '#a6c7b0', ink: '#1b5242' },
  { name: '分镇治理', fill: '#b9c7e0', ink: '#354c75' },
  { name: '暂不标示', fill: '#e6e1d3', ink: '#716b5f' },
  { name: '朱温势力', fill: '#df9991', ink: '#742722' },
] as const;
type Entry = [status: 0 | 1 | 2 | 3 | 4, mark: string, detail: string, event: string];
export type Era = {
  year: number;
  title: string;
  focus: number;
  summary: string;
  volumes: number[];
  entries: Entry[];
};
const blank = (event: string): Entry => [
  3,
  '',
  '此处留作地理参照。本年只讲选定地区，留白不代表无人治理。可切换到其他年份继续比较。',
  event,
];
const divided: Entry = [
  2,
  '一分为三',
  '819年李师道败亡。朝廷按地理、兵马和仓库情况，把原辖地分为三道，分别以郓州、青州和兖州为中心。',
  'huaixi',
];
const recovered: Entry = [
  1,
  '蔡州归朝',
  '吴氏控制结束后，朝廷可以重新任用地方长官。图中仍用淮西指称这一带，原有辖区和建制已有调整。',
  'huaixi',
];
const tian: Entry = [
  1,
  '田弘正',
  '田弘正接受朝廷任命，魏博也向朝廷提供兵力。朝廷由此在河北有了一个可以借重的军镇。',
  'three-return',
];
const liu: Entry = [
  0,
  '刘总',
  '刘总掌握幽州军队，直到821年才主动请求交出兵权。河北各镇归朝的时间并不一致。',
  'three-return',
];
const wang: Entry = [
  0,
  '王承宗',
  '王承宗继承父亲在成德的权力。朝廷曾出兵干预，最终仍承认他的地位。',
  'three-return',
];
const zi: Entry = [
  0,
  '李师道',
  '李师道控制平卢淄青一带。其家族长期接掌军镇，经营的地区横跨今山东多地。',
  'huaixi',
];
const bian: Entry = [
  1,
  '宣武军',
  '汴州扼守江淮粮食向中原转运的线路。这里的宣武军受朝廷调遣，与唐末朱温据汴时的局面有别。',
  'salt',
];
const east: Entry = [
  1,
  '太原府',
  '河东以太原为中心。元和年间，朝廷从中央调遣官员主持这座北方军镇。',
  'yuanhe',
];
export const eras: Era[] = [
  {
    year: 763,
    title: '战乱平息，河北留用降将',
    focus: 2,
    volumes: [222, 223],
    summary:
      '史朝义败亡后，唐朝接受燕军将领归降，容许他们留在当地掌兵。后世所说的河朔三镇，是此后逐渐形成的格局。',
    entries: [
      [0, '李怀仙', '李怀仙降唐后，继续以幽州为中心控制旧部。唐廷授予名号，地方仍握有军队。', 'hebei'],
      [0, '李宝臣', '张忠志归降后获赐姓名李宝臣，以恒州为中心经营成德。这一镇位于太行山东麓。', 'hebei'],
      [
        0,
        '田承嗣',
        '田承嗣先受任为魏、博等州都防御使，后来任魏博节度使。他掌握的兵马和地盘成为魏博镇的基础。',
        'hebei',
      ],
      blank('huaixi'),
      blank('huaixi'),
      blank('hebei'),
      blank('salt'),
    ],
  },
  {
    year: 812,
    title: '魏博率先接受朝廷节制',
    focus: 2,
    volumes: [239],
    summary: '河北各镇并非始终共进退。魏博军士拥立田兴后，他主动交出户籍、请求朝廷任命官员，获赐名田弘正。',
    entries: [
      liu,
      wang,
      [
        1,
        '田兴',
        '魏博军士推举田兴，朝廷随即任命他为节度使，并赐名弘正。人选来自军中，任职后却主动听命朝廷。',
        'three-return',
      ],
      [0, '吴少阳', '吴少阳掌握淮西军政。814年他去世后，儿子吴元济试图接掌军镇，唐宪宗拒绝承认。', 'huaixi'],
      zi,
      east,
      bian,
    ],
  },
  {
    year: 817,
    title: '蔡州易手，淮西平定',
    focus: 3,
    volumes: [240],
    summary: '以当年冬季为准。李愬进入蔡州，吴元济被俘。观察淮西换色以后，还有哪些地区仍由原来的首领掌控。',
    entries: [
      liu,
      wang,
      tian,
      [
        1,
        '李愬入蔡',
        '历经数年的征讨在蔡州出现转折。吴元济被俘，吴氏自行决定节度使继承的局面结束。',
        'huaixi',
      ],
      zi,
      east,
      bian,
    ],
  },
  {
    year: 820,
    title: '朝廷调任，淄青已分',
    focus: 1,
    volumes: [241],
    summary:
      '取当年末的局势。王承宗死后，弟弟王承元接受调任。朝廷把田弘正从魏博调到成德，派李愬去魏博。幽州此时仍由刘总主持。',
    entries: [
      liu,
      [
        1,
        '田弘正',
        '朝廷能把外镇主帅调入成德，说明人事权出现变化。但田弘正曾率魏博军与成德交战，新任命也埋下了冲突。',
        'three-return',
      ],
      [
        1,
        '李愬',
        '田弘正奉调成德，平定淮西的李愬被任命为魏博节度使。与812年对照，军镇不再由田氏一人长期掌握。',
        'three-return',
      ],
      recovered,
      divided,
      east,
      bian,
    ],
  },
  {
    year: 822,
    title: '河朔三镇再度自掌兵权',
    focus: 1,
    volumes: [242],
    summary:
      '821年幽州、成德先后发生兵变，次年魏博局势也反转。朝廷陆续承认军中推举的主帅，原先的人事安排未能维持。',
    entries: [
      [
        0,
        '朱克融',
        '刘总交出军镇后，朝廷任命张弘靖。821年幽州士卒哗变，朱克融被拥立，随后获得唐廷承认。',
        'three-return',
      ],
      [
        0,
        '王廷凑',
        '821年田弘正在兵变中遇害，王廷凑接掌成德。朝廷讨伐未能达到预期，822年承认了他的地位。',
        'three-return',
      ],
      [
        0,
        '史宪诚',
        '田弘正之子田布领军讨伐成德，部下不愿继续作战。田布死后，史宪诚掌握魏博。',
        'three-return',
      ],
      recovered,
      divided,
      east,
      bian,
    ],
  },
  {
    year: 904,
    title: '朱温东迁朝廷，各镇另有选择',
    focus: 6,
    volumes: [261, 264, 265],
    summary:
      '唐末的关键已从一镇主帅的继承，转为强镇兼并、结盟与争夺朝廷。朱温迫使昭宗迁都洛阳，李克用仍据太原。',
    entries: [
      [0, '刘仁恭', '刘仁恭早年依靠李克用进入幽州，后来与河东决裂。地方势力之间的联盟也会改变。', 'rivals'],
      [0, '王镕', '王镕长期据有成德，周旋于河东与朱温等势力之间。这里以本镇仍有自己的主帅着色。', 'rivals'],
      [0, '罗绍威', '罗绍威掌握魏博，又与朱温结盟。结盟不意味着魏博已完全并入宣武军。', 'move-luoyang'],
      blank('huang-capital'),
      [
        2,
        '青州等镇',
        '原来的淄青辖地早已分拆。青州王师范在903年败降朱温，次年仍在青州，后来才被撤换。',
        'move-luoyang',
      ],
      [
        0,
        '李克用',
        '李克用以太原为重心，与朱温争夺北方。对照820年，河东在唐末已能独立决定与其他军镇的关系。',
        'rivals',
      ],
      [
        4,
        '朱温',
        '朱温的根基在汴州。他掌握的势力已越出宣武军，904年迫使昭宗迁都洛阳。色块标出根基，不能视作他当年的全部辖境。',
        'move-luoyang',
      ],
    ],
  },
];
export const commandLinks: Record<string, number> = {
  hebei: 763,
  huaixi: 817,
  'three-return': 822,
  rivals: 904,
  'move-luoyang': 904,
};
export const chronicle = (volume: number) => 'https://zh.wikisource.org/wiki/資治通鑑/卷' + volume;
