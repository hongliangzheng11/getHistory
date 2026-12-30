import type { HistoricalGranularity } from './historicalGranularity';
import type { HistorySource } from './history';

/** Editorial additions: stable IDs, offline references, no links to external UI. */
export type EraExpansionDraft = {
  id: string; // bare slug; globally unique, new id must not begin 'event-'
  period: string; // exact timeline period id
  era: string;
  date: string;
  title: string;
  summary: string;
  level: HistoricalGranularity;
  sections: [string, ...string[]][];
  chronology: [string, string, string?][]; // unique date labels; optional full person-/event- target, mention person exact name
  question: string;
  answer: number; // section index
  next: [string, string][]; // label, bare event slug
  people: string[]; // bare person slugs; empty for archaeological evidence without identifiable participants
  sources: HistorySource[]; // stable ID, title, URL, publisher, note
  chapterIds?: string[];
  confidence?: string;
  mapPlace?: { place:string; coordinate:[number,number]; note:string; sourceId:string };
};
