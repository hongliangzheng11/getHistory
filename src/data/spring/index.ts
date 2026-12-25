import { readings, zuoLink } from './zuo';
import passages from './passages.json';
import entries from './events.json';
import figures from './people.json';
import syllabus from './stages.json';
import type { Event, Person } from '../shiji';
import type { Tie } from '../units';
import type { TimelineEra } from '../timeline';
import { portraits } from './portraits';
import { personBiographyEvidence } from './biographyEvidence';

const existing: Record<string, string> = {
  周平王: 'zhouping',
  齐桓公: 'qihuan',
  管仲: 'guanzhong',
  晋文公: 'jinwen',
  孔子: 'confucius',
  孙武: 'sunwu',
  伍子胥: 'wuzixu',
  勾践: 'goujian',
  范蠡: 'fanli',
  周威烈王: 'zhouweiliewang',
};
const retained = new Set([
  'eastward-move',
  'qihuan',
  'jinwen',
  'story-confucius',
  'story-sunwu',
  'wu-yue',
  'three-jins',
]);
export const springSlug = (key: string) => (retained.has(key) ? key : 'sp-' + key);
export const springPerson = (name: string) =>
  existing[name] ?? 'sp-' + Array.from(name, (c) => c.charCodeAt(0).toString(16)).join('-');
export const volumeId = (n: number) => 'shiji-' + String(n).padStart(3, '0');
const citations: Record<string, { volume: number; phrase: string } | undefined> = passages;
export const springEntries = entries.map((e) => ({
  ...e,
  citation: citations[e.key],
  zuo: zuoLink(e.reference),
  excerpt: readings[e.key],
  id: 'event-' + springSlug(e.key),
}));
export const springById = new Map(springEntries.map((e) => [e.id, e]));
export const springStages = syllabus.map((stage) => ({ ...stage, keys: stage.keys.map(springSlug) }));
export const byYear = [...springEntries].sort((a, b) => b.year - a.year);
const uniq = (ids: string[]) => Array.from(new Set(ids));
export const springChapters = uniq([14, 15, ...entries.map((e) => e.volume), 67, 129].map(volumeId));
const transitions = byYear.filter((e) => e.year < 476);
export const transitionKeys = transitions.map((e) => springSlug(e.key));

export function addSpringTimeline(era: TimelineEra): TimelineEra {
  if (era.id !== 'spring-autumn' && era.id !== 'warring-states') return era;
  const sequence = era.id === 'spring-autumn' ? byYear.filter((e) => e.year >= 476) : transitions;
  const milestones = sequence.map((e) => ({
    id: springSlug(e.key),
    eventId: e.id,
    date: e.date,
    title: e.title,
    summary: e.background,
    basis: e.reference,
    chapterId: volumeId(e.volume),
    chapterTitle: '史记卷' + e.volume,
  }));
  return { ...era, milestones: [...milestones, ...era.milestones.filter((m) => !retained.has(m.id))] };
}
export function withSpringEvents(base: Event[]): Event[] {
  const previous = new Map(base.map((e) => [e.id, e]));
  const additions = springEntries.map((e, i): Event => {
    const old = previous.get(e.id);
    const stage = springStages.find((s) => s.keys.includes(springSlug(e.key)))!;
    return {
      id: e.id,
      type: 'event',
      title: e.title,
      date: e.date,
      era: e.year < 476 ? '战国初期' : '春秋',
      summary: e.background,
      background: e.background,
      course: e.steps,
      outcome: e.outcome,
      marker: String(i + 1).padStart(2, '0'),
      readingNote: '对读《' + e.reference + '》。' + stage.note,
      dateConfidence: e.date.match(/^前\d+年$/)
        ? '采用通行纪年，相关前因与后续可能跨年。'
        : '约年或时段，按大致先后排列。',
      sourceIds: old?.sourceIds,
      chapterIds: uniq([
        ...(e.citation ? [volumeId(e.citation.volume)] : []),
        volumeId(e.volume),
        ...(old?.chapterIds ?? []),
        ...(e.key === 'fanli' ? [volumeId(129)] : []),
      ]),
      personIds: uniq([...e.cast.map((n) => 'person-' + springPerson(n)), ...(old?.personIds ?? [])]),
    };
  });
  return [...base.filter((e) => !springById.has(e.id)), ...additions];
}

