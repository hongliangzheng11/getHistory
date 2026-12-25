// The 199 formerly empty profiles have one individually checked biographical
// claim, not a claim of comprehensive scholarly review. External classics
// have explicit textual provenance but no fabricated offline reading target.
import evidence from './biographyEvidenceData.json';

export type BiographyEvidence = {
  personId: string;
  personName: string;
  claim: string;
  sourceTitle: string;
  locator: string;
  quote: string;
  sourceKind: 'embedded-shiji' | 'external-classic';
  chapterId?: string;
  // The offline SQLite blocks.seq (one-based, includes chapter headings).
  blockSeq?: number;
  sourceUrl?: string;
  reviewedAt: string;
};
export const BIOGRAPHY_EVIDENCE: readonly BiographyEvidence[] = evidence as BiographyEvidence[];
const byId = new Map(BIOGRAPHY_EVIDENCE.map(row => [row.personId, row]));
export function personBiographyEvidence(personId: string): BiographyEvidence | undefined {
  return byId.get(personId);
}
