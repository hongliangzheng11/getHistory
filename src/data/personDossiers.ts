import records from './personDossiers.json';

export type PersonDossierEvidence = {
  title: string;
  locator: string;
  url?: string;
  chapterId?: string;
  blockSeq?: number;
};
export type PersonDossier = {
  id: string;
  name: string;
  profile: string;
  evidence: PersonDossierEvidence[];
};
const byId = new Map((records as PersonDossier[]).map(row => [row.id, row]));
export const PERSON_DOSSIERS: readonly PersonDossier[] = records;
export function personDossier(id: string): PersonDossier | undefined {
  return byId.get(id);
}


import type { BiographyEvidence } from './spring/biographyEvidence';

// Preserve exact reviewed statements and offline targets; remove only duplicate source cards.
export function personDossierEvidenceRows(id:string, checked?:BiographyEvidence) {
  return (personDossier(id)?.evidence ?? []).filter(row => {
    if (!checked || row.title !== checked.sourceTitle || row.locator !== checked.locator) return true;
    if (checked.chapterId) return !((row.chapterId == null && row.blockSeq == null) || (row.chapterId === checked.chapterId && row.blockSeq === checked.blockSeq));
    return !(row.chapterId == null && row.url === checked.sourceUrl);
  });
}
