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

