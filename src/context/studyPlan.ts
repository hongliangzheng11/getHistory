import type { LearningState } from './learning';
import { eventContractById } from '../data/eventContract';
import { orderedUnits } from '../data/topicOrder';
import { chronologicalPath } from '../data/chronology';
import { unreadContinuation } from '../data/readingRoutes';

export type StudyPlan = { start: number; duration: number; daily: number; topic: string; ids: string[] };

export function createPlan(state: LearningState, start: number, duration: number, daily: number, topic: string): StudyPlan {
  const read = new Set(state.readItems);
  const unit = orderedUnits.find(u => u.id === topic);
  const path = unit?.eventIds ?? chronologicalPath.map(r => r.event.id);
  const recent = state.recentItems.find(id => path.includes(id));
  const follow = recent ? unreadContinuation(recent, state.readItems)?.id : undefined;
  const recentTopic = recent ? orderedUnits.find(u => u.eventIds.includes(recent)) : undefined;
  const recentUnit = recentTopic?.eventIds ?? [];
  const offset = recent ? recentUnit.indexOf(recent) : -1;
  // Interest plans start with current reading and saved examples, then continue
  // their own topic before filling gaps in the wider chronological catalogue.
  const priority = topic === 'interest' ? [recent, follow, ...state.favorites.slice().reverse(),
    ...recentUnit.slice(Math.max(0, offset + 1)), ...recentUnit.slice(0, Math.max(0, offset + 1))] : [];
  const ids = [...new Set([...priority, ...path])].filter((id): id is string => !!id && eventContractById.has(id) && !read.has(id));
  return { start, duration, daily, topic, ids: ids.slice(0, duration * daily) };
}

export function planProgress(plan: StudyPlan, readItems: readonly string[], today: number) {
  const read = new Set(readItems);
  const pending = plan.ids.filter(id => !read.has(id));
  const complete = plan.ids.length - pending.length;
  const elapsed = Math.max(0, today - plan.start + 1);
  const target = Math.min(plan.ids.length, elapsed * plan.daily);
  const remaining = Math.max(0, target - complete);
  return {
    complete, remaining, elapsed, pending,
    today: pending.slice(0, Math.min(plan.daily, remaining)),
    missed: Math.max(0, remaining - plan.daily),
  };
}

