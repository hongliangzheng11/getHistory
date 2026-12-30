import { timelineReadings } from './timelineReadings';
import { allEraEvents, allEraPeople } from './eraExpansion';
import { canonicalPersonId, PERSON_ID_ALIASES } from './personIdentity';
import { warringStatesEntries } from './warringStatesDeepening';
import { westernZhouEvents, westernZhouPeople } from './westernZhouDeepening';
import { supplementalEvents, supplementalPeople } from './supplementalEvents';
import { bookPassages, isP2SpringReading } from './bookPassages';
import { chronologicalEvents } from './eventYears';
import { tableExamples } from './tableExamples';
import { zhaoPassages } from './zhaoPassages';
import { extraPeople } from './tangReading';
import { openings } from './openingTranslations';
import { guides } from './readingGuides';
import { withSpringPeople, withSpringEvents } from './spring';
import { topicProfiles } from './topics/profiles';
import { profileSources, studySources } from './topics/sources';
import { INSERTIONS, PERIOD_PEOPLE, withLaterEvents } from './expansion';
import { withSuiTang, withSuiTangPeople } from './suitang';
import { BIOS, EXTRA_PEOPLE, PASSAGES } from './chu';
import { EPISODES, ERAS_WITH_STORIES } from './encounters';
import CLASSICAL_BOOK from './classical-shiji.json';
import CLASSICAL_AUDIT from './classical-audit.json';
import { HISTORY_EVENTS, HISTORY_PEOPLE, withDeepenedEvents, withDeepenedPeople, withAncientEarlyEvents } from './history';
import { TIMELINE_ERAS } from './timeline';
import { TIMELINE_EVENT_DETAILS } from './timeline-event-details';

export type Person = {
  id: string;
  type: 'person';
  name: string;
  aliases?: string[];
  courtesy?: string;
  era?: string;
  role:
    | '君主'
    | '诸侯'
    | '谋士'
    | '将领'
    | '宗亲'
    | '宫廷人物'
    | '将相'
    | '思想家'
    | '改革者'
    | '刺客'
    | '史家'
    | '使者'
    | '政治人物'
    | '起义领袖'
    | '军事统帅'
    | '文学家'
    | '宗教人物'
    | '施印者'
    | '商人'
    | '官员'
    | '学者'
    | '医学家'
    | '科学家'
    | '工匠'
    | '教育家'
    | '封君'
    | '实业家'
    | '艺术家';
  initial: string;
  color: string;
  summary: string;
  readingNote: string;
  biography: string[];
  eventIds: string[];
  chapterIds: string[];
  sourceIds?: string[];
};
export type Event = {
  id: string;
  type: 'event';
  date: string;
  era: string;
  laterEraId?: string;
  title: string;
  summary: string;
  background?: string;
  course?: string[];
  outcome?: string;
  dateConfidence?: string;
  sourceIds?: string[];
  readingNote: string;
  chapterIds: string[];
  personIds: string[];
  marker: string;
};
export type Passage = {
  anchor: string;
  itemIds: string[];
  heading: string;
  original: string;
  source: string;
  note: string;
  translation?: string[];
};
export type ChapterCategory = '本纪' | '世家' | '列传' | '表' | '书';
export type ClassicalBlock = { type: 'heading' | 'paragraph'; text: string };
export type Chapter = {
  id: string;
  type: 'chapter';
  number: string;
  category: ChapterCategory;
  title: string;
  summary: string;
  readingTime: string;
  peopleIds: string[];
  eventIds: string[];
  passages: Passage[];
  classicalBlocks: ClassicalBlock[];
  classicalPrivateUseGlyphCount: number;
  classicalSourceUrl: string;
};
export type LibraryItem = Person | Event | Chapter;

const FEATURED_CHAPTERS: Record<
  string,
  Omit<Chapter, 'classicalBlocks' | 'classicalPrivateUseGlyphCount' | 'classicalSourceUrl' | 'readingTime'>
> = {
  '007': {
    id: 'chapter-xiangyu',
    type: 'chapter',
    number: '07',
    category: '本纪',
    title: '项羽本纪',
    summary: '从起兵反秦到楚汉相争，读项羽的崛起、抉择与结局。',
    peopleIds: ['person-xiangyu', 'person-liubang', 'person-fanzeng', 'person-xiangbo', 'person-zhangliang'],
    eventIds: ['event-entry', 'event-hongmen', 'event-gaixia'],
    passages: [
      {
        heading: '先入关中之约',
        anchor: '先破秦入咸陽者王之',
        itemIds: ['event-entry', 'event-hongmen', 'person-chuhuai', 'person-fankuai'],
        original: '怀王与诸将约曰：“先破秦入咸阳者王之。”',
        source: '《史记·项羽本纪》卷七（点校本，简体转写）',
        note: '这是樊哙在鸿门宴上引述的约定。“王之”指让他在当地称王。',
        translation: ['怀王和各路将领约定：“谁先攻破秦军、进入咸阳，就由谁在关中称王。”'],
      },
      {
        heading: '鸿门宴上的交锋',
        anchor: '沛公旦日從百餘騎來見項王',
        itemIds: ['event-hongmen', 'person-xiangyu', 'person-liubang'],
        original:
          '沛公旦日从百余骑来见项王，至鸿门，谢曰：“臣与将军戮力而攻秦，将军战河北，臣战河南，然不自意能先入关破秦，得复见将军于此。今者有小人之言，令将军与臣有郤。”',
        source: '《史记·项羽本纪》卷七（点校本，简体转写）',
        note: '“谢”在此处是谢罪、道歉；“有郤”指产生隔阂。原文标点依点校本整理。',
        translation: [
          '第二天清早，刘邦带着一百多名骑兵来到鸿门拜见项王，先向项王谢罪。他说：“我和将军合力攻秦，将军在黄河北面作战，我在黄河南面作战。我没想到自己竟先进入关中、攻破秦国，还能在这里再见到将军。现在有人说了坏话，使将军和我之间产生了嫌隙。”',
        ],
      },
    ],
  },
  '008': {
    id: 'chapter-gaozu',
    type: 'chapter',
    number: '08',
    category: '本纪',
    title: '高祖本纪',
    summary: '从《高祖本纪》核看先入关中、子婴出降与鸿门议和的纪年。',
    peopleIds: ['person-liubang', 'person-xiangyu', 'person-zhangliang'],
    eventIds: ['event-entry', 'event-hongmen', 'event-gaixia'],
    passages: [
      {
        heading: '先至霸上，秦王子婴出降',
        anchor: '秦王子嬰素車白馬',
        itemIds: ['event-entry', 'person-ziying', 'person-liubang'],
        original: '汉元年十月，沛公兵遂先诸侯至霸上。秦王子婴素车白马，系颈以组，封皇帝玺符节，降轵道旁。',
        source: '《史记·高祖本纪》卷八（点校本，简体转写）',
        note: '卷八另以简略叙述记录鸿门相见，宴席细节见卷七《项羽本纪》。',
        translation: [
          '汉元年十月，沛公的军队比其他诸侯先到霸上。秦王子婴乘着白马拉的素车，用丝带系在颈上，把皇帝的玉玺和符节封存起来，在轵道旁向沛公投降。',
        ],
      },
    ],
  },
  '055': {
    id: 'chapter-liuhou',
    type: 'chapter',
    number: '55',
    category: '世家',
    title: '留侯世家',
    summary: '张良如何从韩国旧臣成为刘邦的重要谋士，并在危局中维持联络。',
    peopleIds: ['person-zhangliang', 'person-xiangbo', 'person-liubang'],
    eventIds: ['event-hongmen', 'event-westward'],
    passages: [
      {
        heading: '项伯曾投张良处藏匿',
        anchor: '項伯嘗殺人',
        itemIds: ['person-xiangbo', 'person-zhangliang', 'event-hongmen'],
        original: '居下邳，为任侠。项伯尝杀人，从良匿。',
        source: '《史记·留侯世家》卷五十五（点校本，简体转写）',
        note: '此句记项伯曾投张良处藏匿；项伯为项羽叔父及鸿门宴前夜访张良，见卷七《项羽本纪》。',
        translation: ['张良住在下邳时，常以任侠之士的身份活动。项伯曾经杀过人，后来藏匿在张良那里。'],
      },
    ],
  },
};

