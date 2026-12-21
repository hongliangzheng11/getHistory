import { ancientEntries } from './ancientEntries';
import { addSpringTimeline } from './spring';
import { INSERTIONS } from './expansion';
import { TIMELINE_ERAS, type TimelineEra } from './timeline';
import type { Event } from './shiji';

// These episodes follow the source's narrative. Broad dates stay broad.
type Episode = [
  after: string,
  person: string,
  volume: string,
  date: string,
  title: string,
  background: string,
  course: string[],
  outcome: string,
  caveat?: string,
];
const episodes: Episode[] = [
  [
    'jinwen',
    'sunwu',
    '065',
    '春秋晚期',
    '孙武以兵法见吴王',
    '吴、楚相争之际，吴王阖庐希望延揽人才。《史记》将孙武写作一位从齐国来到吴国的人。',
    [
      '孙武带着谈论兵法的著作拜见吴王。吴王说已经读过十三篇，想知道这些主张能否付诸实践。',
      '司马迁接着用吴王考察孙武的故事，表现君主授权与将领职责之间的关系。',
    ],
    '按列传的叙述，吴王任用孙武为将。司马迁也把吴国的强盛部分归功于他。',
    '这是《史记》的传记叙事。孙武生平和《孙子》成书过程仍有争议。',
  ],
  [
    'jinwen',
    'confucius',
    '047',
    '春秋晚期',
    '孔子周游列国',
    '孔子在鲁国参与政事，希望自己的政治主张能得到采纳。鲁国政局变化后，他离开故国。',
    [
      '孔子和弟子往来于卫、陈等国。各国君主有的接见他，有的问政，却很少真正采用他的主张。',
      '《孔子世家》写到一行人困于陈、蔡之间，粮食断绝。孔子与弟子讨论了道义与现实的冲突。',
    ],
    '孔子后来回到鲁国，继续讲学。周游期间的问答也成为理解他和弟子关系的重要材料。',
  ],
  [
    'shang-yang',
    'suqin',
    '069',
    '战国时期',
    '苏秦游说合纵',
    '秦国势力增长，各国既担心单独面对秦国，也提防相邻的诸侯。',
    [
      '《苏秦列传》写苏秦向燕国分析地理与邻国形势，主张通过联合争取安全。',
      '到了赵国，他又从各国力量和共同利益出发，劝说诸侯彼此支援。',
    ],
    '列传以苏秦促成联合来表现游说者的影响，也写出联盟因各国利益不同而动摇。',
    '苏秦活动的年代和合纵经过有不同考证，本条按列传叙事介绍，不据此排出确切年份。',
  ],
  [
    'shang-yang',
    'zhangyi',
    '070',
    '战国中期',
    '张仪入楚，齐楚疏离',
    '秦国希望削弱齐、楚两国的合作。张仪到楚国游说楚怀王。',
    [
      '张仪以秦国愿割让大片土地为条件，劝楚王先与齐国断交。楚王没有采纳陈轸的警告。',
      '等楚国派人索地，张仪所说的土地却只剩很小一块。楚王大怒，转而与秦交战。',
    ],
    '楚国与齐国关系破裂，又在对秦的战争中失利。这段叙事揭示了外交承诺与实际利益的冲突。',
  ],
  [
    'shang-yang',
    'mengchang',
    '075',
    '战国中后期',
    '孟尝君脱身函谷关',
    '孟尝君田文从齐国入秦，起初受到重用，后来秦王怀疑他会优先维护齐国利益，限制他离开。',
    [
      '据列传，门客帮孟尝君取回一件狐白裘，借此得到秦王宠姬的帮助，获准出行。',
      '一行人赶到函谷关时天还没亮。另一名门客模仿鸡鸣，群鸡应声，关门提前开启。',
    ],
    '孟尝君得以离开秦国。司马迁借两位曾不被看重的门客写出广纳宾客的作用。',
    '故事细节见《孟尝君列传》，宜作为传记叙事阅读。',
  ],
  [
    'shang-yang',
    'quyuan',
    '084',
    '战国中后期',
    '屈原遭疏与放逐',
    '楚国朝廷围绕内政和对外关系存在分歧。《屈原贾生列传》记屈原曾受楚怀王信任，参与议政。',
    [
      '上官大夫在楚王面前诋毁屈原，楚王渐渐疏远他。屈原仍关心楚国的政治处境。',
      '楚怀王入秦后未能回国。顷襄王时期，屈原又遭排挤，被放逐到江南。',
    ],
    '列传以屈原投汨罗江结束其生平叙事，司马迁又把他的作品与遭遇联系起来评价。',
  ],
  [
    'shang-yang',
    'linxiangru',
    '081',
    '赵惠文王时期',
    '蔺相如完璧归赵',
    '秦王提出用十五座城交换赵国所得的和氏璧。赵王既担心交出宝璧却得不到城池，也担心拒绝会招致秦国施压。',
    [
      '蔺相如奉命出使秦国。他观察到秦王得到宝璧后只顾传给左右观看，看不出交付城池的诚意。',
      '蔺相如取回宝璧，要求秦王斋戒并举行正式仪式，期间派随从带璧回赵。随后他向秦王说明理由。',
    ],
    '秦国没有交城，赵国也保住了宝璧。蔺相如归国后获任上大夫。',
  ],
  [
    'changping',
    'pingyuan',
    '076',
    '邯郸被围期间',
    '平原君赴楚求援',
    '长平之战后，秦军围攻赵国都城邯郸。赵王派平原君赵胜前往楚国争取援助。',
    [
      '平原君挑选随行门客，毛遂自荐补足名额。到了楚国，双方谈了很久仍未达成协议。',
      '毛遂向楚王说明赵国处境和楚国利益之间的联系，促使楚王同意结盟。',
    ],
    '平原君带着盟约回到赵国，楚国后来出兵救赵。邯郸之围的解除还与魏国援助有关。',
  ],
  [
    'changping',
    'xinling',
    '077',
    '邯郸被围期间',
    '信陵君救赵',
    '赵国都城邯郸受围。魏王虽派晋鄙率军救援，却因秦国施压而让军队停下。平原君多次向魏公子无忌求助。',
    [
      '信陵君无忌认为赵国一旦覆亡，魏国也难独保。他听取侯嬴的建议，在如姬帮助下取得调兵凭证。',
      '信陵君接掌魏军，选派人马前往赵国，与其他援军一起解围。',
    ],
    '邯郸之围得解。信陵君因违抗魏王命令而留在赵国，日后才回魏。',
  ],
];

