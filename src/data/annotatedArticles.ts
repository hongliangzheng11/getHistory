import { springOutlines } from './springOutlines';
import { tangOutlines } from './tangOutlines';
import { historyOutlines } from './historyOutlines';
import { anshiChronology, anshiMilestones, readingPaths } from './tangReading';
import { UNITS } from './units';
import { HISTORY_SOURCES } from './history';
import { CHAPTERS, EVENTS, PEOPLE } from './shiji';
import { springById } from './spring';
import type { EventArticle } from './lateHanArticles';
import { springExpansionNotes } from './springExpansionNotes';
import { warringExpansionNotes } from './warringExpansionNotes';
import { qinHanExpansionNotes } from './qinHanExpansionNotes';
import { postTangExpansionNotes } from './postTangExpansionNotes';
import { suiTangExpansionNotes } from './suiTangExpansionNotes';
import { lateTangDeepening } from './lateTangDeepening';

export type ExpansionNote = {
  cause: string;
  turn: string;
  consequence: string;
  nuance: string;
};

const sourceUrls = new Map(HISTORY_SOURCES.map((source) => [source.id, source.url]));
const chapterUrls = new Map(CHAPTERS.map((chapter) => [chapter.id, chapter.classicalSourceUrl]));
const peopleById = new Map(PEOPLE.map((person) => [person.id, person]));
const notes: Record<string, ExpansionNote> = {
  ...springExpansionNotes,
  ...warringExpansionNotes,
  ...qinHanExpansionNotes,
  ...postTangExpansionNotes,
  ...suiTangExpansionNotes,
};

const outlines = { ...historyOutlines, ...springOutlines, ...tangOutlines };
const eventBySlug = new Map(EVENTS.map(e => [e.id.slice(6), e]));
const stages = UNITS.flatMap(unit => unit.stages);

function furtherReading(key: string): EventArticle['next'] {
  if (readingPaths[key]) return readingPaths[key];
  const stage = stages.find(s => s.keys.includes(key));
  if (!stage) return [];
  const sibling = stage.keys[stage.keys.indexOf(key) + 1];
  const target = eventBySlug.get(sibling);
  return target ? [['同节选读 · ' + target.title, target.id]] : [];
}

const readingNotes: Record<string, string> = {
  'hanxin-appointed': '萧何向刘邦举荐韩信时，先问他想留在汉中，还是要争夺天下。留意刘邦的目标如何影响他愿意交出多少兵权。',
  'song-founding': '陈桥拥立改变了皇位归属。要看赵匡胤如何稳住朝廷，还得追问谁留守京城、后周旧臣如何安置，以及禁军此后听谁调遣。',
  chanyuan: '把双方每年交付财物的约定与边境贸易放在一起看，朝廷的财政支出和边民在和平中获得的收益需要分别衡量。',
  jingkang: '理解这次危机，要同时追踪开封城内的皇室和在外活动的康王赵构。二帝被俘之后，后者成为重建朝廷的关键。',
  'yuan-founding': '忽必烈取得汗位、定国号和元军消灭南宋各有时间。看地图时，留意国号改换前后南方仍由谁治理。',
  yashan: '临安失守后，宋廷仍随船队转移。读到崖山时，可以想一想，为什么流动的朝廷还能继续发布命令，又为何如此依赖船只与补给。',
  'ming-founding': '从应天称帝、北伐到元廷北撤，几件事在同一年接连发生。各地官府和百姓感受到政权变化的时间却并不一致。',
  'qing-enters-beijing': '把北京、山海关和南京分开看。北京易主时，江南仍有拥立明朝宗室的力量，南方的局势还有很长的变化过程。',
  'shang-yang': '沿着秦国怎样登记人口、奖赏军功两条线读，看看一户人家与官府的关系发生了什么变化。',
  changping: '长平与邯郸要分开看。赵国在长平损失惨重，秦军随后进攻邯郸时却遇到魏、楚援赵。',
  jingke: '读太子丹、荆轲和樊於期各自的选择，三个人希望通过这次入秦解决的问题并不完全相同。',
  xiangliang: '同一位怀王，在项梁生前和死后能决定的事有何变化？看谁有权任命将领、调动各支楚军。',
  sanqin: '留意三秦既指三位秦降将统治的地区，也常被用作关中的地名。分封的界线很快又发生了变化。',
  pengcheng: '占领一座都城需要多长时间，守住它又有哪些条件？刘邦在彭城的短暂胜利恰好能说明两者的差别。',
  xingyang: '把正面相持与其他地区的战事放在一起，才看得出荥阳多次易手后汉军为何仍能重新集结。',
  jingxing: '韩信在战后请教被俘的李左车。留意问题怎样从打败赵军变成让其他诸侯接受汉军的优势。',
  honggou: '可以分开追踪两项约定，一项是楚汉如何划界，另一项是刘邦准备把哪些地方分给协助他的诸侯。',
  'lu-hou': '惠帝在位、太后临朝、迎立代王是三个阶段。注意每个阶段名义上的君主和实际决策者是谁。',
  'wen-jing': '从普通农户的田租和徭役看休养生息，再从削藩引发的战乱看这段时期内部的紧张关系。',
  wudi: '将张骞出使与改历放在一起，前者改变了朝廷认识西域的方式，后者影响了百姓每年使用的历日。',
  'taichu-calendar-event': '读秦汉之际的十月，先确认它在当时是否是一年的开头，再判断它与正月的先后顺序。',
};

