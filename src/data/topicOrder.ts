import { UNITS } from './units';
import { eventYears } from './eventYears';

export function unitStart(range: string) {
  const first = range.split('—')[0].trim();
  if (first.startsWith('上古')) return Number.NEGATIVE_INFINITY;
  return eventYears(first)?.[0] ?? Number.POSITIVE_INFINITY;
}
export const orderedUnits = [...UNITS].sort((a,b) => {
  const x = unitStart(a.range), y = unitStart(b.range);
  return x === y ? a.id.localeCompare(b.id) : x - y;
});
type Progress = { recentItems: readonly string[]; readItems: readonly string[] };
export function recommendTopic({recentItems,readItems}: Progress) {
  const completed = new Set(readItems);
  const unfinished = orderedUnits.filter(u => u.eventIds.some(id => !completed.has(id)));
  // Stay with an unfinished recently opened topic; if it is finished, choose the
  // next unfinished topic in chronology, wrapping to earlier gaps when necessary.
  const recentUnit = recentItems.map(id => orderedUnits.find(u => u.eventIds.includes(id) || u.chapters.includes(id) || u.leaders.some(slug => 'person-' + slug === id))).find(Boolean);
  const start = recentUnit ? orderedUnits.indexOf(recentUnit) : 0;
  const following = [...orderedUnits.slice(start), ...orderedUnits.slice(0,start)];
  const unit = following.find(u => unfinished.includes(u)) ?? orderedUnits[0];
  const stage = unit.stages.find(s => s.keys.some(key => !completed.has('event-' + key)));
  const eventId = stage?.keys.map(key => 'event-' + key).find(id => !completed.has(id));
  return { unit, stage, eventId, reason: !unfinished.length ? '阅读已完成 · 温故知新' : recentUnit===unit ? '继续阅读 · 首个未读阶段' : recentItems.length || readItems.length ? '下一专题 · 尚有未读' : '初学推荐 · 从历史起点开始' };
}
