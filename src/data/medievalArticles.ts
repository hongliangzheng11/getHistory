import type { EventArticle } from './lateHanArticles';
import { empireEntries } from './empireEntries';
import { songEntries } from './songEntries';
import { divisionEntries } from './divisionEntries';

export const medievalArticles: Record<string, EventArticle> = Object.fromEntries(
  [...divisionEntries, ...songEntries, ...empireEntries].map(entry => [entry.id, entry.article]),
);
