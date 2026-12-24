import { supplementalEntries } from './supplementalEvents';
import { springDetailEntries } from './spring/detailArticles';
import { tangDetailEntries } from './suitang/details';
import { ancientEntries } from './ancientEntries';
import { earlyArticles } from './earlyArticles';
import { annotatedArticles } from './annotatedArticles';
import { lateHanArticles, type EventArticle } from './lateHanArticles';
import { medievalArticles } from './medievalArticles';
import { modernArticles } from './modernArticles';
import { republicArticles } from './republicArticles';
import { yellowTurbanChronology, yellowTurbanNext, yellowTurbanOverview, yellowTurbanSections, yellowTurbanSources } from './yellowTurban';

export const eventArticles: Record<string, EventArticle> = {
  ...annotatedArticles,
  ...earlyArticles,
  'yellow-turban': {
    overview: yellowTurbanOverview,
    sections: yellowTurbanSections,
    chronology: yellowTurbanChronology as [string, string][],
    timelineNote: '中平元年 · 月份按汉历',
    milestones: {
      '184年二月': 'person-zhangjue',
      三月: 'person-han-lu-zhi',
      五月: 'person-huangfu-song',
      六月至八月: 'person-dongzhuo',
      十一月: 'person-zhu-jun',
    },
    next: yellowTurbanNext,
    sources: yellowTurbanSources,
  },
  ...lateHanArticles,
  ...medievalArticles,
  ...modernArticles,
  ...republicArticles,
  ...Object.fromEntries(ancientEntries.map(entry => [entry.id, entry.article])),
  ...Object.fromEntries(springDetailEntries.map(entry => [entry.id, entry.article])),
  ...Object.fromEntries(tangDetailEntries.map(entry => [entry.id, entry.article])),
  ...Object.fromEntries(supplementalEntries.map(entry => [entry.id, entry.article])),
};
