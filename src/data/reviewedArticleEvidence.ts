import { thirdReviewedArticleEvidence } from './reviewedArticleEvidenceThird';
import { auditReviewedArticleEvidence } from './reviewedArticleEvidenceAudit';
import { rootReviewedArticleEvidence } from './reviewedArticleEvidenceAuditRoot';
import { secondReviewedArticleEvidence } from './reviewedArticleEvidenceSecond';
import { shijiEvidence as s, textualEvidence as t, institutionEvidence as i, type EvidenceRecord } from './evidence';
type ReviewedEntry = { match: string; evidence: EvidenceRecord; additional?: boolean };
export const reviewedArticleEvidence: Record<string, ReviewedEntry[]> = {
  ...secondReviewedArticleEvidence,
  ...thirdReviewedArticleEvidence,
  'zz-republic': [{match:'/卷004', evidence:s(4,'周本纪','共和执政段','《周本纪》叙述厉王出奔、周召二公共行政及共和十四年；不据此排除共伯和执政的其他说法。','共和',true)}],
  'eastward-move': [
    {match:'/卷004', evidence:s(4,'周本纪','周平王段','诸侯共立宜臼，平王东迁洛邑以避戎寇。','平王立，東遷于雒邑')},
    {match:'/卷005', evidence:s(5,'秦本纪','秦襄公七年段','秦襄公援救周室、护送平王，并获封诸侯。','襄公以兵送周平王')},
    {match:'/卷039', evidence:s(39,'晋世家','文侯十年段','该段把幽王遇害、周室东迁与秦获列诸侯并记；不能据此段单独证明晋文侯护送平王。','周東徙')},
  ],
  'qin-unification': [
    {match:'/卷006', evidence:s(6,'秦始皇本纪','秦王政二十二至二十六年段','秦王政末年先后攻魏、楚、燕、代、齐，完成统一。','齊王建與其相后勝')},
    {match:'/卷073', evidence:s(73,'白起王翦列传','王翦段','王翦受秦王任用进攻赵、燕和楚；王贲参与兼并。','秦使翦子王賁擊荊')},
    {match:'/卷087', evidence:s(87,'李斯列传','李斯入秦段','李斯主张抓住时机兼并诸侯，秦王采纳其计。','秦王乃拜斯為長史')},
  ],
  julu: [
    {match:'/卷007', evidence:s(7,'项羽本纪','巨鹿救赵与章邯议降段','项羽渡河解巨鹿之围，俘王离；章邯后来另行议降，不能合成同一时点。','項羽乃悉引兵渡河')},
    {match:'/卷073', evidence:s(73,'白起王翦列传','王离段','王离围赵，项羽救赵并俘王离；与《项羽本纪》互证。','項羽救趙，擊秦軍')},
  ],
  'me-yungang': [{match:'whc.unesco.org/en/list/1039/', evidence:i('Yungang Grottoes（云冈石窟）','联合国教科文组织世界遗产中心 · 世界遗产编号1039','Description 段；昙曜五窟','云冈石窟是中国五至六世纪佛教石窟艺术的代表；昙曜主持的五窟为早期代表。')}],
  'me-song-jiaozi': [{match:'/卷181', evidence:t('《宋史》卷181 食货下三','会子 · 首段','蜀地铁钱沉重，民间富户经营交子，后因兑付纠纷，仁宗采纳设交子务、禁止私造的建议。')}],
  'ae-siku': [{match:'https://www.dpm.org.cn/ancient/mingqing/163991.html', additional:true, evidence:i('《钦定四库全书简明目录》','故宫博物院 · 馆藏资料介绍（乾隆四十七年成书）','藏品说明、四库全书释义','故宫藏品资料记1773年开四库全书馆；简明目录于1782年汇成，分经、史、子、集四部。不能仅据目录推算被毁书数量。')}],
};

// Preserve the original reviewed source's order; only add the newly consulted sources.
for(const [slug,entries] of [...Object.entries(rootReviewedArticleEvidence),...Object.entries(auditReviewedArticleEvidence)]) {
  // The new Wei uniform-field record is a more precise recheck of the very same source.
  const old=reviewedArticleEvidence[slug]??[];
  const prior=slug==='northern-wei-land' ? old.filter(row=>!entries.some(entry=>entry.match===row.match)) : old;
  reviewedArticleEvidence[slug]=[...prior,...entries];
}
