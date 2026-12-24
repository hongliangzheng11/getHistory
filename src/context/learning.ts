import { QUIZ_QUESTIONS, quizUnit, isRelatedQuestion, type QuizQuestion } from '../data/quiz';
import { UNITS } from '../data/units';
import { periods } from '../data/timelinePeriods';
import { findLibraryItem } from '../data/shiji';

export const STORAGE_KEY = 'visual-shiji.learning-state.v2';
export const LEGACY_KEY = 'visual-shiji.learning-state.v1';
export const ROUND_SIZE = 3;
const INTERVALS = [1, 3, 7, 14, 30];
// Defensive limits for corrupted or imported local records. A billion answers is far beyond normal lifetime use.
export const MAX_QUIZ_ATTEMPTS = 1_000_000_000;
export const MAX_CALENDAR_DAY = 2_932_896; // 9999-12-31 UTC

type Result = {
  attempts: number;
  correct: number;
  lastCorrect: boolean;
  stage: number;
  day: number;
  due: number;
};
export type RoundResult = { day: number; score: number; total: number };
export type LearningState = {
  favorites: string[];
  readItems: string[];
  recentItems: string[];
  positions: Record<string, number>;
  positionHeadings: Record<string, string>;
  darkMode: boolean;
  fontScale: number;
  quiz: Record<string, Result>;
  lastRound: RoundResult | null;
};

export const DEFAULT_STATE: LearningState = {
  favorites: [],
  readItems: [],
  recentItems: [],
  positions: {},
  positionHeadings: {},
  darkMode: false,
  fontScale: 1,
  quiz: {},
  lastRound: null,
};

export const limitScale = (n: number) => Math.min(1.24, Math.max(0.9, Number(n.toFixed(2))));
const isCount = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0;
const isMap = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function parseIds(value: unknown): string[] {
  if (!Array.isArray(value) || value.some((id) => typeof id !== 'string' || !id)) {
    throw new Error('无法识别学习记录中的条目');
  }
  return [...new Set<string>(value)];
}

// 保留旧键。只在完整解析成功后允许写入，存储损坏时禁止用空白记录顶替旧数据。
export function parseState(raw: string, legacy = false): LearningState {
  const saved: unknown = JSON.parse(raw);
  if (
    !isMap(saved) ||
    typeof saved.darkMode !== 'boolean' ||
    typeof saved.fontScale !== 'number' ||
    !Number.isFinite(saved.fontScale)
  ) {
    throw new Error('学习记录格式有误');
  }
  const favorites = parseIds(saved.favorites);
  const recentItems = parseIds(saved.recentItems);
  const readItems = parseIds(saved.readItems);
  const prefs = { favorites, darkMode: saved.darkMode, fontScale: limitScale(saved.fontScale) };
  if (legacy) {
    // v1 曾把打开过的篇目全部记为已读。最近访问优先，较早的篇目也保留在浏览历史中。
    return {
      ...DEFAULT_STATE,
      ...prefs,
      recentItems: [...new Set([...recentItems, ...readItems.reverse()])],
    };
  }
  if (!isMap(saved.positions) || !Object.values(saved.positions).every(isCount) || !isMap(saved.quiz)) {
    throw new Error('阅读位置或复习记录有误');
  }
  const headings = saved.positionHeadings ?? {};
  if (!isMap(headings) || !Object.values(headings).every(h => typeof h === 'string' && h.length > 0)) {
    throw new Error('阅读小节标记有误');
  }
  const quiz: Record<string, Result> = {};
  for (const [id, r] of Object.entries(saved.quiz)) {
    if (
      !isMap(r) ||
      !isCount(r.attempts) ||
      !isCount(r.correct) ||
      r.correct > r.attempts ||
      typeof r.lastCorrect !== 'boolean' ||
      !isCount(r.day) ||
      !isCount(r.due) ||
      !isCount(r.stage) ||
      r.stage > INTERVALS.length
    ) {
      throw new Error('复习记录有误');
    }
    quiz[id] = {
      attempts: r.attempts,
      correct: r.correct,
      lastCorrect: r.lastCorrect,
      day: r.day,
      due: r.due,
      stage: r.stage,
    };
  }
  const last = saved.lastRound;
  let lastRound: RoundResult | null = null;
  if (last !== null) {
    if (
      !isMap(last) ||
      !isCount(last.day) ||
      !isCount(last.score) ||
      !isCount(last.total) ||
      last.score > last.total
    ) {
      throw new Error('复习成绩有误');
    }
    lastRound = { day: last.day, score: last.score, total: last.total };
  }
  return {
    ...prefs,
    recentItems,
    readItems,
    positions: saved.positions as Record<string, number>,
    positionHeadings: headings as Record<string, string>,
    quiz,
    lastRound,
  };
}

