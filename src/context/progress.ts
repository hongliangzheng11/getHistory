import { QUIZ_QUESTIONS, masteryEventId } from '../data/quiz';
import { eventContracts } from '../data/eventContract';
import type { LearningState } from './learning';
import { practiceFor } from '../data/connectionPractice';

type ProgressState = Pick<LearningState, 'recentItems' | 'readItems' | 'quiz' | 'recall'>;
const directQuestions = new Map<string, string[]>();
for (const question of QUIZ_QUESTIONS) {
  const id=masteryEventId(question);
  if(!id)continue;
  const group=directQuestions.get(id)??[];
  group.push(question.id);
  directQuestions.set(id,group);
}
export const masteryQuestionIds = (id:string): readonly string[] => directQuestions.get(id)??[];
export const eventMemberships = new Map(eventContracts.map(row=>[row.id,row.periodIds]));
export const uniqueEventIds = eventContracts.map(row=>row.id);
export const periodMembershipCount = eventContracts.reduce((n,row) => n + row.periodIds.length, 0);
export const sharedEventIds = eventContracts.filter(row=>row.periodIds.length>1).map(row=>row.id);
export function progressIndex(state: ProgressState, today: number) {
  const recent = new Set(state.recentItems), read = new Set(state.readItems);
  function status(id: string) {
    const questions = directQuestions.get(id) ?? [];
    const direct = questions.map(q => state.quiz[q]);
    const extra = practiceFor(id).map(q => state.quiz[q.id]);
    const records = [...direct, ...extra];
    const correct = (r: typeof records[number]) => r?.lastCorrect && r.stage >= 2;
    const mastered = read.has(id) && direct.length > 0 && direct.every(correct) &&
      (direct.length > 1 || extra.some(r => r?.lastCorrect)) && records.every(r => !r || r.lastCorrect);
    return {
      browsed: recent.has(id),
      read: read.has(id),
      testable: !!questions.length,
      attempted: records.some(Boolean),
      mastered,
      retained: mastered && direct.every(r => r.stage >= 4) && questions.every(q => state.recall?.['30/' + q]?.correct === true) && (direct.length > 1 || extra.some(correct)),
      due: records.some(r => r && r.due <= today),
    };
  }
  function counts(ids: readonly string[]) {
    const unique = [...new Set(ids)];
    const result = { total: unique.length, browsed: 0, read: 0, testable: 0, attempted: 0, mastered: 0, due: 0 };
    for (const id of unique) {
      const s = status(id);
      for (const key of ['browsed','read','testable','attempted','mastered','due'] as const) result[key] += Number(s[key]);
    }
    return result;
  }
  function milestones(ids: readonly string[]) {
    const result = {
      facts: { done:0, total:0 }, chronology: { done:0, total:0 },
      links: { done:0, total:0 }, delayed: { done:0, total:0 },
    };
    for (const id of new Set(ids)) {
      const direct = directQuestions.get(id) ?? [];
      const extra = practiceFor(id);
      const confirmed = (questionId:string) => {
        const record = state.quiz[questionId];
        return !!record?.lastCorrect && record.stage >= 2;
      };
      if (direct.length) {
        result.facts.total++;
        result.facts.done += Number(direct.every(confirmed));
        result.delayed.total++;
        result.delayed.done += Number(status(id).retained);
      }
      const chronology = extra.filter(q => q.skill === '时间排序');
      const links = extra.filter(q => ['同期判断','因果分析','地图定位'].includes(q.skill));
      for (const [category, group] of [[result.chronology,chronology],[result.links,links]] as const) {
        if (!group.length) continue;
        category.total++;
        category.done += Number(group.every(q => confirmed(q.id)));
      }
    }
    return result;
  }
  return { status, counts, milestones };
}
export type ProgressCounts = ReturnType<ReturnType<typeof progressIndex>['counts']>;

export function weakArticleRecommendations(state:ProgressState,today:number,limit=3) {
  const recommendations: {eventId:string;questionId:string;reason:'mistake'|'due';due:number}[]=[];
  for(const [eventId,direct] of directQuestions){
    const questionIds = [...direct, ...practiceFor(eventId).map(q => q.id)];
    const wrong=questionIds.filter(id=>state.quiz[id]&&!state.quiz[id].lastCorrect).sort((a,b)=>state.quiz[a].due-state.quiz[b].due);
    const due=questionIds.filter(id=>state.quiz[id]&&state.quiz[id].due<=today).sort((a,b)=>state.quiz[a].due-state.quiz[b].due);
    const selected=wrong[0]??due[0];
    if(selected)recommendations.push({eventId,questionId:selected,reason:wrong.length?'mistake':'due',due:state.quiz[selected].due});
  }
  return recommendations.sort((a,b)=>Number(b.reason==='mistake')-Number(a.reason==='mistake')||a.due-b.due).slice(0,limit);
}