export const annotatedArticles: Record<string, EventArticle> = {};
for (const event of EVENTS) {
  const key = event.id.slice(6);
  const note = notes[key];
  if (!note || (!outlines[key] && key !== 'anshi-rebellion')) continue;
  const deepening = lateTangDeepening[key];
  const outline = outlines[key];
  const artifact = key === 'diamond';
  const guide = readingNotes[key] ?? event.readingNote.replace(/^对读《.*?》。/, '');
  const labels = artifact ? ['实物', '题记', '意义'] : ['01', '02', '03'];
  const course = event.course ?? [];
  const actors = event.personIds.slice(0, 3).map((id) => peopleById.get(id)).filter((person) => !!person);
  const urls = [
    ...(event.sourceIds ?? []).map((id) => sourceUrls.get(id)),
    ...event.chapterIds.map((id) => chapterUrls.get(id)),
    springById.get(event.id)?.zuo,
  ].filter((url): url is string => !!url?.startsWith('https://'));
  annotatedArticles[key] = {
    outlineOnly: key !== 'anshi-rebellion',
    ...(key === 'anshi-rebellion' ? { milestones: anshiMilestones, timelineNote: '755—763 年 · 逐年读' } : {}),
    overview: key === 'anshi-rebellion'
      ? '为什么唐军在757年已经收复长安和洛阳，战争却又持续了五年多？沿着两京的得失和燕政权的几次内变，可以看出收复都城后双方还掌握哪些力量。'
      : event.title + '（' + event.date + '）' + outline.join('。') + '。',
    sections: [
      { title: artifact ? '为什么要刻印经卷' : '背景与缘由', paragraphs: [event.background ?? event.summary, deepening?.cause ?? note.cause] },
      { title: artifact ? '从卷首图读到卷末题记' : '过程与关键选择', paragraphs: [...course, deepening?.process ?? note.turn] },
      { title: artifact ? '实物能证明什么' : '结果与后续影响', paragraphs: [event.outcome ?? event.summary, deepening?.consequence ?? note.consequence] },
      { title: '怎样读这段史事', paragraphs: deepening ? [note.nuance, deepening.context] : [note.nuance, guide] },
      { title: artifact ? '施印者' : '人物线索', paragraphs: actors.map((person) => `${person.name}：${person.summary}`) },
    ],
    chronology: key === 'anshi-rebellion'
      ? anshiChronology
      : outline.map((text, i) => [labels[i], text]),
    next: furtherReading(key),
    sources: [...new Set(urls)],
  };
}
