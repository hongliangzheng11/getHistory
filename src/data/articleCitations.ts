import { CHAPTERS, type Event } from './shiji';
import { eventArticles } from './eventArticles';
import { HISTORY_SOURCES } from './history';
import { type EvidenceRecord } from './evidence';
import { reviewedArticleEvidence } from './reviewedArticleEvidence';
import { articleAuditFor, auditEvidenceStatus } from './contentAudit';

const notes: Record<string, Record<string, string>> = {
  'eastward-move': {
    '4': '周平王被拥立并东迁洛邑，采用传世史籍的通行纪年。',
    '5': '秦襄公护送周室，获列诸侯；说明册命与实际支援的关系。',
    '39': '晋文侯辅周的记载，显示王室对诸侯力量的依赖。',
    'rwxy.tsinghua.edu.cn': '《清华大学藏战国竹简（贰）》（2011）《系年》第二章，关于西周覆亡、周王继承与东迁过程的不同线索。该资料为整理成果介绍，具体竹简释文见整理本。',
  },
  'sp-huangchi': {
    '31': '吴王夫差十四年，北上黄池，越军入吴并俘太子友；史记记晋居先，最终死因未交代。',
    '春秋左氏傳': '鲁哀公十三年，六月吴军再败、太子友被俘；可与《吴太伯世家》核对。',
    '國語': '《吴语》记盟会上吴晋争先，叙事角度与《吴太伯世家》不同，比较阅读。',
  },
  julu: {
    '6': '秦二世时期秦军作战与秦廷政局，交代战争背景和后续变化。',
    '7': '《项羽本纪》记项羽渡河救赵、破秦军、王离被俘及章邯后来议降，区分两阶段。',
    '16': '《秦楚之际月表》用于校对秦二世三年十二月及后续纪月，公历换算保留约年。',
    '73': '《白起王翦列传》王离一支的军事世系及巨鹿败亡。',
    '89': '《张耳陈馀列传》从赵方记巨鹿被围、援军与解围过程。',
    '91': '《黥布列传》记录英布随项羽参与解围及后续战事。',
  },
};
const sourceInstitutions: Record<string, string> = {
  'www.nopss.gov.cn': '全国哲学社会科学工作办公室 · 研究资料',
  'www.chnmuseum.cn': '中国国家博物馆 · 馆藏与研究资料',
  'www.rwxy.tsinghua.edu.cn': '清华大学人文学院 · 整理成果',
  'chu.yangtzeu.edu.cn': '长江大学 · 楚文化研究资料',
  'www.saac.gov.cn': '国家档案局 · 档案资料',
  'www.jsjc.gov.cn': '江苏省检察机关 · 历史资料',
  'ygx.sxu.edu.cn': '山西大学 · 馆藏期刊资料',
};
const sourceTitles = new Map(HISTORY_SOURCES.map(s => [s.url, s.title]));
const originals = new Map(CHAPTERS.map(chapter => [Number(chapter.number), chapter]));
const contextual = new Set([
  'event-five-emperors:2', 'event-yu-and-shun:1', 'event-zhou-start:33',
  'event-western-end:33', 'event-sp-qinwen:28', 'event-story-confucius:67',
]);