const CHAPTER_CATEGORY_BY_VOLUME = (volume: number): ChapterCategory =>
  volume <= 12 ? '本纪' : volume <= 22 ? '表' : volume <= 30 ? '书' : volume <= 60 ? '世家' : '列传';
const classicalAuditByNumber = new Map(CLASSICAL_AUDIT.chapters.map((chapter) => [chapter.number, chapter]));
const classicalTitle = (title: string) =>
  title.replace(/第[一二三四五六七八九十百〇零]+$/, '').replace(/第\d+$/, '');
// The source uses a single newline per natural paragraph and may attach
// a heading to the first line of a commentary. Keep both independently.
function classicalBlocks(text: string): ClassicalBlock[] {
  const blocks: ClassicalBlock[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    const match = line.match(/^(={2,6})\s*([^=]+?)\s*\1(.*)$/);
    if (match) blocks.push({ type: 'heading', text: match[2] });
    const paragraph = (match ? match[3] : line).trim();
    if (paragraph) blocks.push({ type: 'paragraph', text: paragraph });
  }
  return blocks;
}

const volumes: Chapter[] = CLASSICAL_BOOK.map((entry) => {
  const number = String(entry.volume).padStart(3, '0');
  const featured = FEATURED_CHAPTERS[number];
  const blocks = classicalBlocks(entry.text);
  const translated = [...(featured?.passages ?? []), ...(PASSAGES[number] ?? [])];
  translated.push(...bookPassages(entry.volume, blocks));
  if (number === '081') translated.push(...zhaoPassages(blocks));
  const exampleLinks = tableExamples[entry.volume]?.itemIds ?? [];
  const opening = openings[entry.volume];
  if (opening) {
    const [original, meaning] = opening;
    const heading = number === '022' ? '索隐述赞节选' : number === '027' ? '索隐注节选' : '篇首选句';
    translated.push({ heading, original, anchor: original, translation: [meaning], itemIds: [],
      source: '《史记》卷' + entry.volume + ' · ' + heading,
      note: heading === '篇首选句' ? '' : '这段文字出自后人的评注。' });
  }
  if (number === '048') {
    const first = [
      [
        '燕雀与鸿鹄',
        '陈胜是阳城人，字涉。吴广是阳夏人，字叔。陈胜年轻时曾受雇为人耕田。有一次，他停下活儿走到田埂上，惆怅了很久，说：“将来谁要是富贵了，可别忘记大家。”同伴笑话他：“你给人家种地，哪来的富贵？”陈胜长叹一声：“唉，燕子和麻雀怎么能懂大雁和天鹅的志向呢！”',
        '“苟”指假如。“鸿鹄”在这里比喻志向远大的人。',
      ],
      [
        '大泽乡遇雨',
        '秦二世元年七月，朝廷征发百姓到渔阳戍守，九百人在大泽乡停驻。陈胜、吴广也在征发之列，担任屯长。大雨阻断了道路，他们估计已经误期。按篇中说法，误期要被处死。两人商量，逃走和起事都难免一死，何不为国事而死？陈胜认为百姓苦于秦政已久，公子扶苏和楚将项燕又素有人望，死讯尚未传遍，借用两人的名义起事，应当会有很多人响应。吴广表示赞同。他们去占卜，把卜者的话理解为要先在众人中树立威信。于是他们把写着“陈胜王”的帛书放入鱼腹，又让吴广夜里在祠旁模仿狐狸鸣叫，喊出“大楚兴，陈胜王”。第二天，士卒纷纷议论，指着陈胜看。',
        '“亡”指逃跑。“失期，法皆斩”是本篇叙述，不能直接推及秦代所有徭役。',
      ],
      [
        '从起事到张楚',
        '吴广平素关心别人，许多士卒愿意听从他。他故意激怒醉酒的军官，遭到鞭打，随后与陈胜一起杀了两名军官。陈胜召集众人说，大雨已经使大家误期，纵然免于处死，戍边的人本来也有十分之六七会死。壮士要死就得留下名声，难道王侯将相生来就属于某些家族吗？众人表示愿意听命。他们借扶苏和项燕的名义起事，袒露右臂，以大楚为号，筑坛盟誓。陈胜任将军，吴广任都尉。队伍从大泽乡攻下蕲县，又分兵向东，一路招集人马。到陈县时已有数万人。郡守和县令都不在，守丞战死，起义军占领陈县。几天后，当地长者和豪杰聚会议事，推举陈胜为王，政权号称张楚。',
        '“宁有种乎”是反问。“十六七”是十分之六七。',
      ],
    ];
    translated.splice(
      0,
      1,
      ...first.map(([heading, text, note], i) => ({
        heading,
        original: blocks[i].text,
        translation: [text],
        note,
        anchor: blocks[i].text.slice(0, 12),
        itemIds: ['person-chensheng', 'person-wuguang', 'event-chen-she'],
        source: '《史记·陈涉世家》卷四十八 · 第' + (i + 1) + '段',
      })),
    );
  }
  const anchorPosition = (p: Passage) => entry.text.indexOf(p.anchor);
  const audit = classicalAuditByNumber.get(number);
  const title = featured?.title ?? classicalTitle(audit?.title ?? `史记卷${number}`);
  return {
    id: featured?.id ?? `shiji-${number}`,
    type: 'chapter',
    number: String(entry.volume).padStart(2, '0'),
    category: CHAPTER_CATEGORY_BY_VOLUME(entry.volume),
    title,
    summary: guides[entry.volume][3],
    readingTime: `约 ${Math.max(1, Math.ceil(entry.text.length / 250))} 分钟`,
    peopleIds: [...(featured?.peopleIds ?? []), ...exampleLinks.filter(id => id.startsWith('person-'))],
    eventIds: [...(featured?.eventIds ?? []), ...exampleLinks.filter(id => id.startsWith('event-'))],
    // Preserve previously saved translation ordinals. New selections follow
    // existing ones, with original anchor order maintained inside both groups.
    passages: translated.sort((a, b) =>
      Number(isP2SpringReading(entry.volume, a.anchor)) - Number(isP2SpringReading(entry.volume, b.anchor)) ||
      anchorPosition(a) - anchorPosition(b)),
    classicalBlocks: blocks,
    classicalPrivateUseGlyphCount: entry.privateUseGlyphCount,
    classicalSourceUrl: entry.sourceUrl,
  };
});