// 用本地日历日期计算天数，不用距离上次答题满 24 小时来判断是否跨天。
export function localDay(now = new Date()) {
  return Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
}

export function dayLabel(day: number, today: number) {
  if (day === today) return '今天';
  if (day === today + 1) return '明天';
  if (day === today - 1) return '昨天';
  if (!Number.isSafeInteger(day) || day < 0 || day > MAX_CALENDAR_DAY) return "日期异常";
  const d = new Date(day * 86400000);
  return d.getUTCMonth() + 1 + '月' + d.getUTCDate() + '日';
}

export function recordAnswer(
  state: LearningState,
  id: string,
  correct: boolean,
  day: number,
  round?: RoundResult,
): LearningState {
  const previous = state.quiz[id];
  // 提前重做答对不延后复习。答错安排次日重温，且当下即可重练。
  const early = previous?.lastCorrect && previous.due > day;
  const stage = !correct
    ? 0
    : early
      ? previous.stage
      : Math.min((previous?.stage ?? 0) + 1, INTERVALS.length);
  const due = correct && early ? previous.due : day + (INTERVALS[stage - 1] ?? 1);
  const result: Result = {
    attempts: Math.min(MAX_QUIZ_ATTEMPTS, (previous?.attempts ?? 0) + 1),
    correct: Math.min(MAX_QUIZ_ATTEMPTS, (previous?.correct ?? 0) + Number(correct)),
    lastCorrect: correct,
    stage,
    day,
    due,
  };
  return { ...state, quiz: { ...state.quiz, [id]: result }, lastRound: round ?? state.lastRound };
}

export type QuizMode = 'recommended' | 'mistakes' | 'due';
const quizInScope = (q: QuizQuestion, unit?: string, sectionIds?: readonly string[]) =>
  (!unit || quizUnit(q) === unit) && (!sectionIds ||
    (sectionIds.includes(q.relatedId) && (!q.sourceEventIds || q.sourceEventIds.every(id => sectionIds.includes(id)))));
export function planReview(
  state: Pick<LearningState, 'quiz' | 'recentItems' | 'readItems' | 'favorites'>,
  today: number,
  mode: QuizMode = 'recommended',
  relatedId?: string,
  unit?: string,
  sectionIds?: readonly string[],
): QuizQuestion[] {
  const { quiz } = state;
  const learned = [...new Set([...state.recentItems, ...state.readItems, ...state.favorites])];
  const ranked = QUIZ_QUESTIONS.filter(
    (q) => quizInScope(q, unit, sectionIds),
  ).map((q) => {
    const r = quiz[q.id];
    const relevant = (id: string) => isRelatedQuestion(q, id);
    const rank = learned.findIndex(relevant);
    const due = r && r.due <= today;
    const mistake = r && !r.lastCorrect;
    const priority = due ? 0 : !r ? 1 : mistake ? 2 : 3;
    return {
      q,
      due,
      mistake,
      priority,
      focus: relatedId && relevant(relatedId) ? 0 : 1,
      rank: rank === -1 ? Infinity : rank,
      date: r?.due ?? 0,
      attempts: r?.attempts ?? 0,
    };
  });
  return ranked
    .filter((item) => (mode === 'due' ? item.due : mode === 'mistakes' ? item.mistake : true))
    .sort(
      (a, b) =>
        a.focus - b.focus ||
        a.priority - b.priority ||
        a.date - b.date ||
        a.attempts - b.attempts ||
        a.rank - b.rank,
    )
    .map(({ q }) => q);
}


