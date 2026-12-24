import { springById, springPerson, springSlug, springStages } from './index';
import type { EventArticle } from '../lateHanArticles';
import stage04 from './articles/04-qi-alliance.json';
import stage03 from './articles/03-qi-succession.json';
import stage05 from './articles/05-song-xianggong.json';
import stage06 from './articles/06-chonger-exile.json';
import stage07 from './articles/07-jin-hegemony.json';
import stage08 from './articles/08-qin-and-jin.json';
import stage09 from './articles/09-king-zhuang-of-chu.json';
import stage10 from './articles/10-jin-chu-diplomacy.json';
import stage11 from './articles/11-lu-and-confucius.json';
import stage12 from './articles/12-wu-enters-ying.json';
import stage13 from './articles/13-wu-yue-reversal.json';
import stage14 from './articles/14-jin-six-lineages.json';
import stage15 from './articles/15-chen-and-tian.json';
import retained from './articles/16-retained-slugs.json';
import stage01 from './articles/01-royal-move.json';
import stage02 from './articles/02-zheng.json';

type Draft = {
  key: string;
  summary: string;
  question: string;
  focus: number;
  sections: string[][];
  nodes: string[][];
  sources: string[];
  next: string[];
};

const chapterIndex = new Map(springStages.flatMap(stage => stage.keys).map((key, index) => [key, index]));
const drafts: Draft[] = [...stage01, ...stage02, ...stage03, ...stage04, ...stage05, ...stage06, ...stage07, ...stage08, ...stage09, ...stage10, ...stage11, ...stage12, ...stage13, ...stage14, ...stage15, ...retained];
drafts.sort((left, right) => (chapterIndex.get(springSlug(left.key)) ?? -1) - (chapterIndex.get(springSlug(right.key)) ?? -1));
export const springDetailIds = new Set(drafts.map((entry) => springSlug(entry.key)));

export const springDetailEntries = drafts.map((draft) => {
  const id = springSlug(draft.key);
  const event = springById.get('event-' + id);
  if (!event) throw new Error('Unknown Spring event: ' + id);
  const sections = draft.sections.map(([title, ...paragraphs]) => ({ title, paragraphs }));
  const focus = sections[draft.focus];
  if (!focus) throw new Error('Unknown Spring study section: ' + id);
  const chronology: EventArticle['chronology'] = draft.nodes.map(([date, description]) => [date, description]);
  const milestones = Object.fromEntries(draft.nodes.flatMap(([date, , person]) => {
    if (!person) return [];
    if (!event.cast.includes(person)) throw new Error('Unlinked Spring participant: ' + id + ' ' + person);
    return [[date, 'person-' + springPerson(person)]];
  }));
  const next: EventArticle['next'] = draft.next.map((key) => {
    const target = springById.get('event-' + springSlug(key));
    if (!target) throw new Error('Unknown Spring reading link: ' + key);
    return [target.title, target.id];
  });
  const article: EventArticle = {
    overview: draft.summary,
    sections,
    chronology,
    milestones,
    timelineNote: '按通行纪年与叙事次序排列；约年、跨年和不同底本另有说明。',
    next,
    sources: [...new Set([...draft.sources, ...(event.zuo ? [event.zuo] : [])])],
  };
  const study = { question: draft.question, focus: focus.title, turn: focus.paragraphs.join(''), impact: sections[sections.length - 1]?.paragraphs.join('') ?? '' };
  return { id, article, study };
});
