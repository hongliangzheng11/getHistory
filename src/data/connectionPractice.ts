import { eventContracts, eventContractById } from './eventContract';
import { yearLabel } from './historyAxis';
import { periods } from './timelinePeriods';
import type { QuizQuestion } from './quiz';
import { articleAuditFor } from './contentAudit';
import { authoredPaths, type ClaimReference } from './knowledgePathIndex';

export type ConnectionQuestion = QuizQuestion & { claimRefs?: ClaimReference[]; skill: '时间定位' | '时间排序' | '同期判断' | '因果分析' | '地图定位' };
const questions: ConnectionQuestion[] = [];

function add(slug: string, skill: ConnectionQuestion['skill'], question: string, options: QuizQuestion['options'],
  explanation: string, related: string[] = []) {
  const relatedId = 'event-' + slug;
  const row = eventContractById.get(relatedId)!;
  const sourceEventIds = [relatedId, ...related.map(id => 'event-' + id)];
  questions.push({
    id: 'connections-' + slug + '-' + skill, skill, relatedId, sourceEventIds, topics: sourceEventIds,
    unit: row.topicStages[0]?.topicId, anchor: '', question, options, answer: 0, explanation,
    kind: skill === '时间排序' ? 'order' : skill === '因果分析' ? 'cause' : 'fact',
  });
}

function order(slugs: [string, string, string], focus: string) {
  const rows = slugs.map(id => eventContractById.get('event-' + id)!);
  const [a, b, c] = rows.map(r => r.event.title);
  add(focus, '时间排序', '按起始年份从早到晚，哪一组顺序正确？',
    [a + ' → ' + b + ' → ' + c, b + ' → ' + a + ' → ' + c, a + ' → ' + c + ' → ' + b],
    rows.map(r => r.event.title + '（' + r.event.date + '）').join(' → '), slugs.filter(id => id !== focus));
}
order(['guandu', 'red-cliffs', 'yiling'], 'red-cliffs');
order(['sp-jinyang', 'three-jins', 'sp-jinf'], 'three-jins');
order(['frontier', 'anshi-rebellion', 'two-tax'], 'anshi-rebellion');

add('red-cliffs', '同期判断', '赤壁之战发生时，哪一项符合当年的政局？',
  ['汉献帝仍在位，孙权与刘备联合抗曹', '曹丕已接受汉献帝禅位', '孙权已经称帝并迁都建业'],
  '208年仍是东汉建安十三年。曹丕于220年受禅，孙权于229年称帝。参见《三国志·周瑜传》《文帝纪》《吴主传》。',
  ['three-kingdoms-start', 'me-wu-capital']);
add('red-cliffs', '因果分析', '哪一项变化促使孙权重新考虑与刘备合作？',
  ['刘琮降曹，曹操南下威胁江东', '孙权与刘备已在湘水划分荆州', '曹丕代汉后向孙权授予吴王封号'],
  '刘表去世后，刘琮降曹。刘备在当阳遇到鲁肃，随后遣诸葛亮赴孙权处。孙权决定派周瑜、程普与刘备合作。参见《三国志·武帝纪》《周瑜传》。',
  ['jingzhou-succession']);
add('anshi-rebellion', '因果分析', '安禄山兼领三镇，怎样影响了他随后起兵的条件？',
  ['他能调动多个边镇的兵力', '他因此获得了皇帝的禅让', '唐朝因此取消了所有边镇的驻军'],
  '天宝十载安禄山获任河东节度使，兼领三镇。兵力集中为动员提供条件，起兵仍取决于将领的选择。参见《旧唐书·安禄山传》《玄宗本纪》。',
  ['frontier']);
add('anshi-rebellion', '同期判断', '安史之乱结束的同一年，长安发生了什么？',
  ['吐蕃军队进入长安', '杨炎推行两税法', '朱温代唐建梁'],
  '763年燕政权瓦解，同年吐蕃进入长安。两税法推行于780年，朱温代唐在907年。',
  ['tubo-capital', 'two-tax', 'tang-end']);
