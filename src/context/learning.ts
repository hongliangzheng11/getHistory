import { QUIZ_QUESTIONS, quizUnit, isRelatedQuestion, type QuizQuestion } from '../data/quiz';
import { connectionQuestions } from '../data/connectionPractice';
import { UNITS } from '../data/units';
import { periods } from '../data/timelinePeriods';
import { findLibraryItem } from '../data/shiji';
import { decodeLearningState, MAX_QUIZ_ATTEMPTS, MAX_CALENDAR_DAY } from './learningValidation';

export const STORAGE_KEY = 'visual-shiji.learning-state.v2';
export const LEGACY_KEY = 'visual-shiji.learning-state.v1';
export const ROUND_SIZE = 3;
const INTERVALS = [1, 3, 7, 14, 30];
export { MAX_QUIZ_ATTEMPTS, MAX_CALENDAR_DAY } from './learningValidation';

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
  pilot?: import('./pilotState').PilotLog;
  plan?: import('./studyPlan').StudyPlan;
  recall?: Record<string, { day: number; correct: boolean }>;
  notes?: Record<string, string>;
  timelines?: Record<string, string[]>;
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
export function parseLocalState(raw: string, legacy = false) {
  return decodeLearningState(JSON.parse(raw),legacy?'legacy':'local');
}
export function parseState(raw: string, legacy = false): LearningState {
  const result = parseLocalState(raw,legacy);
  if (result.isolated) throw new Error('Invalid learning state; recovery required');
  return result.state;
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
  const next = { ...state, quiz: { ...state.quiz, [id]: result }, lastRound: round ?? state.lastRound };
  // Only count a delayed attempt after a correct answer. An early retry
  // resets the observed interval, even when the due date stays unchanged.
  const gap = previous?.lastCorrect ? day - previous.day : 0;
  if (gap >= 7) {
    const key = (gap >= 30 ? '30/' : '7/') + id;
    next.recall = { ...state.recall, [key]: { day, correct } };
  }
  return next;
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
  // New connection exercises have an explicit entry. Once attempted, they
  // participate in the same due and mistake queues as the original deck.
  const active = connectionQuestions.filter(q => quiz[q.id]);
  const ranked = [...QUIZ_QUESTIONS, ...active].filter(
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
