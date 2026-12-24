import { eventArticles } from './eventArticles';

type ResumeState = { recentItems: string[]; readItems: string[]; positions: Record<string, number>; adjustedPositions: string[] };
export function readingResume(state: ResumeState, id: string) {
  const saved = state.positions[id];
  const read = state.readItems.includes(id);
  const event = id.startsWith('event-');
  const valid = !read && saved !== undefined && (event ? !!eventArticles[id.slice(6)]?.sections[saved] : true);
  const adjusted = !read && state.adjustedPositions.includes(id);
  return {
    id, valid, adjusted, read,
    label: read ? '回看已读' : valid ? (event ? '接着读第 ' + (saved + 1) + ' 节' : '接着读') :
      adjusted ? '内容已调整 · 重新选择' : state.recentItems.includes(id) ? '回看已浏览' : '开始阅读',
    params: { id, ...(valid ? event ? { section: String(saved) } : { original: '1' } : {}) },
  };
}
export function recentReadingResume(state: ResumeState, eligible: (id: string) => boolean) {
  const candidates = state.recentItems.filter(eligible).map(id => readingResume(state, id));
  return candidates.find(x => x.valid) ?? candidates.find(x => x.adjusted) ??
    candidates.find(x => !x.read) ?? candidates[0];
}
