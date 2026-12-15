import { essays } from './depth';
import { lives } from './lives';
import type { Event, Person } from '../shiji';
import { stories1 } from './events1';
import { stories2 } from './events2';
import { stories3 } from './events3';
import { portraits, reigns } from './cast';
import { sections } from './stages';
const stories = [...stories1, ...stories2, ...stories3];
const remap: Record<string, string> = { h0: 't184', r18: 'x11' };
const sourceKey = (k: string) => (k.startsWith('unit-') ? k : 'st-' + (remap[k] ?? k));
const entries: Event[] = stories.map(
  ([key, date, title, cast, refs, summary, background, a, b, outcome], i) => {
    const deep = essays[key];
    const stage = sections.find((s) => s.keys.includes(key))!;
    const era =
      stage === sections[0] || stage === sections[1]
        ? '隋'
        : key === 'wu-zhou' || key === 'beiting'
          ? '武周'
          : key === 'tang-end'
            ? '唐末五代'
            : '唐';
    return {
      id: 'event-' + key,
      type: 'event',
      date,
      title,
      era,
      summary,
      background: deep?.background ?? background,
      course: deep?.course ?? [a, b],
      outcome: deep?.outcome ?? outcome,
      laterEraId: 'sui-tang',
      personIds: cast.split(' ').map((p) => 'person-' + p),
      sourceIds: [...new Set([...refs.split(' '), ...(deep?.refs ?? [])].map(sourceKey))],
      chapterIds: [],
      marker: String(i + 1).padStart(2, '0'),
      readingNote: deep?.question ?? stage.title + ' · ' + stage.note,
    };
  },
);

// Replace earlier outlines in place. Existing bookmarks, quiz keys and references remain valid.
export function withSuiTang(base: Event[]) {
  const start = base.findIndex((e) => e.laterEraId === 'sui-tang');
  if (start < 0) throw new Error('缺少隋唐时间线');
  const keys = new Set(entries.map((e) => e.id));
  return [...base.slice(0, start), ...entries, ...base.slice(start).filter((e) => !keys.has(e.id))];
}
const otherNames: Record<string, string[]> = {
  'tang-zhong': ['李哲', '庐陵王'],
  'li-chongmao': ['唐殇帝', '殇帝'],
  'li-yu': ['李俶', '广平王'],
  'li-yan': ['李瀍'],
  'li-ang': ['李涵'],
  'li-chen': ['光王'],
  'yang-you': ['代王'],
  'yang-tong': ['越王'],
  'li-zhu': ['李祚'],
  'li-shimin': ['秦王'],
  'li-longji': ['唐明皇'],
};
export function withSuiTangPeople(base: Person[]) {
  const people = new Map(base.map((p) => [p.id, p]));
  const cast = new Set(entries.flatMap((e) => e.personIds));
  for (const id of cast) {
    const code = id.slice(7),
      prev = people.get(id),
      portrait = portraits.find((p) => p.id === code);
    const turns = reigns.filter((r) => r.id === code),
      emperor = turns[0];
    const related = entries.filter((e) => e.personIds.includes(id)),
      first = related[0];
    const name = prev?.name ?? portrait?.name ?? emperor?.title;
    if (!name) throw new Error('人物资料缺失 ' + code);
    const life = turns.length ? turns.map((r) => r.range + '年 · ' + r.entry + r.legacy) : portrait?.lines;
    const biography = life ?? prev!.biography;
    const aliases = [
      ...new Set([
        ...(prev?.aliases ?? []),
        ...(portrait?.aliases ?? []),
        ...(emperor ? [emperor.name, emperor.title] : []),
        ...(otherNames[code] ?? []),
      ]),
    ].filter((n) => n !== name);
    const study = lives[code];
    people.set(id, {
      id,
      type: 'person',
      name,
      aliases,
      role: prev?.role ?? portrait?.role ?? '君主',
      era:
        prev?.era ??
        (
          {
            'yuwen-chan': '北周',
            'wang-shichong': '隋末唐初',
            'dou-jiande': '隋末唐初',
            'li-mi': '隋末唐初',
            'zhai-rang': '隋末',
            jieli: '东突厥',
            'qu-wentai': '高昌',
            songtsen: '吐蕃',
            ralpacan: '吐蕃',
            yimouxun: '南诏',
            rongrui: '日本',
            puzhao: '日本',
            'di-renjie': '唐与武周',
          } as Record<string, string>
        )[code] ??
        first.era,
      initial: prev?.initial ?? name.slice(-1),
      color: prev?.color ?? '#6A5040',
      summary: study
        ? study.span + '年 · ' + study.summary
        : emperor
          ? (emperor.title.includes(emperor.name) ? emperor.title : emperor.title + ' ' + emperor.name) +
            '，' +
            emperor.family +
            '。' +
            turns.map((r) => r.range + '年').join('、') +
            '在位。'
          : (prev?.summary ?? biography[0]),
      biography: study
        ? study.chapters
        : portrait
          ? [biography.slice(1).join(''), ...related.slice(0, 2).map((e) => e.date + ' · ' + e.summary)]
          : biography,
      readingNote: study
        ? study.lens
        : emperor
          ? '常见年号有' +
            turns.map((r) => r.years).join('、') +
            '。在位年份沿用传统纪年，年号和即位年份不一定同步。'
          : (prev?.readingNote ??
            '结合下方事件辨认' + name + '的身份和处境，人物经历与同一时期的事件背景需分开理解。'),
      chapterIds: prev?.chapterIds ?? [],
      eventIds: prev?.eventIds ?? [],
      sourceIds: [
        ...new Set([
          ...(study?.refs.map(sourceKey) ?? []),
          ...(prev?.sourceIds ?? []),
          ...related.flatMap((e) => e.sourceIds ?? []),
        ]),
      ].slice(0, 5),
    });
  }
  return Array.from(people.values());
}