// Keep the requested practice scope stable across recommended/due/mistakes.
// If an article lacks direct questions, try its stage, then its historical
// period. Never silently present unrelated questions as direct practice.
export function scopedReview(
  state: Pick<LearningState, 'quiz' | 'recentItems' | 'readItems' | 'favorites'>,
  today: number, mode: QuizMode, relatedId?: string, unit?: string, sectionIds?: readonly string[],
) {
  const ranked = planReview(state, today, mode, relatedId, unit, sectionIds);
  if (!relatedId) return { questions: ranked, scope: 'general' as const };
  const eligible = QUIZ_QUESTIONS.filter(q => quizInScope(q, unit, sectionIds));
  const direct = eligible.filter(q => isRelatedQuestion(q, relatedId));
  if (direct.length) return { questions: ranked.filter(q => isRelatedQuestion(q, relatedId)), scope: 'direct' as const };
  const event = findLibraryItem(relatedId);
  if (event?.type !== 'event') return { questions: [], scope: 'none' as const };

  const topic = UNITS.find(u => u.id === unit) ?? UNITS.find(u => u.eventIds.includes(relatedId));
  const stage = topic?.stages.find(s => s.keys.includes(relatedId.slice(6)));
  const stageIds = stage?.keys.map(key => 'event-' + key) ?? [];
  const fromStage = (q: QuizQuestion) => stageIds.some(id => isRelatedQuestion(q, id));
  if (eligible.some(fromStage)) return { questions: ranked.filter(fromStage), scope: 'stage' as const };

  const matches = periods.filter(p => p.events.some(e => e.id === relatedId));
  const period = matches.find(p => p.id === event.laterEraId) ?? matches[0];
  const periodIds = new Set(period?.events.map(e => e.id) ?? []);
  const inPeriod = (q: QuizQuestion) => q.relatedId.startsWith('event-') && periodIds.has(q.relatedId) &&
    (!q.sourceEventIds || q.sourceEventIds.every(id => periodIds.has(id)));
  if (eligible.some(inPeriod)) return { questions: ranked.filter(inPeriod), scope: 'period' as const };
  return { questions: [], scope: 'none' as const };
}

// The details page must use the same rule as the review screen. In particular
// legacy chapter questions with no topic still remain directly reachable.
export function reviewEntry(relatedId: string) {
  const available = QUIZ_QUESTIONS.filter(q => isRelatedQuestion(q, relatedId));
  if (available.length) return { count: available.length, scope: 'direct' as const, topic: undefined };
  const units = UNITS.filter(u => u.eventIds.includes(relatedId));
  for (const unit of units) {
    const plan = scopedReview(DEFAULT_STATE, 0, 'recommended', relatedId, unit.id);
    if (plan.questions.length) return { count: plan.questions.length, scope: plan.scope, topic: unit.id };
  }
  const plan = scopedReview(DEFAULT_STATE, 0, 'recommended', relatedId);
  return { count: plan.questions.length, scope: plan.scope, topic: undefined };
}

export function nextReviewRound(ranked: QuizQuestion[], previous: QuizQuestion[]) {
  const seen = new Set(previous.map(q => q.id));
  const fresh = ranked.filter(q => !seen.has(q.id)).slice(0, ROUND_SIZE);
  return fresh.length ? { questions: fresh, repeated: false } :
    { questions: ranked.slice(0, ROUND_SIZE), repeated: true };
}
