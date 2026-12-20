// 日期标签原样展示。只索引明确的公历边界及有终点的年代范围。
export function eventYears(date: string): readonly [number, number] | undefined {
  const value = date.replace(/\s/g, '');
  const converted = value.match(/[（(]((?:公历|公元)[^）)]+)[）)]/);
  const parts = converted ? [converted[1]] : value.replace(/[（(][^）)]*[）)]/g, '').split('·');
  for (const part of parts) {
    // Remove calendar detail from each end before matching the year range.
    const years = part.replace(/年\d{1,2}(?:[—至]\d{1,2})?月(?:\d{1,2}日)?/g, '年');
    const decade = years.match(/^(\d{3}0)年代[—至](\d{4})年$/);
    if (decade && Number(decade[2]) >= Number(decade[1]) + 9)
      return [Number(decade[1]), Number(decade[2])]; // approximate beginning; the label retains its precision
    const match = years.match(
      /^约?(?:公元|公历)?(前)?([1-9]\d{0,3})(?:年(?:初|末|起|前后)?)?(?:[—至](公元前?|前)?([1-9]\d{0,3})(?:年[初末]?)?)?$/,
    );
    if (!match) continue;
    const [, before, first, secondEra, last] = match;
    const start = before ? -Number(first) : Number(first);
    const lastBefore = secondEra ? secondEra.endsWith('前') : before;
    const end = last ? Number(last) * (lastBefore ? -1 : 1) : start;
    if (end >= start) return [start, end];
  }
}

// Sort dated entries by the starting year. Keep undated entries in their editorial slots;
// ties retain the established reading order.
export function chronologicalEvents<T extends { date: string }>(entries: T[]): T[] {
  const dated = entries
    .flatMap(entry => {
      const years = eventYears(entry.date);
      return years ? [{ entry, start: years[0] }] : [];
    })
    .sort((a, b) => a.start - b.start);
  let index = 0;
  return entries.map(entry => eventYears(entry.date) ? dated[index++].entry : entry);
}
