import type { HistoricalEntry } from './threeLater';

type Section = [heading: string, ...paragraphs: string[]];
type Node = [date: string, description: string, target?: string];
type Draft = {
  id: string;
  title: string;
  date: string;
  era: string;
  summary: string;
  sections: Section[];
  chronology: Node[];
  question: string;
  answer: number;
  next: [label: string, slug: string][];
  sources: string[];
  people?: string[];
  confidence?: string;
};

// Chapters and nodes are edited together so the guide question and date links
// always match the article. Person IDs are recorded on the dated nodes.
export function songEntry(draft: Draft): HistoricalEntry {
  const sections = draft.sections.map(([title, ...paragraphs]) => ({ title, paragraphs }));
  const milestones = Object.fromEntries(draft.chronology.flatMap(([date, , target]) => target ? [[date, target]] : []));
  const people = [...new Set([
    ...(draft.people ?? []),
    ...Object.values(milestones).filter(id => id.startsWith('person-')).map(id => id.slice(7)),
  ])];
  const background = sections[0].paragraphs.join('');
  const outcome = sections[sections.length - 1].paragraphs.join('');
  const focus = sections[draft.answer];
  return {
    id: draft.id,
    title: draft.title,
    date: draft.date,
    era: draft.era,
    summary: draft.summary,
    background,
    course: draft.chronology.slice(1, -1).map(([, description]) => description),
    outcome,
    confidence: draft.confidence,
    people,
    article: {
      overview: draft.summary,
      sections,
      chronology: draft.chronology.map(([date, description]) => [date, description]),
      milestones,
      timelineNote: '按通行公历年份编排，注明跨年及有争议的纪年。',
      next: draft.next.map(([label, slug]) => [label, 'event-' + slug]),
      sources: draft.sources,
    },
    study: {
      turn: focus.paragraphs.join(''),
      impact: outcome,
      question: draft.question,
      focus: focus.title,
    },
  };
}

export function songVolumes(book: string, volumes: number[]): string[] {
  const digits = book === '新五代史' ? 2 : book === '遼史' || book === '金史' ? 0 : 3;
  return volumes.map(volume => 'https://zh.wikisource.org/wiki/' + book + '/卷' + String(volume).padStart(digits, '0'));
}