add('three-jins', '因果分析', '为什么三家灭智氏之后，还要单独讨论周王册命？',
  ['灭智氏改变了实际力量，册命改变了诸侯名分', '灭智氏时晋国已经灭亡，册命恢复了晋国', '册命发生在晋阳之围前，直接促成了三家结盟'],
  '三家灭智氏后势力扩大，前403年周威烈王册命韩赵魏为诸侯，前376年三家才瓜分晋国余地。参见《史记·晋世家》《韩世家》。',
  ['sp-jinyang', 'sp-jinf']);

// Use the item's own date label for spans. For undated stories, ask about
// the library's reading period, without turning editorial order into a date.
for (const row of eventContracts) {
  if (row.time.precision !== 'year' || !row.time.range) continue;
  const year = row.time.range[0];
  if (row.event.title.includes(String(Math.abs(year)))) continue;
  const candidates = eventContracts.filter(other => other.primaryPeriodId === row.primaryPeriodId && other.time.precision === 'year')
    .map(other => other.time.range![0]).filter(value => value !== year);
  const alternatives = [...new Set(candidates)].sort((a, b) => Math.abs(year - a) - Math.abs(year - b));
  if (alternatives.length < 2) continue;
  add(row.id.slice(6), '时间定位', '按本篇纪年，“' + row.event.title + '”从哪一年开始？',
    [yearLabel(year), yearLabel(alternatives[0]), yearLabel(alternatives[1])],
    row.event.title + ' · ' + row.event.date + '。' + row.event.summary);
}

for (const row of eventContracts) {
  if (questions.some(q => q.relatedId === row.id)) continue;
  const slug = row.id.slice(6);
  const title = '“' + row.event.title + '”';
  const { range, precision } = row.time;
  if (range && precision === 'range' && !row.event.title.includes(String(Math.abs(range[0])))) {
    const label = (a: number, b: number) => yearLabel(a) + '至' + yearLabel(b);
    const options = eventContracts.filter(other => other.time.precision === 'range' && other.time.range &&
      (other.time.range[1] < range[0] || other.time.range[0] > range[1]))
      .sort((a, b) => Math.abs(a.time.range![0] - range[0]) - Math.abs(b.time.range![0] - range[0]));
    const alternatives = [...new Set(options.map(other => label(...other.time.range!)))];
    if (alternatives.length >= 2) {
      add(slug, '时间定位', '按本篇纪年，' + title + '对应哪个时间区间？',
        [label(...range), alternatives[0], alternatives[1]], row.event.date + ' · ' + row.event.summary);
      continue;
    }
  }
  const period = periods.find(p => p.id === row.primaryPeriodId)!;
  const others = periods.filter(p => !row.periodIds.includes(p.id))
    .sort((a, b) => Math.abs(periods.indexOf(a) - periods.indexOf(period)) - Math.abs(periods.indexOf(b) - periods.indexOf(period)));
  add(slug, '时间定位', '按观史的分期，' + title + '主要在哪个时期研读？',
    [period.name, others[0].name, others[1].name], period.name + ' · ' + row.event.date + '。' + row.event.summary);
}

function mapQuestion(slug: string, topic: string, date: string, places: [string,string,string], prompt: string, explanation: string) {
  add(slug, '地图定位', prompt, ['甲', '乙', '丙'], explanation);
  questions.at(-1)!.map = { topic, date, places };
}
mapQuestion('red-cliffs', 'three', '208—209年', ['赤壁','襄阳','江陵'],
  '请选择赤壁之战的传统地望。', '赤壁按今湖北赤壁一带示意，古战场的精确位置仍有争议。另两处为襄阳和江陵。');
mapQuestion('guandu', 'three', '200—207年', ['官渡','邺城','许县'],
  '从许县向北，哪里是官渡之战的前线？', '官渡在许县以北、邺城以南，邺城在黄河北岸。');
