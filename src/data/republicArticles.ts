import type { EventArticle } from './lateHanArticles';
import { republicEntries } from './republicEntries';

export const republicArticles: Record<string, EventArticle> = Object.fromEntries(
  republicEntries.map(e => [e.id, e.article])
);
