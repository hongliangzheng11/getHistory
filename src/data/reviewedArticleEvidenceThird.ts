import { shijiEvidence as s, type EvidenceRecord } from './evidence';

export const THIRD_EVIDENCE_REVIEW_DATE = '2026-12-25';
type ReviewedEntry = { match: string; evidence: EvidenceRecord };
const original = (volume:number, title:string, locator:string, claim:string, anchor:string, disputed=false): ReviewedEntry => ({
  match: 'https://zh.wikisource.org/wiki/史記/卷'+String(volume).padStart(3,'0'),
  evidence: {...s(volume,title,locator,claim,anchor,disputed),reviewedAt:THIRD_EVIDENCE_REVIEW_DATE},
});

// The 18 exact URLs already exist on these articles. Review a specific claim,
// not the entire article or a date that the original cannot independently establish.
export const thirdReviewedArticleEvidence: Record<string, ReviewedEntry[]> = {
  'shang-start': [original(3,'殷本纪','成汤代夏段','传世王统叙述记汤击败桀后践天子位；不能将整套王统细节视为已由同时代考古直接证实。','湯乃踐天子位',true)],
  'shang-end': [original(4,'周本纪','武王牧野誓师段','记武王到达商郊牧野誓师；篇中甲子日不能单独确定对应的公历日期。','武王朝至于商郊牧野',true)],
  'zz-fengjian': [original(4,'周本纪','武王封诸侯段','传世文献记姜尚封齐、周公封鲁、召公封燕等；不能据此推定每一封国当时的完整边界。','封尚父於營丘，曰齊',true)],
  'zz-rebellion': [original(4,'周本纪','成王初立、周公摄政段','传世文献记管叔、蔡叔与武庚反周，周公奉成王命讨伐；具体过程仍需对照其他材料。','與武庚作亂，畔周',true)],
  'zz-xuan-restore': [original(4,'周本纪','共和十四年、宣王即位段','本篇记厉王死后立太子静为宣王，宣王修政；共和执政主体的传世记述有别。','二相乃共立之為王',true)],
  'sp-fengqin': [original(5,'秦本纪','秦襄公七年段','记秦襄公救周、护送平王后受封诸侯，岐西赐地不等于当时已实际占领全部土地。','平王封襄公為諸侯')],
  'sp-quwudai': [original(39,'晋世家','晋侯二十八年、曲沃武公段','记曲沃武公灭晋侯缗、获周王承认而成为晋君。','釐王命曲沃武公爲晉君')],
  'sp-liji': [original(39,'晋世家','晋献公二十一年十二月段','本篇叙述骊姬构陷、申生奔新城及自尽；不将其中全部私人对话视为可独立核实。','申生自殺於新城')],
  'sp-return': [original(39,'晋世家','晋文公元年春段','记秦送重耳渡河，重耳归晋并即位为文公。','秦送重耳至河')],
  'sp-jinyang': [original(39,'晋世家','晋哀公四年段','记赵、韩、魏共同杀知伯及分地；传世年次需互校，不能仅凭此段确立绝对时间。','趙襄子、韓康子、魏桓子共殺知伯',true)],
  'wei-reforms': [original(44,'魏世家','魏文侯尊贤、问相段','记文侯从子夏受经艺、礼贤及选相，不能据此直接证明全部税制与政策效果。','文侯受子夏經藝')],
  'ws-qin-relocate': [original(5,'秦本纪','秦孝公十二年段','本篇记秦迁都咸阳并合并乡聚置县；县数只作本篇所记，不概括历年制度。','作為咸陽，筑冀闕，秦徙都之')],
  'ws-maling': [original(65,'孙子吴起列传','田忌、孙膑马陵段','本篇记齐魏马陵交战及魏军失利，传世战局细节不能视为都已独立证实。','孫子度其行，暮當至馬陵',true)],
  'ws-yan-dynastic': [original(34,'燕召公世家','燕王哙让国子之段','记燕王哙交付国政于子之，随后国内动乱及齐国干预。','燕王因屬國於子之')],
  'ws-ying-falls': [original(40,'楚世家','楚顷襄王二十一年段','记白起攻取郢、楚顷襄王东北保陈城；楚并未因此同年灭亡。','秦將白起遂拔我郢')],
  'ae-han-capital': [original(8,'高祖本纪','高祖欲都洛阳、刘敬与留侯劝说段','记刘敬、张良劝高祖都关中，高祖决定入都关中。','高祖欲長都雒陽')],
  'ae-han-punishment': [original(10,'孝文本纪','缇萦上书与除肉刑诏段','记缇萦请求赎父刑，文帝诏除肉刑；不等于所有刑罚立即减轻。','其除肉刑')],
  'seven-states': [original(106,'吴王濞列传','七国反书上闻、朝廷调兵段','记七国起兵后景帝派周亚夫等征讨，不能凭此断定所有诸侯的动机。','七國反書聞天子')],
};
