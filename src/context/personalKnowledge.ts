import type { LearningState } from './learning';
import { eventContractById } from '../data/eventContract';

export function validTimelineName(name: string) {
  return !!name && name === name.trim() && name.length <= 40 &&
    !['__proto__','prototype','constructor'].includes(name) &&
    !Object.prototype.hasOwnProperty.call(Object.prototype,name) &&
    !/[\u0000-\u001f\u007f]/.test(name);
}
const own = (o: object, key: string) => Object.prototype.hasOwnProperty.call(o,key);

export function setTimelineMembership(state: LearningState, name: string, eventId: string, include: boolean): LearningState {
  if (!validTimelineName(name) || !eventId.startsWith('event-') || (include && !eventContractById.has(eventId))) return state;
  const timelines = state.timelines ?? {};
  const current = own(timelines,name) ? timelines[name] : [];
  if ((!include && !own(timelines,name)) || current.includes(eventId) === include) return state;
  const next = include ? [...current, eventId] : current.filter(id => id !== eventId);
  // An empty named collection is a valid personal object, not an implicit delete.
  return {...state, timelines:{...timelines,[name]:next}};
}

export function renameTimeline(state: LearningState, oldName: string, newName: string): LearningState {
  const timelines = state.timelines ?? {};
  if (!validTimelineName(newName) || !own(timelines,oldName) || own(timelines,newName)) return state;
  return {...state, timelines:Object.fromEntries(Object.entries(timelines).map(([name,ids])=>[name===oldName?newName:name,ids]))};
}

export function deleteTimeline(state: LearningState, name: string): LearningState {
  const timelines = state.timelines ?? {};
  if (!own(timelines,name)) return state;
  // Only the named collection is removed. Never remove notes, bookmarks or learning records.
  return {...state, timelines:Object.fromEntries(Object.entries(timelines).filter(([key])=>key!==name))};
}

