import { intervals, pilots } from '../data/pilot';
import type { LearningState } from './learning';
import { MAX_CALENDAR_DAY } from './learningValidation';

export type PilotRound = { day: number; answers: number[] };
export type PilotLog = Record<string, PilotRound[]>;

export function nextStage(rounds: PilotRound[]) {
  const last = rounds.at(-1);
  return last && last.answers.length < 3 ? rounds.length - 1 : rounds.length;
}
export function availableDay(rounds: PilotRound[], stage: number) {
  if (!Number.isInteger(stage) || stage < 0 || stage >= intervals.length) return Infinity;
  if (stage === 0) return 0;
  const base = rounds[stage === 1 ? 0 : 1];
  return base?.answers.length === 3 ? base.day + intervals[stage] : Infinity;
}
export function score(round: PilotRound) {
  return round.answers.filter(choice => choice === 0).length;
}

export function recordPilot(state: LearningState, id: string, stage: number, index: number, choice: number, day: number): LearningState {
  const pilot = pilots.find(p => p.id === id);
  const rounds = state.pilot?.[id] ?? [];
  if (!pilot || !pilot.forms[stage] || stage !== nextStage(rounds) || ![0,1,2].includes(choice) ||
    !Number.isSafeInteger(day) || day < 0 || day > MAX_CALENDAR_DAY || !Number.isInteger(index) || index < 0 || index >= 3) return state;
  const current = rounds[stage];
  if ((current?.answers.length ?? 0) !== index || day < availableDay(rounds, stage) || day < (current?.day ?? 0)) return state;
  const updated = { day, answers: [...(current?.answers ?? []), choice] };
  return { ...state, pilot: { ...state.pilot, [id]: [...rounds.slice(0,stage), updated] } };
}

// Only extend a compatible history. An import from a different run must
// never replace a local baseline or splice unrelated results together.
export function mergePilot(local: PilotLog, incoming: PilotLog) {
  const merged = { ...local };
  for (const [id, rows] of Object.entries(incoming)) {
    const current = local[id] ?? [];
    if (current.every((round,i) => rows[i] && round.day <= rows[i].day &&
      round.answers.every((choice,j) => rows[i].answers[j] === choice) &&
      (round.answers.length !== 3 || round.day === rows[i].day))) merged[id] = rows;
  }
  return merged;
}
