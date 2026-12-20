import type { Person } from './shiji';

// IDs in editorial data are slugs. Add the person- and event- prefixes once in history.ts.
export type HanProfile = {
  id: string;
  name: string;
  role: Person['role'];
  summary: string;
  biography: string[];
  aliases?: string[];
  courtesy?: string;
  era?: string;
  events: string[];
  sources: string[];
};