mapQuestion('anshi-rebellion', 'tang', '755年', ['范阳','洛阳','长安'],
  '安禄山从哪里起兵？', '安禄山从范阳起兵，随后南下洛阳。长安在次年失守。');
mapQuestion('jingkang', 'song', '1125—1127年', ['东京','太原','燕京'],
  '靖康之变中的北宋东京位于哪里？', '东京在今河南开封一带。另两处是太原与燕京。');
mapQuestion('shu-fall', 'three', '263年', ['成都','绵竹','剑门关'],
  '蜀汉灭亡时，刘禅在何处请降？', '刘禅在成都请降，绵竹与剑门关是此前的战事地点。');

// Extended exercises use the reviewed event catalogue. Never create historical
// year answers from editorial order, fuzzy dates, or unsupported claims.

const verifiedRefs = (eventId: string): ClaimReference[] =>
  (articleAuditFor(eventId)?.claims ?? [])
    .filter(claim => claim.disposition === 'verified' && claim.sources.length > 0)
    .map(claim => ({ eventId, claimId: claim.id }));
function refsFor(ids: readonly string[]) {
  return ids.flatMap(id => verifiedRefs(id).slice(0, 1));
}
function covered(id: string, skill: ConnectionQuestion['skill']) {
  return questions.some(q => q.relatedId === id && q.skill === skill);
}
function attachEvidence(refs: ClaimReference[]) {
  const q = questions.at(-1)!;
  if (!refs.length || refs.some(ref => !verifiedRefs(ref.eventId).some(r => r.claimId === ref.claimId)))
    throw new Error('Unverified connection exercise: ' + q.id);
  q.claimRefs = [...new Map(refs.map(ref => [ref.eventId + '/' + ref.claimId, ref])).values()];
  const own = q.claimRefs.find(ref => ref.eventId === q.relatedId);
  const claim = articleAuditFor(q.relatedId)?.claims.find(c => c.id === own?.claimId);
  if (claim && eventContractById.get(q.relatedId)?.sectionRefs.some(s => s.title === claim.sectionTitle))
    q.anchor = claim.sectionTitle;
}

// The current model distinguishes actual ranges from editorial sort keys.
// Check also the audit's date dimension for expressly uncertain conversions.
const auditedDated = eventContracts.filter(row => {
  const audit = articleAuditFor(row.id);
  const auditedTime = audit?.dimensions.time ?? '';
  const mentions = (year: number) => new RegExp('(?:^|[^0-9])' + Math.abs(year) + '(?![0-9])').test(auditedTime);
  return row.time.range && row.time.confidence === 'stated' && verifiedRefs(row.id).length > 0 &&
    row.time.range.every(mentions) && !/争议|异说|不详|未核|有别|无法|两说|大致|不强定|未确定|待核|不确|约|前后|换算/.test(auditedTime);
});
const byPeriod = new Map<string, typeof auditedDated>();
for (const row of auditedDated) {
  const group = byPeriod.get(row.primaryPeriodId) ?? [];
  group.push(row);
  byPeriod.set(row.primaryPeriodId, group);
}
for (const group of byPeriod.values()) group.sort((a,b) => a.time.range![0] - b.time.range![0] || a.id.localeCompare(b.id));