export const CLASSICAL_SOURCE_AUDIT = CLASSICAL_AUDIT;
const SHIJI_PEOPLE: Person[] = [
  {
    id: 'person-huangdi',
    type: 'person',
    name: '黄帝',
    role: '君主',
    initial: '黄',
    color: '#8D5A42',
    summary: '《五帝本纪》叙述的上古君主，人物事迹带有传说时代色彩。',
    readingNote: '本篇属于上古传说叙事，不宜当作可逐年核定的实录。',
    biography: ['《五帝本纪》记其征伐诸侯、治理天下。', '司马迁将黄帝置于全书开篇，作为五帝叙事的起点。'],
    eventIds: [],
    chapterIds: ['shiji-001'],
  },
  {
    id: 'person-yao',
    type: 'person',
    name: '尧',
    role: '君主',
    initial: '尧',
    color: '#7A6C50',
    summary: '《五帝本纪》中的帝王，篇中叙及其举舜、命禹治水。',
    readingNote: '尧舜禅让是传统叙事，应与可考的王朝年代区分。',
    biography: ['《五帝本纪》记尧举舜摄政，并命禹治理水患。'],
    eventIds: [],
    chapterIds: ['shiji-001'],
  },
  {
    id: 'person-shun',
    type: 'person',
    name: '舜',
    role: '君主',
    initial: '舜',
    color: '#68775E',
    summary: '《五帝本纪》叙述的帝王，受尧举用，后来禅位于禹。',
    readingNote: '相关故事属于《史记》的上古传说叙事。',
    biography: ['《五帝本纪》记其受尧考察、摄行政事，后荐禹于天。'],
    eventIds: [],
    chapterIds: ['shiji-001'],
  },
  {
    id: 'person-yu',
    type: 'person',
    name: '禹',
    role: '君主',
    initial: '禹',
    color: '#607267',
    summary: '《夏本纪》叙述的夏代始祖，篇中重点记其治水与继位。',
    readingNote: '《夏本纪》以世次和治水叙事组织夏史，早期年代不能逐年确证。',
    biography: ['《五帝本纪》记禹治水并受舜禅让。', '《夏本纪》以禹为夏代世系叙事的开端。'],
    eventIds: [],
    chapterIds: ['shiji-001', 'shiji-002'],
  },
  {
    id: 'person-ziying',
    type: 'person',
    name: '秦王子婴',
    role: '君主',
    initial: '婴',
    color: '#7C6250',
    summary: '秦朝末代统治者，在刘邦军进入关中后出降。',
    readingNote: '关于其称王或称帝的具体名号，各史料表述有差异；本条沿用《史记·高祖本纪》的“秦王子婴”。',
    biography: ['《高祖本纪》记汉元年十月子婴在轵道旁向刘邦投降。', '秦王室投降后，秦朝统治结束。'],
    eventIds: ['event-entry'],
    chapterIds: ['chapter-gaozu'],
  },
  {
    id: 'person-tang',
    type: 'person',
    name: '商汤',
    role: '君主',
    initial: '汤',
    color: '#8A6849',
    summary: '《殷本纪》记载的商代开国君主，伐桀后诸侯归附。',
    readingNote: '篇中年代按传统记述展开，现代断代年表仅作约数参考。',
    biography: ['《殷本纪》记其兴起、伐桀并建立商的统治。'],
    eventIds: [],
    chapterIds: ['shiji-003'],
  },
  {
    id: 'person-zhou-wuwang',
    type: 'person',
    name: '周武王',
    role: '君主',
    initial: '武',
    color: '#7B5F49',
    summary: '《周本纪》中的周王，牧野之战后建立周朝。',
    readingNote: '牧野之战年份采用通行年表，非《史记》原文直接写出的公元纪年。',
    biography: ['《周本纪》记其伐纣、克商与周初分封。'],
    eventIds: [],
    chapterIds: ['shiji-004'],
  },
  {
    id: 'person-zhougong',
    type: 'person',
    name: '周公旦',
    role: '宗亲',
    initial: '旦',
    color: '#756A54',
    summary: '周武王之弟，周初辅佐成王，事迹见《鲁周公世家》。',
    readingNote: '《史记》相关篇章叙述其辅政与周初秩序。',
    biography: ['《鲁周公世家》记周公辅佐成王及鲁国封建源流。'],
    eventIds: [],
    chapterIds: ['shiji-004', 'shiji-033'],
  },
  {
    id: 'person-qihuan',
    type: 'person',
    name: '齐桓公',
    role: '诸侯',
    initial: '桓',
    color: '#8A7654',
    summary: '春秋齐国君主，任用管仲并主持诸侯会盟。',
    readingNote: '“霸主”等概括是后世历史分类；具体事迹见《齐太公世家》。',
    biography: ['《齐太公世家》记其任用管仲、整顿齐政并会盟诸侯。'],
    eventIds: [],
    chapterIds: ['shiji-032'],
  },
  {
    id: 'person-guanzhong',
    type: 'person',
    name: '管仲',
    role: '谋士',
    initial: '仲',
    color: '#607568',
    summary: '齐桓公的重要辅臣，事迹见《管晏列传》与《齐太公世家》。',
    readingNote: '可对读列传的人物传记和世家的齐国纪事。',
    biography: ['《管晏列传》记其辅佐齐桓公、治理齐国。'],
    eventIds: [],
    chapterIds: ['shiji-032', 'shiji-062'],
  },
  {
    id: 'person-jinwen',
    type: 'person',
    name: '晋文公',
    role: '诸侯',
    initial: '重',
    color: '#776753',
    summary: '春秋晋国君主，流亡返国后与楚争衡。',
    readingNote: '《晋世家》以晋国世系和晋文公复国经历为主线。',
    biography: ['《晋世家》记重耳流亡、返晋即位及城濮之战。'],
    eventIds: [],
    chapterIds: ['shiji-039'],
  },
  {
    id: 'person-confucius',
    type: 'person',
    name: '孔子',
    role: '思想家',
    initial: '丘',
    color: '#7B6853',
    summary: '春秋末期思想家，《孔子世家》记其生平与政治经历。',
    readingNote: '本篇是司马迁的传记叙事，读时可区分人物言行与后世阐释。',
    biography: ['《孔子世家》记其求仕、周游列国及晚年整理典籍等事。'],
    eventIds: [],
    chapterIds: ['shiji-047'],
  },
  {
    id: 'person-sunwu',
    type: 'person',
    name: '孙武',
    role: '将领',
    initial: '武',
    color: '#52695E',
    summary: '《孙子吴起列传》记载的兵家人物，与吴国军事活动相关。',
    readingNote: '《史记》对其生平的记载较简略，不将后世传说补成确定史实。',
    biography: ['《孙子吴起列传》记其以兵法见吴王阖闾。'],
    eventIds: [],
    chapterIds: ['shiji-065'],
  },
  {
    id: 'person-wuzixu',
    type: 'person',
    name: '伍子胥',
    role: '谋士',
    initial: '胥',
    color: '#6D6958',
    summary: '吴国重臣，其经历见《伍子胥列传》及相关诸侯世家。',
    readingNote: '可对读伍子胥个人传记和吴、楚两国叙事。',
    biography: ['《伍子胥列传》记其出亡、入吴及参与吴国政事。'],
    eventIds: [],
    chapterIds: ['shiji-031', 'shiji-040', 'shiji-066'],
  },
  {
    id: 'person-goujian',
    type: 'person',
    name: '勾践',
    role: '诸侯',
    initial: '践',
    color: '#63765E',
    summary: '越国君主，《越王勾践世家》记其与吴国长期争战。',
    readingNote: '《史记》各篇对吴越关系提供不同侧面的叙述。',
    biography: ['《越王勾践世家》记越国受挫、复国及灭吴过程。'],
    eventIds: [],
    chapterIds: ['shiji-041'],
  },
  {
    id: 'person-fanli',
    type: 'person',
    name: '范蠡',
    role: '谋士',
    initial: '蠡',
    color: '#87704E',
    summary: '越国谋臣，事迹见《越王勾践世家》。',
    readingNote: '传记中的功成身退叙述也包含司马迁的史论与人物评价。',
    biography: ['《越王勾践世家》记其辅佐勾践，并叙其离越后的经历。'],
    eventIds: [],
    chapterIds: ['shiji-041'],
  },
  {
    id: 'person-shangyang',
    type: 'person',
    name: '商鞅',
    role: '改革者',
    initial: '鞅',
    color: '#82674C',
    summary: '秦孝公时在秦推行变法，事迹见《商君列传》。',
    readingNote: '《秦本纪》和《商君列传》可对读秦国纪年与个人传记。',
    biography: ['《商君列传》记其入秦、变法、封爵及最终结局。'],
    eventIds: [],
    chapterIds: ['shiji-005', 'shiji-068'],
  },
  {
    id: 'person-suqin',
    type: 'person',
    name: '苏秦',
    role: '谋士',
    initial: '秦',
    color: '#65705A',
    summary: '战国纵横家，事迹见《苏秦列传》。',
    readingNote: '纵横家传记的年代与人物关系有复杂问题，宜对照篇中文字和注释阅读。',
    biography: ['《苏秦列传》叙述其游说诸侯、参与合纵的经历。'],
    eventIds: [],
    chapterIds: ['shiji-069'],
  },
  {
    id: 'person-zhangyi',
    type: 'person',
    name: '张仪',
    role: '谋士',
    initial: '仪',
    color: '#8B654B',
    summary: '战国纵横家，事迹见《张仪列传》及《秦本纪》。',
    readingNote: '本篇叙述连横游说及其在秦、魏等国的政治活动。',
    biography: ['《张仪列传》记其游说诸侯并在秦国任职。'],
    eventIds: [],
    chapterIds: ['shiji-005', 'shiji-070'],
  },
  {
    id: 'person-quyuan',
    type: 'person',
    name: '屈原',
    role: '思想家',
    initial: '原',
    color: '#5D7169',
    summary: '楚国政治人物与辞赋作者，见《屈原贾生列传》。',
    readingNote: '该篇同时传记屈原与贾谊，阅读时注意史家叙事与作品传说的区别。',
    biography: ['《屈原贾生列传》记其仕楚、受谗及放逐等经历。'],
    eventIds: [],
    chapterIds: ['shiji-040', 'shiji-084'],
  },
  {
    id: 'person-mengchang',
    type: 'person',
    name: '孟尝君',
    role: '诸侯',
    initial: '田',
    color: '#8A7250',
    summary: '齐国田氏贵族，门客故事见《孟尝君列传》。',
    readingNote: '篇章对其养士和游说经历多有叙述，须留意史家评价。',
    biography: ['《孟尝君列传》记其广招宾客及在齐、秦等国的经历。'],
    eventIds: [],
    chapterIds: ['shiji-075'],
  },
  {
    id: 'person-pingyuan',
    type: 'person',
    name: '平原君',
    role: '诸侯',
    initial: '胜',
    color: '#80674F',
    summary: '赵国公子赵胜，事迹见《平原君虞卿列传》。',
    readingNote: '本篇关联赵国政治、邯郸之围与诸侯外交。',
    biography: ['《平原君虞卿列传》记其在赵国任职及赴楚求援。'],
    eventIds: [],
    chapterIds: ['shiji-043', 'shiji-076'],
  },
  {
    id: 'person-xinling',
    type: 'person',
    name: '信陵君',
    role: '诸侯',
    initial: '无',
    color: '#6A735D',
    summary: '魏国公子无忌，事迹见《魏公子列传》。',
    readingNote: '本篇讲述其礼贤、窃符救赵等故事。',
    biography: ['《魏公子列传》记其招贤纳士及救赵行动。'],
    eventIds: [],
    chapterIds: ['shiji-044', 'shiji-077'],
  },
  {
    id: 'person-baiqi',
    type: 'person',
    name: '白起',
    role: '将领',
    initial: '起',
    color: '#77594F',
    summary: '秦国将领，战事见《白起王翦列传》。',
    readingNote: '可将白起传与《六国年表》《赵世家》对照，留意各篇记录角度。',
    biography: ['《白起王翦列传》记其在秦军中任将及长平等战事。'],
    eventIds: [],
    chapterIds: ['shiji-015', 'shiji-073'],
  },
  {
    id: 'person-lianpo',
    type: 'person',
    name: '廉颇',
    role: '将领',
    initial: '颇',
    color: '#647267',
    summary: '赵国将领，与蔺相如并见于合传。',
    readingNote: '将相和等故事见《廉颇蔺相如列传》，也可对读《赵世家》。',
    biography: ['《廉颇蔺相如列传》记其守赵、与秦军交战及将相关系。'],
    eventIds: [],
    chapterIds: ['shiji-043', 'shiji-081'],
  },
  {
    id: 'person-linxiangru',
    type: 'person',
    name: '蔺相如',
    role: '谋士',
    initial: '相',
    color: '#8B704F',
    summary: '赵国上大夫，完璧归赵与渑池之会见于合传。',
    readingNote: '相关故事集中在《廉颇蔺相如列传》。',
    biography: ['《廉颇蔺相如列传》记其奉璧入秦、渑池之会及与廉颇相和。'],
    eventIds: [],
    chapterIds: ['shiji-043', 'shiji-081'],
  },
  {
    id: 'person-jingke',
    type: 'person',
    name: '荆轲',
    role: '刺客',
    initial: '轲',
    color: '#796154',
    summary: '燕太子丹所遣刺客，事迹见《刺客列传》。',
    readingNote: '《史记》叙事有戏剧性，人物行动以原文为准，不作影视化补写。',
    biography: ['《刺客列传》记其受燕太子丹之托入秦行刺，最终失败。'],
    eventIds: [],
    chapterIds: ['shiji-034', 'shiji-086'],
  },
  {
    id: 'person-qinshihuang',
    type: 'person',
    name: '秦始皇',
    role: '君主',
    initial: '政',
    color: '#8A5A43',
    summary: '秦王政兼并六国后称皇帝，事迹见《秦始皇本纪》。',
    readingNote: '《史记》本纪叙述其统一、制度举措和晚年巡行；评价应联系原文。',
    biography: ['《秦始皇本纪》记秦并天下、统一制度及秦始皇巡行。'],
    eventIds: [],
    chapterIds: ['shiji-006'],
  },
  {
    id: 'person-lisi',
    type: 'person',
    name: '李斯',
    role: '将相',
    initial: '斯',
    color: '#80624E',
    summary: '秦朝丞相，参与秦统一后的政令制定，见《李斯列传》。',
    readingNote: '本篇还叙秦末宫廷变化与李斯的结局。',
    biography: ['《李斯列传》记其入秦、任官、参与议定制度及秦末经历。'],
    eventIds: [],
    chapterIds: ['shiji-006', 'shiji-087'],
  },
  {
    id: 'person-chensheng',
    type: 'person',
    name: '陈胜',
    role: '将领',
    initial: '胜',
    color: '#75634F',
    summary: '秦末起事领袖，《陈涉世家》记其起兵及政权兴亡。',
    readingNote: '本篇以“世家”体例书写平民出身的起事者，值得留意。',
    biography: ['《陈涉世家》记其与吴广起事、建立张楚及其败亡。'],
    eventIds: [],
    chapterIds: ['shiji-006', 'shiji-048'],
  },
  {
    id: 'person-hanxin',
    type: 'person',
    name: '韩信',
    role: '将领',
    initial: '信',
    color: '#526C63',
    summary: '汉初将领，楚汉战争及其身后遭遇见《淮阴侯列传》。',
    readingNote: '《淮阴侯列传》含有多层人物评价，可把叙事事实和史论分开读。',
    biography: ['《淮阴侯列传》记其从汉、参与楚汉战争及被诛经过。'],
    eventIds: ['event-gaixia'],
    chapterIds: ['chapter-gaozu', 'shiji-092'],
  },
  {
    id: 'person-xiaohe',
    type: 'person',
    name: '萧何',
    role: '将相',
    initial: '何',
    color: '#69725E',
    summary: '汉初丞相，事迹见《萧相国世家》。',
    readingNote: '可与《高祖本纪》对读他在楚汉战争和汉初政局中的作用。',
    biography: ['《萧相国世家》记其辅佐刘邦、治理关中及汉初任相。'],
    eventIds: ['event-entry'],
    chapterIds: ['chapter-gaozu', 'shiji-053'],
  },
  {
    id: 'person-luhou',
    type: 'person',
    name: '吕后',
    role: '宗亲',
    initial: '吕',
    color: '#8B634B',
    summary: '刘邦皇后，汉初政局的重要人物，见《吕太后本纪》。',
    readingNote: '本纪记载吕后临朝及诸吕兴衰，避免仅按后世标签概括。',
    biography: ['《吕太后本纪》记其在高祖死后掌权及去世后的权力更替。'],
    eventIds: [],
    chapterIds: ['shiji-009', 'shiji-049'],
  },
  {
    id: 'person-wendi',
    type: 'person',
    name: '汉文帝',
    role: '君主',
    initial: '恒',
    color: '#66775F',
    summary: '西汉皇帝，相关纪年与政事见《孝文本纪》。',
    readingNote: '篇目有残缺和传承问题，人物节点只作目录导航。',
    biography: ['《孝文本纪》记其即位、朝政与在位时期的纪事。'],
    eventIds: [],
    chapterIds: ['shiji-010'],
  },
  {
    id: 'person-jingdi',
    type: 'person',
    name: '汉景帝',
    role: '君主',
    initial: '启',
    color: '#69735A',
    summary: '西汉皇帝，纪事见《孝景本纪》及诸侯列传。',
    readingNote: '《孝景本纪》传本内容有特殊情况，可与相关列传和年表互证。',
    biography: ['《孝景本纪》及《吴王濞列传》等篇涉及其朝政和诸侯国事。'],
    eventIds: [],
    chapterIds: ['shiji-011', 'shiji-106'],
  },
  {
    id: 'person-wudi',
    type: 'person',
    name: '汉武帝',
    role: '君主',
    initial: '彻',
    color: '#8C5D46',
    summary: '西汉皇帝，《史记》多篇记其时期的政事与对外活动。',
    readingNote: '《史记》下限有太初、天汉、武帝末年等说法，不能简单等同于西汉灭亡。',
    biography: [
      '《孝武本纪》及《史记》多篇记其礼制、边事和朝政。',
      '常见说法以太初年间为《史记》记事下限，学界对此另有讨论。',
    ],
    eventIds: [],
    chapterIds: ['shiji-012', 'shiji-026'],
  },
  {
    id: 'person-zhangqian',
    type: 'person',
    name: '张骞',
    role: '使者',
    initial: '骞',
    color: '#687567',
    summary: '西汉使者，出使西域的经历见《大宛列传》。',
    readingNote: '《大宛列传》记述汉使与西域诸国交往，也包含司马迁对地理见闻的整理。',
    biography: [
      '奉使的缘由｜张骞是汉中人，汉武帝建元年间在宫中任郎官。朝廷从归降的匈奴人口中听说，月氏人被迫西迁，可能愿意与汉联合。张骞应募出使，随行者中有熟悉匈奴语言和习俗的堂邑父。',
      '被留十余年｜使团从陇西出发，途中被匈奴扣留。张骞在那里成家，有了孩子，却仍保留代表汉廷使者身份的符节。等到看管放松，他才带着同伴继续西行。',
      '月氏为何不愿东返｜张骞抵达大宛，经康居转到大月氏。月氏人已经在新的土地上安顿下来，离汉朝又远，无意再回头报仇。张骞停留一年多，仍未能取得明确的结盟承诺。',
      '带回的见闻｜返程中张骞再次被扣，后来趁匈奴内乱回到汉朝。他向武帝报告亲历的大宛、康居、大月氏和大夏，也介绍从当地听来的其他国家。读《大宛列传》时可以留意哪些地方是他亲眼所见。',
      '再度西行｜后来张骞带着使团前往乌孙，分派副使到周边各地。乌孙派人随他回汉，其他使者也陆续带回消息。最初未能实现的结盟，逐渐发展成多条往返的使节路线。',
    ],
    eventIds: [],
    chapterIds: ['shiji-123'],
  },
  {
    id: 'person-simaqian',
    type: 'person',
    name: '司马迁',
    role: '史家',
    initial: '迁',
    color: '#8A704E',
    summary: '《史记》作者，生平与著述宗旨见《太史公自序》。',
    readingNote: '《太史公自序》是司马迁对家学、篇目和写作宗旨的重要自述文本。',
    biography: [
      '龙门与远游｜司马迁生于龙门，早年随父亲司马谈接触古代文献。他在《太史公自序》中回忆，二十岁时南游江淮，登会稽，后来又到齐鲁访学。各地遗迹和口头传说也进入了他的历史叙述。',
      '父亲的嘱托｜司马谈担任太史令，临终前在洛阳与儿子相见，希望他接续整理先人的史业。司马迁后来继任太史令，得以查阅朝廷收藏的文书档案。',
      '历法与纪年｜太史令还要处理天文历法事务。武帝时司马迁参与太初改历。要把诸侯各自记载的年代放进同一张表，他还得辨认不同国君的纪年如何对应。',
      '李陵之祸｜司马迁因替兵败降匈奴的李陵辩解而获罪，遭受宫刑。《太史公自序》写到，他在困厄中想到前人如何借著述表达未能实现的志向，随后继续整理史稿。',
      '同一件事，多种视角｜他用本纪、表、书、世家和列传组织全书。比如楚汉之争，读项羽和刘邦的本纪会看到不同的抉择，再查《秦楚之际月表》，就能把分散的行动放回相同的月份。',
    ],
    eventIds: [],
    chapterIds: ['shiji-130'],
  },
  {
    id: 'person-liubang',
    type: 'person',
    name: '刘邦',
    courtesy: '沛公',
    role: '君主',
    initial: '邦',
    color: '#8D5A42',
    summary: '先入关中的一方领袖，鸿门宴后成为汉王。',
    readingNote: '在《史记》的鸿门宴叙事中，他通过谢罪、解释和退场保全自身。',
    biography: ['秦末起兵，率军进入关中。', '鸿门宴后受封汉王，后来建立汉朝。'],
    eventIds: ['event-entry', 'event-hongmen', 'event-westward', 'event-gaixia'],
    chapterIds: ['chapter-gaozu', 'chapter-xiangyu'],
  },
  {
    id: 'person-xiangyu',
    type: 'person',
    name: '项羽',
    courtesy: '项王',
    role: '诸侯',
    initial: '羽',
    color: '#53695E',
    summary: '楚军的重要统帅，鸿门宴时拥有显著军事优势。',
    readingNote: '对照《项羽本纪》中的言行，区分叙事事实与后人的人物评价。',
    biography: ['随叔父项梁起兵反秦，逐渐成为楚军主力统帅。', '鸿门宴后分封诸侯，与刘邦展开楚汉战争。'],
    eventIds: ['event-entry', 'event-hongmen', 'event-westward', 'event-gaixia'],
    chapterIds: ['chapter-xiangyu', 'chapter-gaozu'],
  },
  {
    id: 'person-zhangliang',
    type: 'person',
    name: '张良',
    courtesy: '子房',
    role: '谋士',
    initial: '良',
    color: '#9A7A49',
    summary: '跟随刘邦的谋士，与项伯原有交往。',
    readingNote: '鸿门宴中的联络和判断，显示私人关系如何进入政治决策。',
    biography: ['出身韩国旧贵族，秦灭韩后曾谋求复仇。', '后来辅佐刘邦，封留侯。'],
    eventIds: ['event-hongmen', 'event-westward'],
    chapterIds: ['chapter-liuhou', 'chapter-gaozu'],
  },
  {
    id: 'person-fanzeng',
    type: 'person',
    name: '范增',
    courtesy: '亚父',
    role: '谋士',
    initial: '增',
    color: '#765A57',
    summary: '项羽阵营的重要谋士，鸿门宴上多次示意项羽。',
    readingNote: '《史记》通过举玉玦等动作表现他的急切，这是文本呈现的人物形象。',
    biography: ['辅佐项梁、项羽，参与楚军决策。', '鸿门宴中主张趁机除去刘邦。'],
    eventIds: ['event-hongmen'],
    chapterIds: ['chapter-xiangyu'],
  },
  {
    id: 'person-xiangbo',
    type: 'person',
    name: '项伯',
    courtesy: '项缠',
    role: '宗亲',
    initial: '伯',
    color: '#66765C',
    summary: '项羽叔父，与张良相识，曾在刘邦与项羽之间传话。',
    readingNote: '他既是项羽家族成员，也与张良有旧交；可从两条关系线读他的行动。',
    biography: ['项羽的叔父，任楚左尹。', '鸿门宴前连夜通知张良，后来又陪同刘邦入见项羽。'],
    eventIds: ['event-hongmen'],
    chapterIds: ['chapter-liuhou', 'chapter-xiangyu'],
  },
];
const SHIJI_EVENTS: Event[] = [
  {
    id: 'event-entry',
    type: 'event',
    date: '汉元年十月 · 秦汉历岁首',
    era: '秦末',
    title: '刘邦入关与子婴出降',
    summary: '《高祖本纪》记沛公先诸侯抵达霸上，秦王子婴在轵道旁投降；项羽随后率军入关。',
    background:
      '秦末各路反秦军队争夺关中。怀王曾约定先攻入咸阳者可称王，刘邦与项羽分别从不同方向推进；刘邦军先到咸阳附近，秦廷已无力继续组织有效抵抗。',
    course: [
      '汉元年十月，刘邦军先于其他诸侯抵达霸上。',
      '秦王子婴乘素车白马、颈系丝带，把皇帝玺符封存后，在轵道旁向刘邦投降。',
      '刘邦进入咸阳后封存秦宫府库，随后退军驻于霸上。',
    ],
    outcome:
      '秦王室投降，秦朝统治结束；项羽随后率主力进入关中，刘邦与项羽之间的军政竞争转为公开危局，并引出鸿门宴。',
    readingNote:
      '原书记作“汉元年十月”。秦、汉初沿用秦历，以十月为岁首；汉元年通常标作前206年，但将十月直接换算为公元前年份会受历法换年口径影响。这里保留原书纪年，不强标单一年份。',
    chapterIds: ['chapter-gaozu', 'chapter-xiangyu'],
    personIds: ['person-liubang', 'person-xiangyu', 'person-xiaohe', 'person-ziying'],
    marker: '01',
  },
  {
    id: 'event-hongmen',
    type: 'event',
    date: '汉元年十二月中',
    era: '秦末',
    title: '鸿门宴',
    summary: '刘邦赴鸿门见项羽。谢罪、舞剑与樊哙陈词，让宴席成为一次政治危局。',
    background:
      '刘邦先入咸阳后退驻霸上；项羽率诸侯主力入关，驻军鸿门。项羽一方兵力占优，范增主张趁机除掉刘邦；张良与项伯的旧交则让刘邦提前得知危险。',
    course: [
      '项伯夜访张良，张良把消息告知刘邦；刘邦决定亲赴鸿门向项羽解释。',
      '刘邦在宴席上谢罪，说明自己无意与项羽争功；范增数次示意项羽，项庄借舞剑伺机行刺。',
      '樊哙闯入帐中替刘邦辩解；刘邦起身如厕，招呼樊哙一同出去。随后刘邦返回霸上，张良留下向项羽致歉。',
    ],
    outcome:
      '项羽没有在宴席上杀刘邦，刘邦暂时脱险。双方矛盾并未化解，项羽随后分封诸侯，楚汉战争继续发展；具体席间细节以《项羽本纪》的叙述为准。',
    readingNote:
      '《高祖本纪》记在十二月中沛公赴鸿门谢罪，卷七补充宴席细节；原文没有精确到日。秦汉初以十月为岁首，月份按原书纪年展示，不强行换算为公元前年份。',
    chapterIds: ['chapter-xiangyu', 'chapter-gaozu', 'chapter-liuhou'],
    personIds: [
      'person-liubang',
      'person-xiangyu',
      'person-zhangliang',
      'person-fanzeng',
      'person-xiangbo',
      'person-fankuai',
      'person-xiangzhuang',
    ],
    marker: '02',
  },
  {
    id: 'event-westward',
    type: 'event',
    date: '汉元年四月 · 前206年',
    era: '楚汉',
    title: '刘邦赴汉中',
    summary: '项羽分封诸侯后，刘邦被封为汉王，四月启程赴封国，楚汉对峙逐步展开。',
    background:
      '秦亡后项羽主持分封，自称西楚霸王，把刘邦封在汉中、巴蜀一带。刘邦接受封号，但关中归属和诸侯地位安排使双方矛盾仍然尖锐。',
    course: [
      '汉元年四月，各诸侯陆续前往封国；刘邦率军离开关中，前往汉中。',
      '刘邦进入汉中后整顿军队、任用将领，并按张良等人的建议处理退路和防务。',
      '楚汉双方围绕关中与中原控制权重新部署，冲突逐渐扩大。',
    ],
    outcome:
      '刘邦以汉王身份建立了与项羽相对的政治和军事基地。“汉王”此时是封号，汉朝尚未建立；随后刘邦出兵关中，楚汉战争全面展开。',
    readingNote:
      '《高祖本纪》记“四月”诸侯各就封国；《项羽本纪》也以汉元年四月记此事。“汉王”是刘邦当时的封号，汉朝尚未建立。',
    chapterIds: ['chapter-gaozu', 'chapter-liuhou', 'chapter-xiangyu'],
    personIds: ['person-liubang', 'person-xiangyu', 'person-zhangliang', 'person-zhanghan'],
    marker: '03',
  },
  {
    id: 'event-gaixia',
    type: 'event',
    date: '汉五年 · 约前202年',
    era: '楚汉',
    title: '垓下之围',
    summary: '楚汉战争后期，刘邦与诸侯合兵在垓下击败项羽，战争走向终局。',
    background:
      '楚汉战争持续多年，双方反复争夺中原。刘邦逐步取得诸侯支持，并通过调动韩信、彭越等力量压缩楚军活动空间；项羽则面临兵员和补给压力。',
    course: [
      '汉军与诸侯军在垓下合围楚军，楚军夜间听到汉军营中传唱楚地歌谣。',
      '项羽突围南走，途中与汉军骑兵交战；随从逐渐减少，最后抵达乌江。',
      '项羽拒绝渡江，最终自刎；楚军主力失去统帅，抵抗迅速瓦解。',
    ],
    outcome:
      '楚汉战争基本结束，刘邦取得统一政权的优势，随后建立汉朝。关于垓下战事的文学化细节，以《项羽本纪》文本为准，不把后世演绎当作补充史实。',
    readingNote: '《高祖本纪》记汉五年垓下决胜；《项羽本纪》详述项羽败亡。公元前年份换算为约前202年。',
    chapterIds: ['chapter-liuhou', 'chapter-gaozu', 'chapter-xiangyu'],
    personIds: ['person-liubang', 'person-xiangyu', 'person-hanxin', 'person-pengyue', 'person-yingbu'],
    marker: '04',
  },
];

