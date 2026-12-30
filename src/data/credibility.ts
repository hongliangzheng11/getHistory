import { articleAuditFor, contentReviews, type AuditSource, type AuditedClaim } from './contentAudit';
import { eventContractById } from './eventContract';
import { CHAPTERS } from './shiji';

// Two independent questions: what is the nature of the material, and how far
// can a particular conclusion be supported? A museum or university URL alone
// is not enough to infer archaeological evidence or an academic view.
export type SupportLabel = '史料记载' | '考古证据' | '学界观点' | '其他资料';
export type CautionLabel = '存在争议' | '依据不足' | '传说故事' | '文学演绎';
export type CredibilityLabel = SupportLabel | CautionLabel;
export const cautionLabels: Record<Exclude<AuditedClaim['disposition'],'verified'>,CautionLabel> = {
 disputed:'存在争议', insufficient:'依据不足', tradition:'传说故事', literary:'文学演绎',
};
export const labelMeaning: Record<CredibilityLabel,string> = {
 '史料记载':'有可定位的文献依据，但史书的叙述本身并不等于事情的同期实录。',
 '考古证据':'具体的出土遗存、器物或铭文能为这一结论提供物证；不能据此推断其他细节。',
 '学界观点':'研究者对已有材料的解释或考订，不一定代表唯一结论。',
 '其他资料':'有可定位的馆藏介绍、机构资料或其他参考材料。',
 '存在争议':'不同史料或研究存在分歧，不强作唯一结论。',
 '依据不足':'目前资料尚不能充分支持这一条，不宜据此作确定结论。',
 '传说故事':'古籍或传统叙事可供理解历史记忆，具体情节未必能独立证实。',
 '文学演绎':'后世文艺作品中的情节，不可据此认作当时发生的事实。',
};
const key = (id:string,claimId:string) => id+'/'+claimId;
const physical = new Set([
 'event-ae-qin-law/qh-1','event-ae-qin-law/qh-2','event-ae-qin-standards/qh-1',
 'event-ae-shang-fuhao/objects',
 'event-ae-shang-oracle/ancestor','event-ae-shang-oracle/type','event-ae-shang-wuding/oracle-culture',
 'event-audit-erlitou/grid','event-audit-sanxingdui/objects',
 'event-audit-taosi-shimao/district','event-audit-taosi-shimao/walls',
 'event-era-ws-gold-pass/claim-1','event-era-ws-zeng-bells/claim-1',
 'event-shang-end/battle','event-zhou-start/tribute','event-zz-land/transfer',
 'event-zz-yu-ding/regnal','event-zz-yu-ding/resources',
]);
const scholarly = new Set([
 'event-ae-qin-law/qh-3','event-ae-study-us/root-1',
 'event-poets/ts-1','event-poets/ts-3','event-chen-she/qh-1',
]);
// Recognise only named historical texts and documents, not all book titles or
// all hosted pages. Literary titles have their own disposition, not this label.
const historicalTitle = /^(?:《)?(?:史记|史記|尚书|尚書|春秋左氏[传傳]|左[传傳]|[国國]语|[战戰][国國]策|[汉漢][书書]|后[汉漢][书書]|後[汉漢][书書]|三[国國]志|晋[书書]|晉[書书]|魏[书書]|宋[书書]|南[齐齊][书書]|梁[书書]|陈[书書]|陳[書书]|周[书書]|隋[书書]|北[齐齊][书書]|南史|北史|[旧舊]唐[书書]|新唐[书書]|[资資]治通[鉴鑑]|[旧舊]五代史|新五代史|宋史|[辽遼]史|金史|元史|明史|清史稿)(?:[》左、·卷：\s]|$)/u;
const historicalDocument = /^(?:《)?(?:南京[条條][约約]|虎[门門][条條][约約]|[马馬][关關][条條][约約]|尼布楚[条條][约約]|清帝退位[诏詔][书書]|[临臨]时[约約]法|中[华華]民[国國][临臨]时[约約]法|[联聯]合[国國][宪憲]章)(?:[》·：\s]|$)/u;
export function claimLabels(eventId:string, claim:AuditedClaim): CredibilityLabel[] {
 const id=key(eventId,claim.id);
 if(claim.disposition!=='verified'){
  return [cautionLabels[claim.disposition],...(claim.disposition==='disputed'&&scholarly.has(id)?['学界观点' as const]:[])];
 }
 if(!claim.sources.length)return ['依据不足'];
 if(physical.has(id))return ['考古证据'];
 if(scholarly.has(id))return ['学界观点'];
 if(claim.sources.some(s=>!!s.chapterId||historicalTitle.test(s.title)||historicalDocument.test(s.title)))return ['史料记载'];
 return ['其他资料'];
}
export function sectionCredibility(eventId:string,heading:string):CredibilityLabel[] {
 const claims=articleAuditFor(eventId)?.claims.filter(c=>c.sectionTitle===heading)??[];
 const labels=[...new Set(claims.flatMap(claim=>claimLabels(eventId,claim)))];
 // Do not display vague generic materials as a badge in ordinary reading.
 return labels.filter(label=>label!=='其他资料');
}

