import { shijiEvidence as s, textualEvidence as t, documentEvidence as d, type EvidenceRecord } from './evidence';
import { THIRD_EVIDENCE_REVIEW_DATE } from './reviewedArticleEvidenceThird';
import type { Tie } from './units';

type CheckedTie = [...Tie, string, string];
export const thirdRelationEvidence: Record<string, EvidenceRecord> = {};
function tie(a:string,b:string,fwd:string,rev:string,category:string,evidence:EvidenceRecord): CheckedTie {
  thirdRelationEvidence[[a,b].sort().join('/')] = { ...evidence, reviewedAt: THIRD_EVIDENCE_REVIEW_DATE };
  return [a,b,fwd,rev,category,evidence.title];
}

// All endpoints already exist in PEOPLE. No tie is inferred from shared event
// attendance. Academic criticism across generations is left in the reading context.
export const thirdReviewedTies: CheckedTie[] = [
  tie('pangeng','ae-wuding','据史记世系，武丁为弟小乙之子','据史记世系，盘庚为父亲小乙的兄长','血缘',s(3,'殷本纪','阳甲、盘庚、小辛、小乙及武丁相继即位段','文献记盘庚之后弟小辛继位，小辛之后弟小乙继位，小乙之后其子武丁继位；据此为伯父与侄子。早期传世世系并非全部同时代实证。','帝小乙崩，子帝武丁立',true)),
  tie('ws-zhao-wuling','zhao-huiwen','传国于儿子何，即赵惠文王','父武灵王传位于自己','血缘',s(43,'赵世家','武灵王二十七年五月','本篇明确记武灵王传国给王子何，即位者是惠文王。','傳國，立王子何以爲王')),
  tie('me-guoxiang-person','sima-yue','受东海王司马越引为太傅主簿','引郭象为太傅主簿','君臣、政治任职',t('《晋书》卷50 郭象传','郭象传首段 · 东海王越引为太傅主簿','记东海王越引郭象担任太傅主簿，并委以职事；不据此承认传中所有道德评价。')),
  tie('me-guoxiang-person','wang-yan-shu','清谈受太尉王衍称许','称赏郭象的清谈','学术交往',t('《晋书》卷50 郭象传','郭象传首段 · 王衍评郭象','记太尉王衍称郭象言谈如悬河泻水；此处王衍为西晋人物，并非前蜀君主。')),
  tie('me-wangxizhi','wang-dao','王导之从子，受其器重','器重从子王羲之','血缘',t('《晋书》卷80 王羲之传','王羲之传首段 · 从子与从伯','原文称羲之为司徒王导的从子，又记他受到从伯王敦、王导器重。')),
  tie('me-wangxizhi','wang-dun','王敦之从侄，受其器重','器重从侄王羲之','血缘',t('《晋书》卷80 王羲之传','王羲之传首段 · 从伯敦所器重','原文称王敦为从伯，且记他称许羲之为家中佳子弟；非亲生父子。')),
  tie('me-wangxizhi','xiean','致书谢安讨论漕运等地方政务','收王羲之关于地方政务的致书','政治交往',t('《晋书》卷80 王羲之传','王羲之任会稽内史段 · 遗谢安书','本传载王羲之致尚书仆射谢安书，提出漕运定期、地方赋役等问题；不据此推定私人友谊。')),
  tie('me-tuoba-jun','tuoba-tao','祖父太武帝爱重之','爱重嫡孙文成帝','血缘',t('《魏书》卷5 高宗纪','高宗纪首段 · 世祖与世嫡皇孙','高宗文成帝是景穆帝长子，世祖太武帝爱其孙，号世嫡皇孙。')),
  tie('me-tuoba-jun','feng-taihou','立冯氏为皇后','文成帝皇后','婚姻、宫廷',t('《魏书》卷13 皇后列传','高宗文成皇帝 · 文明皇后','记冯氏于高宗即位后入选为贵人，后立为皇后；此处是文成文明皇后冯氏。')),
  tie('me-shenyue','xiao-yan','参与梁武帝萧衍开国及政务','沈约参与其梁朝建立与政务','君臣、政治任职',t('《梁书》卷13 沈约传','沈约传末及史论 · 参预缔构','史书明确记沈约参与梁朝缔造及任职；史臣赞词仅作记述，不据此承认所有评价。')),
  tie('me-zhuxi','song-xiaozong','向孝宗上封事陈述帝王之学及政事','即位求直言，朱熹上封事回应','君臣、奏议',t('《宋史》卷429 朱熹传','朱熹传 · 孝宗即位诏求直言','记孝宗即位诏求直言，朱熹上封事论学、政及利害；不等于奏议全被采纳。')),
  tie('kong-xiangxi','chiang-kai-shek','连襟','连襟','婚姻、姻亲',{
    ...d('《美国对外关系文件》1933年远东卷III','文献267，1933-03-29，驻华公使Johnson致国务卿；参1928年卷II文献84','1933年使节文件明确称孔祥熙为蒋介石姻亲；1928年文献说明孔妻为蒋夫人姐妹，故为连襟。不采用外交官印象来推定其全部政策关系。'),
    edition:'美国国务院历史办公室 FRUS 官方档案，1933 v03 d267；1928 v02 d84',
  }),
  tie('kong-xiangxi','song-meiling','妻子的姐妹','姐妹的丈夫','婚姻、姻亲',{
    ...d('《美国对外关系文件》1928年卷II','文献84，1928-03-01，驻华代办Mayer致国务卿','原始外交文件明确称孔祥熙的妻子是蒋介石夫人的姐妹；此处仅核姻亲关系，不由该信确定姐妹排行。'),
    edition:'美国国务院历史办公室 FRUS 官方档案，1928 v02 d84',
  }),
];

// Exact editions consulted during claim review. This internal audit map is not
// rendered as external links in the offline application.
export const thirdRelationSourceUrls: Record<string, string[]> = Object.fromEntries([
  ['pangeng','ae-wuding','https://zh.wikisource.org/wiki/史記/卷003'],
  ['ws-zhao-wuling','zhao-huiwen','https://zh.wikisource.org/wiki/史記/卷043'],
  ['me-guoxiang-person','sima-yue','https://zh.wikisource.org/wiki/晉書/卷050'],
  ['me-guoxiang-person','wang-yan-shu','https://zh.wikisource.org/wiki/晉書/卷050'],
  ['me-wangxizhi','wang-dao','https://zh.wikisource.org/wiki/晉書/卷080'],
  ['me-wangxizhi','wang-dun','https://zh.wikisource.org/wiki/晉書/卷080'],
  ['me-wangxizhi','xiean','https://zh.wikisource.org/wiki/晉書/卷080'],
  ['me-tuoba-jun','tuoba-tao','https://zh.wikisource.org/wiki/魏書/卷5'],
  ['me-tuoba-jun','feng-taihou','https://zh.wikisource.org/wiki/魏書/卷13'],
  ['me-shenyue','xiao-yan','https://zh.wikisource.org/wiki/梁書/卷13'],
  ['me-zhuxi','song-xiaozong','https://zh.wikisource.org/wiki/宋史/卷429'],
  ['kong-xiangxi','chiang-kai-shek','https://history.state.gov/historicaldocuments/frus1933v03/d267','https://history.state.gov/historicaldocuments/frus1928v02/d84'],
  ['kong-xiangxi','song-meiling','https://history.state.gov/historicaldocuments/frus1928v02/d84'],
].map(([a,b,...urls])=>[[a,b].sort().join('/'),urls]));