// A sequence requires three disjoint real ranges. Prefer the closest dated
// neighbours within the same period, not arbitrary historical causality.
for (const focus of auditedDated.filter(row => row.level === 'major' || !byPeriod.get(row.primaryPeriodId)!.some(r => r.level === 'major'))) {
  if (covered(focus.id, '时间排序')) continue;
  function chooseSequence(group: typeof auditedDated) {
    const before = group.filter(r => r.time.range![1] < focus.time.range![0]).reverse();
    const after = group.filter(r => r.time.range![0] > focus.time.range![1]);
    const early = before[0], late = after[0];
    return early && late ? [early, focus, late] :
      early ? [before.find(r => r.time.range![1] < early.time.range![0]), early, focus] :
      late ? [focus, late, after.find(r => r.time.range![0] > late.time.range![1])] : [];
  }
  const local = chooseSequence(byPeriod.get(focus.primaryPeriodId)!);
  const selected = local.length === 3 && local.every(Boolean) ? local :
    chooseSequence([...auditedDated].sort((a,b)=>a.time.range![0]-b.time.range![0] || a.id.localeCompare(b.id)));
  if (selected.length !== 3 || selected.some(r => !r)) continue;
  const rows = selected.map(r => r!);
  if (new Set(rows.map(r => r.event.title)).size !== 3) continue;
  const [a,b,c] = rows.map(r => r.event.title);
  add(focus.id.slice(6), '时间排序', '按现有纪年，从早到晚排列这三件史事。', [
    a + ' → ' + b + ' → ' + c, b + ' → ' + a + ' → ' + c, a + ' → ' + c + ' → ' + b,
  ], rows.map(r => r.event.date + ' · ' + r.event.title).join('；') + '。这里只比较时间范围，不据此推断直接因果。', rows.filter(r => r.id !== focus.id).map(r => r.id.slice(6)));
  attachEvidence(refsFor(rows.map(r => r.id)));
}

// A contemporaneity question is a comparison of actual identical years,
// not merely a snapshot that overlaps a broad event interval.
for (const focus of auditedDated.filter(row => row.time.precision === 'year')) {
  if (covered(focus.id, '同期判断')) continue;
  const group = byPeriod.get(focus.primaryPeriodId)!;
  const year = focus.time.range![0];
  const other = group.find(r => r.id !== focus.id && r.time.precision === 'year' && r.time.range![0] === year);
  if (!other) continue;
  const wrong = group.filter(r => r.id !== focus.id && r.time.precision === 'year' && r.time.range![0] !== year)
    .sort((a,b) => Math.abs(a.time.range![0] - year) - Math.abs(b.time.range![0] - year) || a.id.localeCompare(b.id));
  const wrongTwo = wrong.find(r => r.time.range![0] !== wrong[0]?.time.range![0]);
  if (!wrong[0] || !wrongTwo) continue;
  const options = [other,wrong[0],wrongTwo];
  if (new Set(options.map(r => r.event.title)).size !== 3) continue;
  add(focus.id.slice(6), '同期判断',
    '按观史采用的纪年，哪件史事与“' + focus.event.title + '”发生于同一年？',
    options.map(r => r.event.title) as QuizQuestion['options'],
    '本篇纪年为' + focus.event.date + '；' + options.map(r => r.event.title + '（' + r.event.date + '）').join('；') + '。共时不表示人物相识、参与同一事件或必然有因果。',
    options.map(r => r.id.slice(6)));
  attachEvidence(refsFor([focus.id,...options.map(r => r.id)]));
}

