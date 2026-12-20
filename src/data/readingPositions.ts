import { eventArticles } from './eventArticles';

// Headings from the 0.8.0 articles before the modern-history expansion.
// Older snapshots only recorded an index, so resolve these against that edition.
const legacyModernHeadings: Record<string, string[]> = {
  "event-may-fourth": [
    "山东问题为何激起抗议",
    "5月4日到更大范围",
    "直接结果与持续影响"
  ],
  "event-northern-campaign": [
    "北伐为什么从广东开始",
    "前线怎样推进",
    "1927年的分裂",
    "北京易手与东北易帜"
  ],
  "event-mukden": [
    "关东军为何选择东北",
    "9月18日夜发生了什么",
    "为什么影响远超沈阳",
    "1931与1937的关系"
  ],
  "event-war-resistance": [
    "1937年之前已经发生什么",
    "两个战场怎样并存",
    "为什么战争持续八年",
    "1945年与战后"
  ],
  "event-victory": [
    "胜利怎样到来",
    "三个关键日期",
    "战后首先面对什么"
  ],
  "event-civil-war": [
    "胜利后为何不能立即和平",
    "战事怎样扩大",
    "1948—1949年的转折",
    "1949年之后的边界"
  ],
  "event-prc-founding": [
    "新政府怎样筹备",
    "10月1日发生了什么",
    "时间线到这里意味着什么"
  ]
};

export function eventHeading(id: string, index: number): string | undefined {
  return id.startsWith('event-') ? eventArticles[id.slice(6)]?.sections[index]?.title : undefined;
}

export function migrateEventHeadings(positions: Record<string, number>, headings: Record<string, string>) {
  let result = headings;
  for (const [id, index] of Object.entries(positions)) {
    if (!id.startsWith('event-') || headings[id]) continue;
    const legacy = legacyModernHeadings[id];
    const title = legacy ? legacy[index] : eventHeading(id, index);
    if (title) result = { ...result, [id]: title };
  }
  return result;
}

export function resolveEventPosition(sections: readonly { title: string }[], saved: number, heading?: string) {
  if (heading !== undefined) {
    const index = sections.findIndex(section => section.title === heading);
    return index >= 0 ? index : undefined;
  }
  return sections[saved] ? saved : undefined;
}

// Expose only valid positions to reader links, while keeping the original record.
export function readingPositions(positions: Record<string, number>, headings: Record<string, string>) {
  const resolved = { ...positions };
  const adjusted: string[] = [];
  for (const [id, index] of Object.entries(positions)) {
    if (!id.startsWith('event-')) continue;
    const sections = eventArticles[id.slice(6)]?.sections ?? [];
    const match = resolveEventPosition(sections, index, headings[id]);
    if (match !== undefined) resolved[id] = match;
    else {
      delete resolved[id];
      adjusted.push(id);
    }
  }
  return { positions: resolved, adjustedPositions: adjusted };
}