// The old notes remain stored in the audit ledger. Present the historical
// boundary, rather than when or how the editor fetched a web page.
const internalOnly = /本轮|本次核查|此次核查|本次|此次|原链接|此链接|该链接|链接.*(?:失败|打开|返回|访问)|网页.*(?:定位|未取得|未读)|PDF.*(?:抽出|提取|打开)|未(?:逐条|完整)复核|尚未(?:逐条|完整)核|审查记录|审核记录|旧核证|待补核|未能补核|待核|数据台账|数据库|URL|返回导航/u;
const processOnly = /定位|检索|补(?:核|足|查|具体|原文)|逐(?:条|项|行|篇|一)|尚未核|未核|待核|已核|暂保留待查|尚未查|未查|未取得|未检得|未获得|未见|需(?:核|查|对照|进一步查)|须(?:核|补|查|继续|另查|进一步)|读到|只核|仅核|重新获取/u;
export function readerEvidenceNote(value:string,fallback='现有资料尚不能充分支持这一结论。'):string {
  const original=value.trim();
  if (!internalOnly.test(original) && !processOnly.test(original)) return original || fallback;
  // Internal acquisition/review notes are not meaningful evidence. Keep only
  // clauses that describe a readable limitation or a genuine comparison;
  // if a note is entirely procedural, retain the claim and its caution label.
  const parts=original.split(/[。；！？，]/u).map(part=>part.trim()).filter(Boolean);
  const nuance=parts.filter(part=>!internalOnly.test(part)&&!processOnly.test(part)
    && /不能|不足|不可|不宜|不应|不得|不把|尚需|尚难|分歧|争议|异文|不同|不等于|非同|仅凭|只能|只证明|只说明|可证|并非|区别|尚无|不是|实为|不属/u.test(part));
  const cleaned=nuance.map(part=>/^(不能|不足|不可|不宜|不应|不得|不把|尚需|尚难)/u.test(part)?'现有材料'+part:part).join('；');
  return cleaned ? cleaned.replace(/；现有材料/gu,'；')+'。' : fallback;
}