// Explicit causes and outcomes from reviewed pathways. The choices are
// editorially written, while each correct explanation is tied to the
// same verified refs as that specific pathway.
type CauseDraft = [focus:string, target:string, prompt:string, options:QuizQuestion['options']];
const causeDrafts: CauseDraft[] = [
  ['sp-fengqin','eastward-move','秦襄公由西陲大夫受封诸侯，与哪项行动直接有关？',['出兵护送平王东迁','继承秦文公后续东进汧渭的经营成果','先实际控制全部受封区域，再获得诸侯名分']],
  ['western-end','zz-you-succession','关于西周末年申侯等攻幽王，哪条解释与已核史料相符？',['幽王废立太子后引起反抗','周王主动禅让太子，诸侯并未参与','将后世烽火故事视为唯一已经证实的原因']],
  ['eastward-move','sp-fengqin','据相关史料，秦襄公护送平王后的直接政治变化是什么？',['获封诸侯，封授不等于立即控制全部土地','获授周王之位，并由秦迁都洛邑','封授土地立即全部变为秦国实际控制地区']],
  ['zhou-start','zz-fengjian','周武王克商以后，周王室采取了什么建立秩序的措施？',['封授宗亲、功臣和原商王之子等','撤销宗亲功臣的地方政治安排','只沿用原商贵族统治，不进行新的封授']],
  ['entry','hongmen','刘邦先入关后，什么政治约定成为项刘冲突的焦点？',['先入定关中者王之','双方约好永不进入关中','先入关者只负责迎接诸侯，不能受封为王']],
  ['end-rebellion','hebei','安史之乱结束之际，唐廷对河北原燕军将领作了什么安排？',['任命有关将领为地方军政长官','全部调回中央，取消其地方兵权','由朝廷立即撤销河北的军镇长官安排']],
  ['qing-enters-beijing','southern-ming','北京失陷后，南京明朝官员和军事力量怎样应对北方中枢崩溃？',['议推福王，后来在南京建立新政权','停止建政活动，等待旧北京朝廷恢复','没有推举新君，直接按北方清廷命令改制']],
  ['shimonoseki','jiawu','甲午战争陆海战场失利后，马关议和直接带来哪种安排？',['割地、赔款与通商权等条约条款','维持此前领土和贸易安排，仅讨论朝鲜问题','只签停战撤兵约定，未涉及通商权利']],
  ['railway-protection','wuchang-xinhai','四川保路运动如何成为武昌起义的一个条件？',['清廷调兵入川，湖北军政形势变化','清军因此全部留在湖北，湖北形势没有变化','将四川保路组织与湖北起义组织视为同一行动']],
  ['wuchang-xinhai','republic-start','武昌起义、各省响应以后，如何推进到共和制度安排？',['战争与议和并行，经建政及政体谈判推进','武昌起义当日清廷即正式退位，无需后续谈判','只依靠清廷改革旧制度，不经过各省响应和建政安排']],
  ['republic-start','wuchang-xinhai','南京临时政府建立前，与各省政治力量形成密切相关的事件是什么？',['武昌起义及各省响应','清廷按原立宪计划正式建立完整国会','各省仅开展地方财政改革，未响应起义']],
  ['may-fourth','ccp-founded','五四运动后，哪项变化成为中国共产党早期组织发展的背景之一？',['马克思主义传播、研究团体及人员组织继续发展','思想传播只局限在北京，未形成研究组织','五四运动本身直接完成共产党组织建立']],
  ['ccp-founded','first-cooperation','中国共产党第三次全国代表大会的相关决定与第一次国共合作怎样相接？',['决定党员以个人身份加入国民党并保持组织独立','中共组织整体并入国民党，取消原有组织独立性','所有党员都不得加入国民党，只能以团体名义接触']],
  ['first-cooperation','northern-campaign','第一次国共合作与广东革命力量对北伐提供了什么？',['政党、军队等组织条件，但合作并未一直稳定','取得初步组织条件意味着两党分歧从此消失','北伐完全独立于广东军政整合和国共合作']],
  ['audit-nanchang-august','northern-campaign','1927年国共合作破裂后，中共八七会议确立的方针是什么？',['土地革命和武装起义方针','继续维持已破裂的原合作关系，不改变方针','只进行议会活动，不提出土地革命方针']],
  ['audit-long-march','audit-jinggangshan','中央红军主力1934年战略转移的直接历史背景是什么？',['第五次反围剿失利','根据地已无外部军事压力，主力主动撤离','遵义会议首先决定长征，中央红军随后才出发']],
  ['audit-jinggangshan','audit-long-march','根据地发展后，哪项变化导致1934年中央红军主力开始战略转移？',['反围剿压力和第五次反围剿失利','根据地政权成立后立即整体撤离，并无军事压力','根据地一建立就完成了后来各支红军的会师']],
];
for (const [focus,target,prompt,options] of causeDrafts) {
  if (covered('event-' + focus,'因果分析')) continue;
  const link = authoredPaths.find(path => path.eventId === 'event-' + focus)?.links.find(l => l.eventId === 'event-' + target && ['cause','consequence'].includes(l.relation));
  if (!link?.claimRefs.length) throw new Error('Missing reviewed causal link: ' + focus);
  add(focus,'因果分析',prompt,options,link.note,[target]);
  attachEvidence(link.claimRefs);
}

