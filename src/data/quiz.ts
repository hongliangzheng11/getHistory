import { SUI_TANG_QUIZ } from './suitang/questions';
import { findLibraryItem } from './shiji';
import { canonicalPersonId } from './personIdentity';
import { UNIT_QUIZ } from './unitQuiz';
import { SPRING_PILOT_QUIZ } from './spring/pilotQuiz';
import { P1_QUESTIONS } from './p1Quiz';
import { P2_CORE_QUESTIONS } from './p2CoreQuiz';
import { AUDIT_QUESTIONS } from './auditQuiz';
import knowledgeQuiz from './knowledgeQuiz.json';
import { eventContractById } from './eventContract';

export type QuizKind = 'fact' | 'cause' | 'person' | 'evidence' | 'order';

export type StudyKind = 'chronology'|'cause'|'person'|'institution'|'evidence';
export type QuizQuestion = {
  map?: { topic: string; date: string; places: [string, string, string] };
  skill?: string;
  studyKind?: StudyKind;
  optionExplanations?: [string,string,string];
  claimRefs?: {eventId:string;claimId:string}[];
  kind?: QuizKind;
  sourceEventIds?: string[];
  unit?: string;
  id: string;
  question: string;
  options: [string, string, string];
  answer: 0 | 1 | 2;
  explanation: string;
  relatedId: string;
  anchor: string;
  // 对应的事件和人物也可触发推荐，答题后可回到原典或对应事件。
  topics: string[];
};

export const quizUnit = (question: QuizQuestion): string => question.unit ?? 'chu';
export const isRelatedQuestion = (question: QuizQuestion, id: string): boolean => canonicalPersonId(question.relatedId) === canonicalPersonId(id) || question.topics.some(topic => canonicalPersonId(topic) === canonicalPersonId(id));