const featuredKeys=[
 'event-red-cliffs/grass-boat',
 'event-zz-you-succession/beacon',
 'event-sp-changdan/claim-1',
 'event-sp-zhaoGu/claim-2',
 'event-xiangshui/qh-3',
 'event-story-mengchang/claim-2',
 'event-xuzhou/qh-4',
 'event-northern-expeditions/qh-3',
];
type ReadingTarget={id:string;section?:string;paragraph?:string};
type Feature={title:string;note:string;heading?:string;extraSources?:AuditSource[];paragraphNeedle?:string;comparison?:string[]};
const features: Record<string,Feature>={
 'event-zz-you-succession/beacon':{
  title:'烽火戏诸侯：传说与西周覆亡',note:'《史记·周本纪》有烽火叙事，但它不是西周当时的军政记录。不能把国家危机归咎于一人的喜怒，也不能把废立、王室与诸侯矛盾简化成烽火故事。',heading:'历史辨析',comparison:['succession','coalition'],
 },
 'event-sp-changdan/claim-1':{
  title:'卧薪尝胆：成语与原文',note:'《史记·越王句践世家》明确叙述尝胆，这一段没有卧薪情节。越国恢复还涉及长期经营与政治选择，不是成语故事所能概括。',heading:'世家为什么写尝胆',
 },
 'event-sp-zhaoGu/claim-2':{
  title:'赵氏孤儿：两种历史叙述',note:'《史记·赵世家》写程婴与公孙杵臼救孤；《左传》对赵庄姬、遇难与复立的叙述不同。两书对人物与事件顺序有分歧，不可拼合为确定实录。',heading:'《赵世家》的另一个版本',comparison:['claim-1'],
 },
 'event-xiangshui/qh-3':{
  title:'单刀赴会：谁邀请、谁带刀？',note:'小说第六十六回将关羽塑造成单刀赴会的主角；《三国志·鲁肃传》写鲁肃邀请关羽相见，双方将领带刀赴会。小说塑造的人物形象不能替代史书记载。',heading:'益阳相见，谁在单刀赴会',
  extraSources:[{url:'https://zh.wikisource.org/wiki/三國演義/第066回',title:'《三国演义》',locator:'第六十六回 · 关云长单刀赴会'},{url:'https://zh.wikisource.org/wiki/三國志/卷54',title:'《三国志·鲁肃传》',locator:'刘备入蜀后争夺荆州三郡、鲁肃邀关羽相见段'}],
 },
 'event-story-mengchang/claim-2':{
  title:'鸡鸣狗盗：传记故事的边界',note:'《史记·孟尝君列传》叙述门客模仿鸡鸣让函谷关提早开门。成语反映一种流传下来的历史记忆，不能因此认定每个动作都得到独立证实。',heading:'鸡鸣狗盗故事为何流传',
 },
 'event-xuzhou/qh-4':{
  title:'三让徐州：小说与《先主传》',note:'小说以反复推让刻画刘备；《三国志·先主传》记陶谦临终举荐、麋竺等迎立，刘备起初不敢接受，并非小说的三次完整仪式。',heading:'替徐州打仗的客军，怎么接下了全州',comparison:['qh-1'],
 },
 'event-northern-expeditions/qh-3':{
  title:'木像退敌：小说与史书的区别',note:'《三国演义》第百零四回有木像情节。《三国志·诸葛亮传》记诸葛亮病逝五丈原，裴注引《汉晋春秋》另叙撤军时反旗鸣鼓；小说木像不能据此当作确定史实。',heading:'五丈原能不能长久留下来',
  extraSources:[{url:'https://zh.wikisource.org/wiki/三國演義/第104回',title:'《三国演义》',locator:'第百零四回 · 见木像魏都督丧胆'},{url:'https://zh.wikisource.org/wiki/三國志/卷35',title:'《三国志·诸葛亮传》',locator:'建兴十二年五丈原及裴注《汉晋春秋》撤军段'}],
 },
};
export function readerClaimNote(eventId:string,claim:AuditedClaim):string {
 const feature=features[key(eventId,claim.id)];
 const fallback=claim.disposition==='verified'?'':' '+labelMeaning[cautionLabels[claim.disposition]];
 return feature?.note||readerEvidenceNote(claim.readerNote?.trim()||claim.reason,fallback.trim());
}
function readingTarget(eventId:string,heading:string,paragraphNeedle?:string):ReadingTarget {
 const row=eventContractById.get(eventId);
 const section=row?.sectionRefs.find(s=>s.title===heading);
 if(!section)return {id:eventId};
 const paragraph=paragraphNeedle?row?.article.sections[section.index].paragraphs.findIndex(p=>p.includes(paragraphNeedle)):-1;
 return {id:eventId,section:String(section.index),...(paragraph!==undefined&&paragraph>=0?{paragraph:String(paragraph)}:{})};
}
export function sourceReadingTarget(source:Pick<AuditSource,'chapterId'|'anchor'>) {
 if(!source.chapterId||!source.anchor)return undefined;
 const chapter=CHAPTERS.find(ch=>ch.id===source.chapterId);
 const blocks=chapter?.classicalBlocks.flatMap((block,i)=>block.text.includes(source.anchor!)?[i]:[])??[];
 // No confident exact position when an anchor is missing or ambiguous.
 return blocks.length===1?{id:source.chapterId,original:'1',block:String(blocks[0])}:undefined;
}

