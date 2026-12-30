import { timelineReadings } from './timelineReadings';
import { eventContracts } from './eventContract';
import { eventYears } from './eventYears';
import { periods } from './timelinePeriods';
import { periodSnapshots, snapshotYears } from './knowledgeSnapshots';

// Continuous coordinates across the BCE/CE boundary. Coordinate 0 is 1 CE.
export const coordinate = (year: number) => year > 0 ? year - 1 : year;
export const calendarYear = (point: number) => point >= 0 ? point + 1 : point;
export const yearLabel = (year: number) => year < 0 ? '前' + -year + '年' : year + '年';

export const firstYear = -3300;
export const lastYear = 1949;
export const scales = [
  { label: '全景', span: 5300, step: 500 },
  { label: '大事', span: 240, step: 50 },
  { label: '逐年', span: 40, step: 10 },
];

export function parseYear(input: string) {
  const match = input.trim().match(/^(?:公元)?(前|-)?([1-9]\d{0,3})年?$/);
  if (!match) return undefined;
  const year = Number(match[2]) * (match[1] ? -1 : 1);
  return year >= firstYear && year <= lastYear ? year : undefined;
}

export type Band = {
  name: string;
  range: string;
  start: number;
  end: number;
  uncertain: boolean;
  note?: string;
};

function band(name: string, range: string, note?: string): Band[] {
  const bounds = eventYears(range.replace(/—约/g, '—'));
  if (!bounds || bounds[0] === bounds[1]) return [];
  return [{ name, range, start: coordinate(bounds[0]), end: coordinate(bounds[1]), uncertain: /约|前后/.test(range), note }];
}

export const periodBands = periods.flatMap(p => band(p.name, p.range, p.note));
// The late Qing reading period repeats the Qing band with a different
// convention for its starting year. Keep the distinction in the note.
export const regimeBands = periods.flatMap(p => 'regimes' in p
  ? p.regimes.filter(r => r.name !== '清朝').flatMap(r => band(r.name, r.range, r.note)) : []);
export const openRegimes = periods.flatMap(p => 'regimes' in p
  ? p.regimes.filter(r => r.range.endsWith('年起')).map(r => ({ ...r, start: eventYears(r.range)![0], end: eventYears(p.range)![1] })) : []);
export const datedEvents = eventContracts.flatMap(row => {
  const range = row.time.range;
  return range ? [{ row, start: coordinate(range[0]), end: coordinate(range[1]) }] : [];
}).sort((a, b) => a.start - b.start || a.end - b.end);
export const undatedEvents = eventContracts.filter(row => !row.time.range);
const snapshots = [...new Set(periods.flatMap(p => periodSnapshots(p.id)))];

export function historyAt(year: number) {
  const point = coordinate(year);
  const matches = (b: { start: number; end: number }) => b.start <= point && b.end >= point;
  return {
    periods: periodBands.filter(matches),
    regimes: regimeBands.filter(matches),
    openRegimes: openRegimes.filter(r => r.start <= year && year <= r.end),
    events: datedEvents.filter(matches).map(d => d.row),
    readings: timelineReadings.filter(reading => reading.years.includes(year)),
    snapshots: snapshots.filter(s => {
      const [a, b] = snapshotYears(s.year)!;
      return a <= year && year <= b;
    }),
  };
}

export function axisWindow(year: number, level: number) {
  const { span, step } = scales[level];
  const center = coordinate(year);
  const start = Math.max(firstYear, Math.min(center - span / 2, coordinate(lastYear) - span));
  const end = start + span;
  const ticks = [];
  for (let tick = Math.ceil(start / step) * step; tick <= end + 1; tick += step) {
    if (tick >= firstYear && tick <= lastYear) ticks.push(tick);
  }
  const visible = datedEvents.filter(d => d.start <= end && d.end >= start && (level === 2 || d.row.level === 'major'));
  return { start, end, ticks, visible, center, span };
}

