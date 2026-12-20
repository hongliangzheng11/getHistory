import type { EventArticle } from './lateHanArticles';
import { lateQingEntries } from './lateQingEntries';

export const modernArticles: Record<string, EventArticle> = Object.fromEntries(
  lateQingEntries.map(entry => [entry.id, entry.article])
);
