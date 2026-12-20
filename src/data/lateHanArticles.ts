import { threeLaterEntries } from './threeLater';
import { xuzhouArticle } from './lateHanXuzhou';
import { jiangdongArticle } from './lateHanJiangdong';
import { hebeiArticle } from './lateHanHebei';
import { successionArticle } from './lateHanSuccession';
import { yizhouArticle } from './lateHanYizhou';
import { xiangshuiArticle } from './lateHanXiangshui';
import { jingzhouArticle } from './lateHanJingzhou';
import { capitalArticle } from './lateHanCapital';
import { chibiArticle } from './lateHanChibi';
import { guanduArticle } from './lateHanGuandu';
import { tuntianArticle } from './lateHanTuntian';
import { xuArticle } from './lateHanXu';
import type { HistorySection } from './yellowTurban';

export type EventArticle = {
  overview: string;
  outlineOnly?: boolean;
  sections: HistorySection[];
  chronology: [string, string][];
  milestones?: Record<string, string>;
  timelineNote?: string;
  next: [string, string][];
  sources: string[];
};

// Editorial sources are stored with the articles. The reading screen intentionally omits reference lists.
export const lateHanArticles: Record<string, EventArticle> = {
  'dongzhuo-crisis': capitalArticle,
  xuzhou: xuzhouArticle,
  'sun-jiangdong': jiangdongArticle,
  'emperor-xu': xuArticle,
  'xu-tuntian': tuntianArticle,
  guandu: guanduArticle,
  'yuan-hebei': hebeiArticle,
  'jingzhou-succession': successionArticle,
  'red-cliffs': chibiArticle,
  yizhou: yizhouArticle,
  xiangshui: xiangshuiArticle,
  jingzhou: jingzhouArticle,
  ...Object.fromEntries(threeLaterEntries.map(entry => [entry.id, entry.article])),
};