const existingShijiEventIds = new Set(SHIJI_EVENTS.map((entry) => entry.id));
const TIMELINE_EVENTS: Event[] = TIMELINE_ERAS.flatMap((era) =>
  era.milestones.flatMap((milestone) => {
    const id = milestone.eventId ?? `event-${milestone.id}`;
    const detail = TIMELINE_EVENT_DETAILS[milestone.id];
    if (existingShijiEventIds.has(id) || !detail) return [];
    return [
      {
        id,
        type: 'event' as const,
        date: milestone.date,
        era: era.name,
        title: milestone.title,
        summary: milestone.summary,
        background: detail.background,
        course: detail.course,
        outcome: detail.outcome,
        dateConfidence: detail.dateConfidence ?? milestone.basis,
        sourceIds: detail.sourceIds ?? [],
        readingNote: `史料线索　${milestone.basis}。可从相关篇目对照原典。`,
        chapterIds: [milestone.chapterId],
        personIds: detail.personIds ?? [],
        marker: String(milestone.id.length).padStart(2, '0'),
      },
    ];
  }),
);

const aliases: Record<string, string[]> = {
  liubang: ['汉高祖', '汉高帝', '刘季', '沛公', '汉王'],
  xiangyu: ['项籍', '西楚霸王', '项王'],
  qinshihuang: ['嬴政', '秦王政', '始皇帝'],
  hanxin: ['淮阴侯', '齐王韩信'],
  luhou: ['吕雉', '吕太后', '高后'],
  wudi: ['刘彻'],
  confucius: ['孔丘', '仲尼'],
  sunwu: ['孙子'],
  zhangliang: ['留侯', '张子房'],
  chensheng: ['陈涉'],
  goujian: ['句践'],
  mengchang: ['田文'],
  pingyuan: ['赵胜'],
  xinling: ['魏无忌'],
  ziying: ['子婴'],
};
const periods = [
  ['上古传说', 'huangdi yao shun'],
  ['夏', 'yu'],
  ['商', 'tang'],
  ['西周', 'zhou-wuwang zhougong'],
  ['春秋', 'qihuan guanzhong jinwen confucius sunwu wuzixu goujian fanli'],
  ['战国', 'shangyang suqin zhangyi quyuan mengchang pingyuan xinling baiqi lianpo linxiangru jingke'],
  ['秦', 'qinshihuang lisi chensheng ziying'],
  ['秦末—汉初', 'hanxin xiaohe luhou liubang xiangyu zhangliang fanzeng xiangbo'],
  ['西汉', 'wendi jingdi wudi zhangqian simaqian'],
];
const originalPeople = [...supplementalPeople, ...withDeepenedPeople(withSpringPeople(
  withSuiTangPeople([...SHIJI_PEOPLE, ...EXTRA_PEOPLE, ...HISTORY_PEOPLE, ...PERIOD_PEOPLE]),
))];
const personIndex=new Map(originalPeople.map(person=>[person.id,person]));
const mergedPersonIds = new Set<string>(Object.values(PERSON_ID_ALIASES));
for(const person of [...westernZhouPeople,...allEraPeople]){
  const old=personIndex.get(person.id);
  personIndex.set(person.id,old?{
    ...person,...old,
    ...(mergedPersonIds.has(person.id) ? {
      biography: [...new Set([...old.biography,...person.biography])],
      aliases: [...new Set([...(old.aliases??[]),...(person.aliases??[])])],
    } : {}),
    eventIds:[...new Set([...old.eventIds,...person.eventIds])],
    chapterIds:[...new Set([...old.chapterIds,...person.chapterIds])],
    sourceIds:[...new Set([...(old.sourceIds??[]),...(person.sourceIds??[])])],
  }:person);
}
const people=[...personIndex.values()];
const laterEvents = withDeepenedEvents(withSuiTang(withLaterEvents(HISTORY_EVENTS)));
const originalEvents = withAncientEarlyEvents(withSpringEvents([
  ...SHIJI_EVENTS,
  ...TIMELINE_EVENTS,
  ...EPISODES,
  ...INSERTIONS.filter((x) => !x.event.laterEraId).map((x) => x.event),
  ...laterEvents,
  ...supplementalEvents,
  ...allEraEvents,
]));
const eventIndex=new Map(originalEvents.map(event=>[event.id,event]));
for(const event of westernZhouEvents){
  const old=eventIndex.get(event.id);
  eventIndex.set(event.id,old?{
    ...old,...event,marker:old.marker,
    personIds:[...new Set([...old.personIds,...event.personIds])],
    chapterIds:[...new Set([...old.chapterIds,...event.chapterIds])],
    sourceIds:[...new Set([...(old.sourceIds??[]),...(event.sourceIds??[])])],
  }:event);
}
const events=[...eventIndex.values()];
const unique = (ids: string[]) => [...new Set(ids)];
export const TIMELINE_IDS = unique([
  ...ERAS_WITH_STORIES.flatMap((era) => era.milestones.map((m) => m.eventId ?? 'event-' + m.id)),
  ...laterEvents.map((event) => event.id),
  ...supplementalEvents.map((event) => event.id),
  ...westernZhouEvents.map(event=>event.id),
  ...warringStatesEntries.map(entry=>'event-'+entry.id),
  ...allEraEvents.map(event=>event.id),
]);
const byDate = (a: string, b: string) => TIMELINE_IDS.indexOf(a) - TIMELINE_IDS.indexOf(b);

