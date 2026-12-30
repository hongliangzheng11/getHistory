import { relationAuditFor, auditEvidenceStatus } from './contentAudit';
import { canonicalPersonId } from './personIdentity';
import { allTies, type Tie } from "./units";
import { EVENTS, PEOPLE } from "./shiji";
import { reviewedRelationEvidence, reviewedTies } from "./reviewedRelations";
import { rootRelationEvidence } from "./reviewedRelationsAuditRoot";
import { type EvidenceRecord } from "./evidence";

// Explicit relationships are separate from participation in a shared event.
export type VerifiedRelation = [...Tie, string, string];
const legacyVerifiedRelations: VerifiedRelation[] = [
  [
    "guanyu",
    "zhang-fei",
    "同随刘备；张飞敬事关羽如兄",
    "同随刘备；关羽年长",
    "同僚",
    "《三国志》卷36《张飞传》"
  ],
  [
    "guanyu",
    "caocao",
    "一度归曹，受拜偏将军，后归刘备",
    "礼遇关羽，后任其离去",
    "君臣·上下级",
    "《三国志》卷36《关羽传》"
  ],
  [
    "guanyu",
    "sunquan",
    "荆州归属争执；拒绝求婚使者",
    "与关羽争荆州并遣使求婚",
    "敌对·竞争",
    "《三国志》卷36《关羽传》"
  ],
  [
    "guanyu",
    "lvmeng",
    "荆州守将，后与吴争荆州",
    "奉孙权之命取荆州",
    "敌对·竞争",
    "《三国志》卷54《吕蒙传》"
  ],
  [
    "guanyu",
    "luxun",
    "镇荆州时受陆逊致书",
    "任陆口守将时致书关羽",
    "敌对·竞争",
    "《三国志》卷58《陆逊传》"
  ],
  [
    "guanyu",
    "xu-huang",
    "樊城交战；史载二人素相亲爱",
    "奉曹操之命救樊城，与关羽交战",
    "敌对·竞争",
    "《三国志》卷36《关羽传》裴注引《蜀记》"
  ],
  [
    "guanyu",
    "zhugeliang",
    "诸葛亮答复其询问马超才干",
    "复书说明马超才干并慰勉关羽",
    "同僚",
    "《三国志》卷36《关羽传》"
  ],
  [
    "qinshihuang",
    "fu-su",
    "长子",
    "父亲",
    "血缘",
    "《史记》卷87《李斯列传》"
  ],
  [
    "qinshihuang",
    "hu-hai",
    "儿子，后继位",
    "父亲",
    "血缘",
    "《史记》卷87《李斯列传》"
  ],
  [
    "qinshihuang",
    "zhao-gao",
    "任其为中车府令",
    "受任中车府令",
    "君臣·上下级",
    "《史记》卷88《蒙恬列传》"
  ],
  [
    "qinshihuang",
    "meng-tian",
    "任其为将，经营北方",
    "奉始皇之命经营北方",
    "君臣·上下级",
    "《史记》卷88《蒙恬列传》"
  ],
  [
    "qinshihuang",
    "wang-jian",
    "任将参与统一战争",
    "受秦王政任用",
    "君臣·上下级",
    "《史记》卷73《白起王翦列传》"
  ],
  [
    "qinshihuang",
    "wang-ben",
    "任将参与兼并",
    "奉秦王政之命参与兼并",
    "君臣·上下级",
    "《史记》卷73《白起王翦列传》"
  ],
  [
    "caocao",
    "cao-zhi",
    "儿子",
    "父亲",
    "血缘",
    "《三国志》卷19《陈思王植传》"
  ],
  [
    "caocao",
    "xu-huang",
    "受降后任用其为将",
    "归附曹操并历任将职",
    "君臣·上下级",
    "《三国志》卷17《徐晃传》"
  ],
  [
    "li-shimin",
    "wu-zetian",
    "任武氏为才人",
    "曾为太宗才人",
    "婚姻·宫廷",
    "《旧唐书》卷6《则天皇后本纪》"
  ],
  [
    "liubei",
    "luxun",
    "夷陵交战",
    "夷陵抵御刘备",
    "敌对·竞争",
    "《三国志》卷58《陆逊传》"
  ],
  [
    "liubei",
    "lvmeng",
    "双方因荆州归属引发争端",
    "奉孙权命争夺荆州",
    "敌对·竞争",
    "《三国志》卷54《吕蒙传》"
  ],
  [
    "meng-tian",
    "fu-su",
    "同在北方军中",
    "奉命监蒙恬军",
    "君臣·上下级",
    "《史记》卷88《蒙恬列传》"
  ],
  [
    "wang-jian",
    "wang-ben",
    "儿子",
    "父亲",
    "血缘",
    "《史记》卷73《白起王翦列传》"
  ],
  [
    "cao-zhi",
    "caopi",
    "兄长、储位竞争",
    "弟弟、储位竞争",
    "血缘",
    "《三国志》卷19《陈思王植传》"
  ],
[
    "suqin",
    "yan-zhaowang",
    "为燕昭王入齐活动；具体年代须比较出土帛书与传世记载",
    "遣苏秦参与外交活动；相关年代尚有争议",
    "政治联盟",
    "《战国纵横家书》苏秦书信、参《史记》卷69《苏秦列传》（年代存疑）"
  ],
  [
    "mengchang",
    "qi-minwang",
    "曾任齐相，后失齐王信任",
    "曾任用孟尝君，后有冲突",
    "君臣·上下级",
    "《史记》卷75《孟尝君列传》"
  ],
  [
    "zhu-fu-yan",
    "wudi",
    "向汉武帝上书献策",
    "召见并任用主父偃",
    "君臣·上下级",
    "《史记》卷112《平津侯主父列传》"
  ]
];