// Additional map questions ask only for an established historical place
// or named city, not an unconfirmed precise route/boundary/ancient battle spot.
type MapDraft = [slug:string,topic:string,date:string,places:[string,string,string],prompt:string,explanation:string,claimId:string];
const mapDrafts: MapDraft[] = [
  ['eastward-move','spring','前8世纪',['洛邑','秦西部据点','新郑一带'],'平王东迁的王廷迁入地是哪里？','据《史记·周本纪》等，平王东迁洛邑。此图用今地参照，不复原迁徙路线。','claim-1'],
  ['chen-she','chu','前209年',['陈','大泽乡','戏'],'陈胜率军到了哪里后建立张楚政权？','陈胜攻入陈县后称王，建号张楚；大泽乡是起事地点，不能混作称王地点。','qh-3'],
  ['eastern-han','han','25—36年',['成都','鄗','洛阳'],'东汉重归统一前，公孙述所在政权的最后争夺地点在哪里？','建武十二年成都战事后公孙述败亡，东汉统一进程的重要节点发生于成都。','qh-2'],
  ['eastern-jin','division','311—318年',['建康','洛阳','长安'],'司马睿在哪里重建晋廷、设立宗庙？','据《晋书》记载，司马睿在建康建政。此图以传统古地名的近似现代位置示意。','qh-1'],
  ['luoyang-move','division','479—502年',['洛阳','平城','建康'],'北魏孝文帝定下迁都之计，新都选在哪里？','太和年间孝文帝决定迁都洛阳，命有关官员经营洛京；平城是原都城。','qh-3'],
  ['sui-unification','tang','589年',['建康','广陵','江陵'],'隋朝灭陈过程中，哪座陈朝都城被攻克？','隋开皇九年攻克建康，陈朝灭亡。地点仅作现今地理参照。','ts-2'],
  ['song-founding','song','954—960年',['陈桥','开封','金陵'],'赵匡胤被军士拥立，最初地点在地图上的哪里？','史料记军至陈桥驿，军士拥立赵匡胤，随后回到京城。','ts-1'],
  ['ming-capital','empire','1411—1421年',['北京','南京','淮安'],'永乐初北平改名为何处，后来成为新都？','永乐元年北平改北京，陆续设置留守等机构；后续都城变化不是同一天。','ts-1'],
  ['opium-war','qing','1839年',['虎门','广州','香港岛'],'林则徐1839年主持销烟的地点在哪里？','林则徐1839年到广州，6月在虎门主持销烟。广州是其赴粤查办的活动区域，不等同于实际销烟地点。','root-2'],
  ['republic-start','modern','1912年',['南京','上海','北京'],'1912年1月1日孙中山就任临时大总统的地点是哪里？','孙中山在南京就职，并发布施政宣言；此时清廷仍在北京。','root-1'],
];
for (const [slug,topic,date,places,prompt,explanation,claimId] of mapDrafts) {
  mapQuestion(slug,topic,date,places,prompt,explanation);
  attachEvidence([{ eventId:'event-' + slug, claimId }]);
}

export const connectionQuestions = questions;
const byEvent = new Map<string, ConnectionQuestion[]>();
for (const question of questions) {
  const group = byEvent.get(question.relatedId) ?? [];
  group.push(question);
  byEvent.set(question.relatedId, group);
}
export function practiceFor(id: string) {
  return byEvent.get(id) ?? [];
}