// Merge all declarations once. A passage is linked only to its explicit subjects.
const citedBy = (volume: Chapter, id: string) => volume.passages.some((p) => p.itemIds.includes(id));
export const EVENTS: Event[] = chronologicalEvents(events
  .map((event) => ({
    ...event,
    sourceIds: unique([
      ...(event.sourceIds ?? []), ...(studySources[event.id.slice(6)] ?? []),
      ...(event.id === 'event-anshi-rebellion' ? ['st-t190下'] : []),
    ]),
    personIds: unique([
      ...event.personIds,
      ...(extraPeople[event.id] ?? []),
      ...people.filter((p) => p.eventIds.includes(event.id)).map((p) => p.id),
    ]),
    chapterIds: unique([
      ...event.chapterIds,
      ...(event.id === 'event-shang-end' ? ['shiji-003'] : []),
      ...(event.id === 'event-ae-han-taixue' ? ['shiji-121'] : []),
      ...timelineReadings.flatMap(reading => reading.eventId === event.id && reading.source
        ? [reading.source[0] === 7 ? 'chapter-xiangyu' : 'shiji-' + String(reading.source[0]).padStart(3, '0')] : []),
      ...volumes.filter((v) => v.eventIds.includes(event.id) || citedBy(v, event.id)).map((v) => v.id),
    ]),
  }))
  .sort((a, b) => byDate(a.id, b.id)));