export type StoryCase={
 key:string;eventId:string;eventTitle:string;date:string;label:CautionLabel;
 title:string;claim:string;note:string;sources:AuditSource[];comparison:AuditedClaim[];
 target:ReadingTarget;featured:boolean;order:number;
};
const rawCases:StoryCase[]=contentReviews.articles.flatMap(article=>{
 const row=eventContractById.get(article.eventId);
 if(!row)return [];
 return article.claims.flatMap(claim=>{
  if(claim.disposition==='verified')return [];
  const caseKey=key(article.eventId,claim.id),feature=features[caseKey];
  const verified=article.claims.filter(c=>c.disposition==='verified');
  // A same-page fact is context, not automatically independent proof of the
  // disputed claim. Prefer the referenced comparison, then this section.
  const comparison=feature?.comparison?verified.filter(c=>feature.comparison!.includes(c.id)):
   verified.filter(c=>c.sectionTitle===claim.sectionTitle);
  const sources=[...claim.sources,...(feature?.extraSources??[])];
  return [{
   key:caseKey,eventId:article.eventId,eventTitle:row.event.title,date:row.event.date,
   label:cautionLabels[claim.disposition],title:feature?.title??row.event.title,
   claim:claim.claim,note:readerClaimNote(article.eventId,claim),sources,comparison,
   target:readingTarget(article.eventId,feature?.heading??claim.sectionTitle,feature?.paragraphNeedle),
   featured:featuredKeys.includes(caseKey),order:row.time.sortKey ?? Infinity,
  }];
 });
});
// The article already compares this novel episode and the competing notes to
// the Wu ruler's biography. This reader example uses those specific passages;
// it does not change the underlying 1,468-claim review ledger or promote the
// prior insufficient article citation to verified status.
const red=eventContractById.get('event-red-cliffs');
if(red&&articleAuditFor(red.id)){
 rawCases.push({
  key:'event-red-cliffs/grass-boat',eventId:red.id,eventTitle:red.event.title,date:red.event.date,
  label:'文学演绎',title:'草船借箭：发生在谁的船上？',
  claim:'诸葛亮在赤壁借箭是《三国演义》的故事。',
  note:'《三国演义》第四十六回以孔明借箭为情节。《三国志·吴主传》建安十八年（213年）裴注引《魏略》，叙孙权船身受箭后调转船身；同一注文《吴历》却说曹操禁止弓弩妄发。这两种叙述都不能证明诸葛亮在208年赤壁筹借箭矢。',
  sources:[
   {url:'https://zh.wikisource.org/wiki/三國演義/第046回',title:'《三国演义》',locator:'第四十六回 · 用奇谋孔明借箭'},
   {url:'https://zh.wikisource.org/wiki/三國志/卷47',title:'《三国志·吴主传》',locator:'建安十八年濡须相持段，裴注引《吴历》《魏略》'},
  ],
  comparison:articleAuditFor(red.id)!.claims.filter(c=>c.id==='qh-2'&&c.disposition==='verified'),
  target:readingTarget(red.id,'曹军的船，究竟是谁烧的','草船借箭'),
  featured:true,order:red.time.sortKey ?? Infinity,
 });
}
export const storyCases=rawCases.sort((a,b)=>{
 const ai=featuredKeys.indexOf(a.key),bi=featuredKeys.indexOf(b.key);
 return (ai<0?Infinity:ai)-(bi<0?Infinity:bi)||a.order-b.order;
});
export type StoryFilter='全部'|CautionLabel;
export const storyFilters:StoryFilter[]=['全部','文学演绎','传说故事','存在争议','依据不足'];
export function filterStoryCases(filter:StoryFilter,query=''){
 const q=query.trim().toLowerCase();
 return storyCases.filter(row=>(filter==='全部'?row.label!=='依据不足':row.label===filter)&&
  (!q||[row.title,row.eventTitle,row.claim,row.note,...row.sources.map(s=>s.title)].some(value=>value.toLowerCase().includes(q))));
}
