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
  for (const id of recentItems) {
    const unit = unfinished.find(u => u.eventIds.includes(id) || u.chapters.includes(id) || u.leaders.some(slug => 'person-' + slug === id));
    if (unit) return { unit, reason: '继续研读 · 最近访问' };
  }
  const unit = unfinished[0] ?? orderedUnits[0];
  return { unit, reason: !unfinished.length ? '温故知新' : recentItems.length || readItems.length ? '下一阶段 · 尚未完成' : '入门推荐 · 从历史起点开始' };
}