// 题目按史记篇目核对，id 供本机回顾记录使用，调整题序时保持不变。
export const BASE_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'dazexiang',
    anchor: '九百人屯大澤鄉',
    relatedId: 'shiji-048',
    topics: ['event-chen-she', 'person-chensheng', 'person-wuguang'],
    question: '《陈涉世家》中，陈胜、吴广遇上大雨、估计不能按期到达时，队伍停在哪里？',
    options: ['大泽乡', '渔阳', '陈县'],
    answer: 0,
    explanation: '渔阳是戍守的目的地，大泽乡是队伍遇雨受阻、发动起事的地方。后来陈胜率军攻入陈县。',
  },
  {
    id: 'ziying',
    anchor: '秦王子嬰素車白馬',
    relatedId: 'chapter-gaozu',
    topics: ['event-entry', 'person-ziying', 'person-liubang'],
    question: '刘邦率军先到霸上，随后在轵道旁向他投降的是谁？',
    options: ['秦将章邯', '秦二世胡亥', '秦王子婴'],
    answer: 2,
    explanation: '《高祖本纪》把子婴出降记在汉元年十月。秦二世已经去世，当时秦的统治者是子婴。',
  },
  {
    id: 'hongmen-warning',
    anchor: '項伯乃夜馳入沛公軍',
    relatedId: 'chapter-liuhou',
    topics: ['event-hongmen', 'person-xiangbo', 'person-zhangliang'],
    question: '鸿门宴前，项伯为什么连夜去见张良？',
    options: ['代项羽邀请他赴宴', '提醒他有危险，想带他离开', '商议诸侯的封地'],
    answer: 1,
    explanation:
      '《留侯世家》写项伯私下找到张良，想和他一起离开。张良不愿在危急时刻独自脱身，转而把情况告诉刘邦。',
  },
  {
    id: 'zhangchu',
    anchor: '號為張楚',
    relatedId: 'shiji-048',
    topics: ['event-chen-she', 'person-chensheng'],
    question: '陈胜在陈县称王后，所建政权的名号是什么？',
    options: ['西楚', '张楚', '九江'],
    answer: 1,
    explanation:
      '《陈涉世家》写陈胜在陈县听取当地长者的建议后称王，号为张楚。西楚霸王是后来项羽自立时的称号。',
  },
  {
    id: 'xiaohe-archives',
    anchor: '何獨先入收秦丞相御史律令圖書',
    relatedId: 'shiji-053',
    topics: ['event-entry', 'person-xiaohe'],
    question: '《萧相国世家》写诸将争取财物时，萧何进入咸阳先收存了什么？',
    options: ['秦廷的法令和图籍', '各国使节的礼品', '宫中的金帛'],
    answer: 0,
    explanation:
      '萧何先收存秦丞相、御史掌管的法令和图籍。汉王后来能了解各地的地势、户口等信息，与这些档案有关。',
  },
  {
    id: 'hongmen-apology',
    anchor: '至鴻門，謝曰',
    relatedId: 'chapter-xiangyu',
    topics: ['event-hongmen', 'person-liubang', 'person-xiangyu'],
    question: '鸿门相见时，原文写沛公“至鸿门，谢曰”。这里的“谢”是什么意思？',
    options: ['辞别', '感谢', '谢罪、道歉'],
    answer: 2,
    explanation: '刘邦接着解释自己并没有料到能先入关，又说有人从中挑拨。他是在向项羽解释并道歉。',
  },
  {
    id: 'hongmen-jade',
    anchor: '舉所佩玉玦以示之者三',
    relatedId: 'chapter-xiangyu',
    topics: ['event-hongmen', 'person-fanzeng', 'person-xiangyu', 'person-xiangzhuang'],
    question: '《项羽本纪》写范增在鸿门宴上多次举起玉玦示意。项羽当时怎样回应？',
    options: ['立刻起身离席', '召张良进帐', '沉默，没有回应'],
    answer: 2,
    explanation:
      '范增三次举起玉玦，项羽一直沉默。接下来才写到范增离席去找项庄。按先后顺序读，能看出两人的态度有别。',
  },
  {
    id: 'guanzhong-pact',
    anchor: '與諸將約，先入定關中者王之',
    relatedId: 'chapter-gaozu',
    topics: ['event-entry', 'event-hongmen', 'person-liubang', 'person-fankuai'],
    question: '《高祖本纪》记“与诸将约，先入定关中者王之”。怀王和诸将约定了什么？',
    options: ['先到者要拥立秦王', '让先平定关中的人在当地称王', '先到者负责迎接诸侯'],
    answer: 1,
    explanation:
      '“王”在这里读 wàng，指让那个人称王。《项羽本纪》中，樊哙在鸿门宴上也提到这项约定，替先入关的刘邦辩解。',
  },
  {
    id: 'bashang',
    anchor: '乃封秦重寶財物府庫',
    relatedId: 'chapter-gaozu',
    topics: ['event-entry', 'person-liubang', 'person-zhangliang', 'person-fankuai'],
    question: '据《高祖本纪》，刘邦进入咸阳后，听从樊哙、张良的劝告，做了什么？',
    options: ['封存府库，回到霸上驻军', '留在秦宫等候项羽', '立即前往汉中就封'],
    answer: 0,
    explanation: '刘邦原想留在宫中，经劝谏才退回霸上。赴汉中是后来项羽分封诸侯之后的事。',
  },
  {
    id: 'han-fief',
    anchor: '王巴、蜀、漢中',
    relatedId: 'chapter-gaozu',
    topics: ['event-westward', 'person-liubang', 'person-xiangyu'],
    question: '项羽主持分封，刘邦受封为汉王。当时他的封地包括哪里？',
    options: ['巴、蜀和汉中', '梁地和楚地九郡', '整个关中和河东'],
    answer: 0,
    explanation: '《高祖本纪》写刘邦受封于巴、蜀、汉中，定都南郑。项羽把关中分给三名秦朝降将。',
  },
  {
    id: 'zhangliang-counsel',
    anchor: '示天下無還心',
    relatedId: 'chapter-liuhou',
    topics: ['event-westward', 'person-zhangliang', 'person-liubang'],
    question: '《留侯世家》写张良送刘邦前往汉中。他建议烧断经过的栈道，想让项羽相信什么？',
    options: ['刘邦准备立即东进', '刘邦要返回沛县', '刘邦没有返回关中的打算'],
    answer: 2,
    explanation: '张良希望用这一举动消除项羽的疑虑。读完这一段，再对照《高祖本纪》里刘邦后来返回关中的记载。',
  },
  {
    id: 'hanxin-recommendation',
    anchor: '何聞信亡',
    relatedId: 'shiji-092',
    topics: ['event-westward', 'person-hanxin', 'person-xiaohe'],
    question: '据《淮阴侯列传》，韩信离开汉营后，谁亲自把他追回并向汉王推荐？',
    options: ['张良', '萧何', '樊哙'],
    answer: 1,
    explanation:
      '萧何得知韩信离去，来不及先向汉王报告就去追他。回来后，萧何向汉王说明韩信的才能，劝他郑重拜将。',
  },
  {
    id: 'gaixia-song',
    anchor: '夜聞漢軍四面皆楚歌',
    relatedId: 'chapter-xiangyu',
    topics: ['event-gaixia', 'person-xiangyu'],
    question: '垓下被围时，项羽夜里听到四面传来楚歌。按《项羽本纪》的叙述，他担心什么？',
    options: ['汉军已经撤退', '楚地可能已全被汉军占领', '楚军援兵走错了路'],
    answer: 1,
    explanation: '项羽听见汉军中有这么多人唱楚歌，怀疑汉军已尽得楚地。这里写的是项羽当时的判断。',
  },
  {
    id: 'wujiang',
    anchor: '烏江亭長',
    relatedId: 'chapter-xiangyu',
    topics: ['event-gaixia', 'person-xiangyu'],
    question: '《项羽本纪》写项羽突围后到了乌江。亭长准备好船，劝他去哪里？',
    options: ['渡江回江东', '返回垓下', '到南郑见汉王'],
    answer: 0,
    explanation: '亭长认为江东还有土地和人口，劝项羽渡江。项羽想到随他渡江西进的江东子弟没有回来，拒绝登船。',
  },
  {
    id: 'zi-fang',
    anchor: '子房前',
    relatedId: 'chapter-liuhou',
    topics: ['event-hongmen', 'person-zhangliang', 'person-xiangbo'],
    question: '读《留侯世家》时，遇到“子房”这个称呼，指的是谁？',
    options: ['项伯', '范增', '张良'],
    answer: 2,
    explanation: '张良字子房，后来受封为留侯。把名、字和封号对应起来，就能看清同一个人在不同篇目里的行动。',
  },

  ...SPRING_PILOT_QUIZ,
  ...[...UNIT_QUIZ, ...SUI_TANG_QUIZ].map((q) => {
    const event = findLibraryItem(q.relatedId);
    return { ...q, anchor: '', topics: event?.type === 'event' ? [event.id, ...event.personIds] : [] };
  }),
];