function makeEpisode([, person, volume, date, title, background, course, outcome, caveat]: Episode): Event {
  return {
    type: 'event',
    id: 'event-story-' + person,
    title,
    date,
    marker: volume,
    era: date.startsWith('春秋') ? '春秋' : '战国',
    summary: outcome,
    background,
    course,
    outcome,
    readingNote: '依《史记》卷' + Number(volume) + '整理。' + (caveat ?? '年代按事件所处阶段标示。'),
    chapterIds: ['shiji-' + volume],
    personIds: ['person-' + person],
  };
}
export const EPISODES = episodes.map(makeEpisode);
export const ERAS_WITH_STORIES: TimelineEra[] = TIMELINE_ERAS.map((era) => ({
  ...era,
  milestones: era.milestones.flatMap((m) => [
    m,
    ...INSERTIONS.filter((x) => !x.event.laterEraId && x.after === 'event-' + m.id).map(({ event }) => ({
      id: event.id.slice(6),
      eventId: event.id,
      date: event.date,
      title: event.title,
      summary: event.summary,
      basis: '纪传与地方志',
      chapterId: event.chapterIds[0],
      chapterTitle: event.chapterIds[0] === 'shiji-106' ? '吴王濞列传' : '大宛列传',
    })),
    ...episodes.flatMap(([after, person, volume], i) => {
      if (after !== m.id) return [];
      const event = EPISODES[i];
      return [
        {
          id: 'story-' + person,
          eventId: event.id,
          date: event.date,
          title: event.title,
          summary: event.summary,
          basis: '传记叙事',
          chapterId: 'shiji-' + volume,
          chapterTitle: '史记卷' + Number(volume),
        },
      ];
    }),
  ]),
 })).map(addSpringTimeline).map(era => {
  const entries = ancientEntries.filter(entry => entry.period === era.id);
  if (!entries.length) return era;
  const previous = new Map(era.milestones.map(item => [item.eventId ?? 'event-' + item.id, item]));
  const milestones = entries.map(entry => {
    const id = 'event-' + entry.id;
    const old = previous.get(id);
    previous.delete(id);
    return {
      ...old,
      id: entry.id,
      eventId: id,
      date: entry.date,
      title: entry.title,
      summary: entry.summary,
      basis: old?.basis ?? '史籍纪传与年表',
      chapterId: old?.chapterId ?? entry.chapterIds[0],
      chapterTitle: old?.chapterTitle ?? '相关史记篇目',
    };
  });
  return { ...era, milestones: [...milestones, ...previous.values()] };
});