export const relationPair = (a: string, b: string) => [a, b].sort().join('/');
// New claim-specific audit replaces only the duplicate legacy source label; no existing relation is removed.
export const verifiedRelations: VerifiedRelation[] = [...reviewedTies,...legacyVerifiedRelations.filter(([a,b])=>!rootRelationEvidence[relationPair(a,b)])];
const verifiedByPair = new Map(verifiedRelations.map(row => [relationPair(row[0], row[1]), row]));
const known = new Set(PEOPLE.map(p => p.id));
const legendary = new Set(PEOPLE.filter(p=>/上古传说|^夏$/.test(p.era ?? '')).map(p=>p.id.slice(7)));
export const directRelations: Tie[] = Array.from(new Map([...allTies, ...verifiedRelations.map(row => row.slice(0,4) as Tie)].filter(([a,b]) => a !== b && known.has('person-'+a) && known.has('person-'+b)).map(row=>[relationPair(row[0],row[1]),row])).values());
export function relationCategory(label: string) {
  if (/父|母|儿子|女儿|兄长|弟弟|姐妹|姊妹|祖父|孙子|父亲|子嗣|长子|次子|兄弟/.test(label)) return '血缘';
  if (/皇后|夫君|丈夫|妻|嫁|娶|婚|夫人|妹夫|和亲|配偶/.test(label)) return '婚姻·宫廷';
  if (/师从|弟子|学生|师徒|老师/.test(label)) return '师徒';
  if (/交战|败于|攻破|争夺|争位|为敌|敌|围攻|行刺|刺杀|讨伐/.test(label)) return '敌对·竞争';
  if (/结盟|联盟|联合|合作/.test(label)) return '政治联盟';
  if (/任命|辅佐|委守|奉命|进谏|受命|宰相|受任|君|臣|归附|归降|采纳|任将|主持政务/.test(label)) return '君臣·上下级';
  if (/同僚|同随|共事|同事|同征/.test(label)) return '同僚';
  return '其他史事关联';
}
// Audited legacy labels describe the current subject rather than the displayed target.
const targetRelativeReversedPairs = new Set([["sp-90d1-5e84-516c","sp-5171-53d4-6bb5"],["sp-90d1-5e84-516c","sp-6b66-59dc"],["sp-90d1-5e84-516c","sp-90d1-6b66-516c"],["sp-5b8b-8944-516c","sp-76ee-5937"],["confucius","sp-5b50-8def"],["confucius","sp-5b50-8d21"],["confucius","sp-5189-6c42"],["confucius","sp-989c-56de"],["wuzixu","sp-4f0d-5962"],["wuzixu","sp-4f0d-5c1a"],["sp-9616-95fe","sp-592b-5dee"],["sp-7530-4e5e","sp-7530-5e38"],["tian-rong","tian-heng"],["jingdi","wendi"],["jingdi","wudi"],["caocao","caopi"]].map(([a,b])=>relationPair(a,b)));
export function personRelationRows(subject: string, ties?: Tie[]) {
  const key = canonicalPersonId(subject).replace(/^person-/, '');
  const primary = ties ? Array.from(new Map(ties.map(t=>[relationPair(t[0],t[1]),t])).values()) : directRelations;
  const rows = primary.flatMap(([a,b,fwd,rev]) => {
    const related = a===key ? b : b===key ? a : undefined;
    if(!related || related===key || !known.has('person-'+related)) return [];
    const reversed = targetRelativeReversedPairs.has(relationPair(a,b));
    const label = reversed ? (a===key ? rev : fwd) : (a===key ? fwd : rev);
    const evidence = verifiedByPair.get(relationPair(a,b));
    const verified = evidence && ((evidence[0]===a && evidence[2]===fwd && evidence[3]===rev) || (evidence[0]===b && evidence[3]===fwd && evidence[2]===rev));
    const caveat = /传说|演义|相传|争议|推测|存疑|未详/.test(label);
    const ancientTradition = legendary.has(a) || legendary.has(b);
    const checked = verified ? reviewedRelationEvidence[relationPair(a,b)] : undefined;
    const status: EvidenceRecord['status'] = ancientTradition || /传说|相传/.test(label) ? '传说' : /演义/.test(label) ? '演义' : caveat ? '存疑' : '尚未逐条复核';
    const detail: EvidenceRecord = checked ?? {
      title: verified ? evidence[5] : '观史原有导读',
      edition: '原资料记载；版本待核',
      locator: '具体段落待核',
      claim: label,
      evidenceType: '编者导读',
      status,
    };
    return [{ id: 'person-'+related, label, evidence: detail, category: verified ? evidence[4] : relationCategory(label), source: verified ? evidence[5] : ancientTradition ? '上古传统叙事 · 不等同同时代史实' : caveat ? '原有导读 · 传说或存疑记载' : '原有导读 · 尚未逐条复核出处' }];
  });
  return rows;
}
// Show the explicit existing event cast, never infer personal ties from attendance.
export function sharedEvents(subject: string) {
  subject = canonicalPersonId(subject);
  return EVENTS.flatMap(event => {
    if (!event.personIds.includes(subject)) return [];
    const people = Array.from(new Set(event.personIds)).filter(id => id !== subject && known.has(id));
    return people.length ? [{ eventId:event.id, title:event.title, people }] : [];
  });
}

