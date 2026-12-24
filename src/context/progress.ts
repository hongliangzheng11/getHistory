import { QUIZ_QUESTIONS } from '../data/quiz';
import { eventContracts } from '../data/eventContract';
import type { LearningState } from './learning';

type ProgressState = Pick<LearningState, 'recentItems' | 'readItems' | 'quiz'>;
const directQuestions = new Map<string, string[]>();
for (const question of QUIZ_QUESTIONS) {
  // Only primary article evidence counts, not stage fallback or ordering of several events.
  if (!question.relatedId.startsWith('event-') || (question.sourceEventIds?.length ?? 0) > 1) continue;
  const group = directQuestions.get(question.relatedId) ?? [];
  group.push(question.id);
  directQuestions.set(question.relatedId, group);
}
export const eventMemberships = new Map(eventContracts.map(row=>[row.id,row.periodIds]));
export const uniqueEventIds = eventContracts.map(row=>row.id);
export const periodMembershipCount = eventContracts.reduce((n,row) => n + row.periodIds.length, 0);
export const sharedEventIds = eventContracts.filter(row=>row.periodIds.length>1).map(row=>row.id);
export function progressIndex(state: ProgressState, today: number) {
  const recent = new Set(state.recentItems), read = new Set(state.readItems);
  function status(id: string) {
    const questions = directQuestions.get(id) ?? [];
    const records = questions.map(q => state.quiz[q]);
    return {
      browsed: recent.has(id),
      read: read.has(id),
      testable: !!questions.length,
      mastered: !!questions.length && records.every(r => r?.lastCorrect && r.stage >= 2),
      due: records.some(r => r && r.due <= today),
    };
  }
  function counts(ids: readonly string[]) {
    const unique = [...new Set(ids)];
    const result = { total: unique.length, browsed: 0, read: 0, testable: 0, mastered: 0, due: 0 };
    for (const id of unique) {
      const s = status(id);
      for (const key of ['browsed','read','testable','mastered','due'] as const) result[key] += Number(s[key]);
    }
    return result;
  }
  return { status, counts };
}
export type ProgressCounts = ReturnType<ReturnType<typeof progressIndex>['counts']>;