export function withSpringPeople(base: Person[]): Person[] {
  const previous = new Map(base.map((p) => [p.id, p]));
  const additions = figures.map((p): Person => {
    const id = 'person-' + springPerson(p.name),
      old = previous.get(id);
    const works = byYear.filter((e) => e.cast.includes(p.name));
    const first = works[0];
    const previousBiography = portraits[p.name] ?? old?.biography;
    const reviewedBiography = personBiographyEvidence(id);
    return {
      id,
      type: 'person',
      name: p.name,
      initial: p.name[0],
      color: '#42695e',
      era: first.year < 476 ? '战国' : '春秋',
      role: p.role as Person['role'],
      summary: p.brief,
      readingNote: '相关记载见《' + first.reference + '》。年次按事件标注。',
      ...old,
      biography: previousBiography?.length ? previousBiography : reviewedBiography ? [reviewedBiography.claim] : [],
      aliases: uniq([...p.aliases, ...(old?.aliases ?? [])]),
      eventIds: uniq([...works.map((e) => e.id), ...(old?.eventIds ?? [])]),
      chapterIds: uniq([...(old?.chapterIds ?? []), ...works.map((e) => volumeId(e.volume))]),
    };
  });
  const ids = new Set(additions.map((p) => p.id));
  return [...base.filter((p) => !ids.has(p.id)), ...additions];
}
export const springTies: Tie[] = [
  ['周平王', '晋文侯', '受其辅佐', '辅佐平王'],
  ['郑庄公', '共叔段', '兄长', '弟弟'],
  ['郑庄公', '武姜', '儿子', '母亲'],
  ['郑庄公', '郑武公', '儿子', '父亲'],
  ['郑庄公', '祭仲', '任用大夫', '辅佐庄公'],
  ['郑庄公', '周桓王', '繻葛抗王师', '领兵伐郑'],
  ['管仲', '鲍叔牙', '少时合伙，后受举荐', '举荐为相'],
  ['齐桓公', '公子纠', '兄弟争位', '兄弟争位'],
  ['齐桓公', '宋襄公', '托付太子', '扶立齐孝公'],
  ['宋襄公', '目夷', '弟弟', '兄长'],
  ['宋襄公', '楚成王', '争盟遇挫', '执宋公于盂'],
  ['晋文公', '晋献公', '儿子', '父亲'],
  ['晋文公', '晋惠公', '兄弟先后为君', '兄弟先后为君'],
  ['晋文公', '狐偃', '外甥', '舅父，辅佐归国'],
  ['晋文公', '赵衰', '任用旧臣', '追随流亡'],
  ['晋文公', '季隗', '丈夫', '妻子'],
  ['晋文公', '齐姜', '丈夫', '妻子'],
  ['晋文公', '怀嬴', '丈夫', '妻子'],
  ['晋文公', '秦穆公', '借秦力归国', '护送返国'],
  ['晋文公', '楚成王', '承诺退避', '礼遇重耳'],
  ['晋文公', '周襄王', '迎王复位', '册命侯伯'],
  ['秦穆公', '晋惠公', '俘于韩原', '借力入晋'],
  ['秦穆公', '穆姬', '丈夫', '妻子'],
  ['秦穆公', '孟明视', '败后仍任用', '奉命东行'],
  ['秦穆公', '蹇叔', '问计未纳', '劝阻袭郑'],
  ['楚庄王', '孙叔敖', '任用令尹', '辅政'],
  ['楚庄王', '王孙满', '问鼎', '奉命劳军'],
  ['华元', '子反', '夜访求和', '同意退师'],
  ['向戌', '赵武', '游说弭兵', '代表晋国与会'],
  ['向戌', '子木', '游说弭兵', '代表楚国与会'],
  ['子产', '叔向', '答复质疑', '致书论刑'],
  ['晏婴', '叔向', '谈齐政', '论晋政'],
  ['晏婴', '齐景公', '辅佐齐君', '任用晏婴'],
  ['孔子', '子路', '老师', '弟子'],
  ['孔子', '子贡', '老师', '弟子'],
  ['孔子', '冉求', '老师', '弟子'],
  ['孔子', '颜回', '老师', '弟子'],
  ['孔子', '鲁定公', '辅佐会盟', '任用孔子'],
  ['伍子胥', '伍奢', '儿子', '父亲'],
  ['伍子胥', '伍尚', '弟弟', '兄长'],
  ['伍子胥', '申包胥', '故交，入郢复仇', '故交，奔秦救楚'],
  ['伍子胥', '阖闾', '辅佐吴王', '任用伍员'],
  ['阖闾', '孙武', '据史记任为将', '据史记献兵书'],
  ['阖闾', '夫差', '父亲', '儿子'],
  ['伍子胥', '夫差', '劝防越国', '赐死伍员'],
  ['勾践', '夫差', '会稽请和，后来灭吴', '先胜后败'],
  ['勾践', '文种', '派往吴国请和', '辅佐恢复'],
  ['范蠡', '文种', '离越后劝其退隐', '同朝辅政'],
  ['赵武', '韩厥', '受其保护', '进言复立赵氏'],
  ['赵简子', '赵襄子', '父亲', '儿子'],
  ['赵襄子', '智伯', '联合韩魏反击', '围攻晋阳'],
  ['田乞', '田常', '父亲', '儿子'],
  ['田常', '齐简公', '弑君夺权', '遭田氏追杀'],
].map(([a, b, f, r]) => [springPerson(a), springPerson(b), f, r]);