// Preserve raw and previously reviewed tuples for migration and legacy tests.
// Apply separately recorded audit facts at the display / export boundary.
export function auditedPersonRelationRows(subject:string,ties?:Tie[]) {
  const current=canonicalPersonId(subject).replace(/^person-/,'');
  return personRelationRows(subject,ties).map(row=>{
    const other=row.id.replace(/^person-/,'');
    const audit=relationAuditFor(current,other);
    if(!audit)return {...row,audit:undefined};
    if(audit.retainPriorEvidence)return {...row,audit};
    const status=auditEvidenceStatus(audit.disposition);
    const primary=audit.sources[0];
    const checked=status.startsWith('本轮核对');
    const evidence:EvidenceRecord={
      ...row.evidence,
      title:primary?.title??row.evidence.title,
      locator:primary?.locator??row.evidence.locator,
      claim:audit.claim,
      status,
      reviewedAt:checked?(audit.priorEvidenceOnly?row.evidence.reviewedAt:audit.reviewedAt):undefined,
      chapterId:primary?.chapterId,
      anchor:primary?.anchor,
    };
    return {...row,label:(audit.a===current?audit.forwardLabel:audit.reverseLabel)??row.label,category:audit.category??row.category,evidence,source:primary?.title??row.source,audit};
  });
}