const eventOrder = new Map(EVENTS.map((e, index) => [e.id, index]));
export const PEOPLE: Person[] = people.map((p) => {
  const code = p.id.slice(7);
  return {
    ...p,
    biography: topicProfiles[code] ?? BIOS[p.id] ?? p.biography,
    sourceIds: unique([...(p.sourceIds ?? []), ...(profileSources[code] ?? [])]),
    aliases: unique([...(p.aliases ?? []), ...(aliases[code] ?? [])]),
    era: p.era ?? periods.find(([, members]) => members.split(' ').includes(code))?.[0],
    eventIds: unique([
      ...p.eventIds,
      ...EVENTS.filter((e) => e.personIds.includes(p.id)).map((e) => e.id),
    ]).sort((a,b) => (eventOrder.get(a) ?? Infinity) - (eventOrder.get(b) ?? Infinity)),
    chapterIds: unique([
      ...p.chapterIds,
      ...volumes.filter((v) => v.peopleIds.includes(p.id) || citedBy(v, p.id)).map((v) => v.id),
    ]),
  };
});
export const CHAPTERS: Chapter[] = volumes.map((v) => ({
  ...v,
  peopleIds: PEOPLE.filter((person) => person.chapterIds.includes(v.id)).map((p) => p.id),
  eventIds: EVENTS.filter((event) => event.chapterIds.includes(v.id)).map((e) => e.id),
}));
export const CATEGORIES = ['全部', ...new Set(PEOPLE.map((p) => p.role))];
export const CHAPTER_CATEGORIES = ['全部', '本纪', '表', '书', '世家', '列传'] as const;
export const LIBRARY: LibraryItem[] = [...EVENTS, ...PEOPLE, ...CHAPTERS];
const library = new Map(LIBRARY.map((entry) => [entry.id, entry]));
export function findLibraryItem(id: string | undefined) {
  return id ? library.get(canonicalPersonId(id)) : undefined;
}
export const nameOf = (item: LibraryItem) => (item.type === 'person' ? item.name : item.title);
export function relatedPassages(id: string) {
  return CHAPTERS.flatMap((chapter) =>
    chapter.passages.flatMap((p, index) => (p.itemIds.includes(canonicalPersonId(id)) ? [{ chapter, passage: p, index }] : [])),
  );
}