// Canonical citation identities: preserve all existing source order, append reviewed additions.
export function articleSourceUrls(event: Event) {
  const article = eventArticles[event.id.slice(6)];
  const reviewed = reviewedArticleEvidence[event.id.slice(6)] ?? [];
  return [...new Set([...(article?.sources ?? []), ...reviewed.filter(x=>x.additional).map(x=>x.match)])];
}
export function articleCitations(event: Event) {
  const reviewed = reviewedArticleEvidence[event.id.slice(6)] ?? [];
  return articleSourceUrls(event).map(url => {
    const decoded = decodeURI(url);
    const host = new URL(url).hostname;
    const isWikisource = host === 'wikisource.org' || host.endsWith('.wikisource.org');
    const isWikipedia = host === 'wikipedia.org' || host.endsWith('.wikipedia.org');
    const volume = isWikisource ? Number(decoded.match(/\/史[記记]\/卷(\d{1,3})(?=$|[#?])/)?.[1]) : NaN;
    const chapter = originals.get(volume);
    const sourceNote = notes[event.id.slice(6)] ?? {};
    const hint = chapter ? sourceNote[String(volume)] : Object.entries(sourceNote).find(([key]) => decoded.includes(key))?.[1];
    const wiki = decoded.match(/\/(?:wiki|zh-hans|zh-hant)\/(.+)/)?.[1]?.replaceAll('_', ' ').replace('#', ' · ');
    const narrative = isWikisource && !!wiki && /演義|演义|列國志|列国志/.test(wiki);
    const document = isWikisource && !!wiki && /條約|条约|約法|约法|憲法|宪法|詔書|诏书|宣言|協定|协定|申報|申报|公報|公报/.test(wiki);
    const label = chapter ? '《史记·' + chapter.title + '》卷' + volume : sourceTitles.get(url) ?? wiki ?? sourceInstitutions[new URL(url).hostname] ?? '参考资料（出处记录于本地数据）';
    const precise = reviewed.find(entry => entry.match.startsWith('https://') ? decoded === entry.match : decoded.includes(entry.match));
    const evidence: EvidenceRecord = precise?.evidence ?? {
      title: label,
      edition: chapter ? '观史内置电子文本；原印本未核定' : isWikipedia ? '维基百科词条（二手资料，版本待核）' : narrative ? '维基文库文学作品电子文本；印本待核' : document ? '维基文库原始文献电子录入；版本待核' : isWikisource && wiki ? '维基文库电子文本；具体印本待核定' : '原资料记录；版本或藏品编号待核定',
      locator: chapter ? '卷' + volume + '；具体段落待核' : wiki ?? '具体段落或页码待核',
      claim: hint ?? (narrative ? '文学演义仅用于比较后世叙事，不可作为具体史实证据。' : '原有参考资料；与本文具体结论的对应关系待复核。'),
      evidenceType: isWikipedia ? '二手参考资料' : narrative ? '文学演义' : document ? '历史原始文献' : chapter || (isWikisource && wiki) ? '传世原典' : '待辨参考资料',
      status: narrative ? '演义' : contextual.has(event.id+':'+volume) ? '存疑' : '尚未逐条复核',
      chapterId: chapter?.id,
    };
    return { url, label, chapterId: chapter?.id, hint, evidence,
      kind: chapter ? (contextual.has(event.id+':'+volume) ? '比较引用' : '直达原典') : '参考文献',
      linked: !!chapter && event.chapterIds.includes(chapter.id) };
  });
}

// Display/build overlay: the source URL and existing source ID are unchanged.
// A citation may support several independent claims; the full sidecar remains
// the authoritative record, rather than overwriting a previous claim.
export function auditedArticleCitations(event:Event) {
  const audit=articleAuditFor(event.id);
  const canonical=(url:string)=>decodeURI(new URL(url).href);
  const matches=(source:string,url:string)=>{const a=canonical(source),b=canonical(url);return a===b||a.startsWith(b+'/')||a.startsWith(b+'#');};
  return articleCitations(event).map(row=>{
    const disposition=audit?.citations.find(c=>canonical(c.url)===canonical(row.url));
    const claims=audit?.claims.filter(c=>c.sources.some(s=>matches(s.url,row.url)))??[];
    if(!disposition||!audit||disposition.retainPriorEvidence)return {...row,auditClaims:claims,citationAudit:disposition};
    const first=claims.find(c=>c.disposition===disposition.disposition);
    const source=first?.sources.find(s=>matches(s.url,row.url));
    const status=auditEvidenceStatus(disposition.disposition);
    const evidence:EvidenceRecord={
      ...row.evidence,
      title:source?.title??row.evidence.title,
      locator:disposition.locator??source?.locator??row.evidence.locator,
      claim:first?.claim??disposition.readerNote??disposition.reason,
      status,
      reviewedAt:status.startsWith('本轮核对')?audit.reviewedAt:undefined,
      chapterId:source?.chapterId??row.evidence.chapterId,
      anchor:source?.anchor??row.evidence.anchor,
    };
    return {...row,evidence,auditClaims:claims,citationAudit:disposition};
  });
}
