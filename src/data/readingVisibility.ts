import { type Event, type Person } from './shiji';
import { eventArticles } from './eventArticles';
import { springById } from './spring';

// Keep reader visibility and search indexing aligned.
export function visibleReadingNote(item: Event | Person) {
  const key = item.type === 'event' ? item.id.slice(6) : '';
  const note = item.readingNote;
  if (!note || eventArticles[key]?.outlineOnly || key === 'anshi-rebellion' ||
      springById.has(item.id) || /对读|下方|史料线索|相关记载见|资料|参考/.test(note)) return undefined;
  return note;
}