const knowledgeRows=knowledgeQuiz as {eventId:string;sectionTitle:string;studyKind:StudyKind;question:string;options:[string,string,string];answer:0|1|2;explanation:string;optionExplanations:[string,string,string];claimRefs:{eventId:string;claimId:string}[]}[];
export const KNOWLEDGE_QUESTIONS:QuizQuestion[]=knowledgeRows.map(r=>{
 const row=eventContractById.get(r.eventId)!;
 return {id:'knowledge-'+r.eventId.slice(6),relatedId:r.eventId,anchor:r.sectionTitle==='摘要'?'':r.sectionTitle,unit:row.topicStages[0]?.topicId,topics:[r.eventId],kind:r.studyKind==='cause'?'cause':r.studyKind==='person'?'person':r.studyKind==='evidence'?'evidence':'fact',studyKind:r.studyKind,question:r.question,options:r.options,answer:r.answer,explanation:r.explanation,optionExplanations:r.optionExplanations,claimRefs:r.claimRefs};
});
export const QUIZ_QUESTIONS: QuizQuestion[] = [...BASE_QUIZ_QUESTIONS, ...P1_QUESTIONS, ...P2_CORE_QUESTIONS, ...AUDIT_QUESTIONS, ...KNOWLEDGE_QUESTIONS];

// Explicitly adjudicated single-article evidence from legacy chapter questions.
// Keep old quiz objects, IDs, topics and answer indexes unchanged. Broad association
// and cross-event comparison/order questions may guide practice but not prove mastery.
const legacyMasteryEvent: Readonly<Record<string,string>> = {
  dazexiang:'event-chen-she', zhangchu:'event-chen-she',
  ziying:'event-entry', 'xiaohe-archives':'event-entry', bashang:'event-entry',
  'hongmen-warning':'event-hongmen', 'hongmen-apology':'event-hongmen', 'hongmen-jade':'event-hongmen',
  'han-fief':'event-westward', 'zhangliang-counsel':'event-westward', 'hanxin-recommendation':'event-westward',
  'gaixia-song':'event-gaixia', wujiang:'event-gaixia',
};
const legacyCrossEventQuestions = new Set([
  'spring-bei-xing-kui-order','spring-wuyue-order','spring-tian-sequence','spring-tian-three-jins',
  // Existing cross-article dynasty/period comparisons are valid review questions,
  // but answering them does not establish comprehension of the linked article.
  'origins-shang-start','tang-tang-end','song-yashan','empire-qing-name','tang-wu-zhou',
]);
export function masteryEventId(question: QuizQuestion): string | undefined {
  // Sui/Tang glossary uses an event as a navigation anchor, not as a claim
  // of single-article assessment. Keep glossary practice/records independent.
  if (question.kind==='order'||(question.sourceEventIds?.length??0)>1||legacyCrossEventQuestions.has(question.id)||question.id.startsWith('st-term-')) return undefined;
  const id=legacyMasteryEvent[question.id]??(question.relatedId.startsWith('event-')?question.relatedId:undefined);
  return id&&findLibraryItem(id)?.type==='event' ? id : undefined;
}
