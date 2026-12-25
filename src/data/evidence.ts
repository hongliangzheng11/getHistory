import { CHAPTERS } from './shiji';

/** Evidence is about a specific claim, not a blanket endorsement of an article. */
export type EvidenceRecord = {
  title: string;
  edition: string;
  locator: string;
  claim: string;
  evidenceType: '传世原典' | '历史原始文献' | '文学演义' | '二手参考资料' | '文物与权威机构资料' | '编者导读' | '待辨参考资料';
  status: '本轮核对' | '本轮核对·有争议' | '尚未逐条复核' | '传说' | '演义' | '存疑';
  reviewedAt?: string;
  chapterId?: string;
  anchor?: string;
};
export const EVIDENCE_REVIEW_DATE = '2026-12-24';
export const SECOND_EVIDENCE_REVIEW_DATE = '2026-12-25';
export function shijiEvidence(volume: number, title: string, locator: string, claim: string, anchor: string, disputed = false): EvidenceRecord {
  return {
    title: '《史记》卷' + volume + ' · ' + title,
    edition: '观史内置《史记》电子文本（源自维基文库；印本校勘未完成）',
    locator, claim, anchor, chapterId: CHAPTERS.find(chapter => Number(chapter.number) === volume)?.id,
    evidenceType: '传世原典', status: disputed ? '本轮核对·有争议' : '本轮核对',
    reviewedAt: EVIDENCE_REVIEW_DATE,
  };
}
export function textualEvidence(title: string, locator: string, claim: string, disputed = false): EvidenceRecord {
  return { title, edition: '维基文库点校电子文本（非印本全校）', locator, claim,
    evidenceType: '传世原典', status: disputed ? '本轮核对·有争议' : '本轮核对', reviewedAt: EVIDENCE_REVIEW_DATE };
}
export function institutionEvidence(title: string, edition: string, locator: string, claim: string): EvidenceRecord {
  return { title, edition, locator, claim, evidenceType: '文物与权威机构资料', status: '本轮核对', reviewedAt: EVIDENCE_REVIEW_DATE };
}

export function documentEvidence(title: string, locator: string, claim: string): EvidenceRecord {
  return { title, edition: '维基文库原始文献电子录入（非印本或档案影印全校）', locator, claim, evidenceType: '历史原始文献', status: '本轮核对', reviewedAt: EVIDENCE_REVIEW_DATE };
}
