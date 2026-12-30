import { eventYears } from './eventYears';
import { topicFrames, type TopicFrame } from './topics/atlas';
import { eventContractById } from './eventContract';

type FrameEntry = { topic: string; frame: TopicFrame; start: number; end: number };
const frames: FrameEntry[] = [];
for (const [topic, series] of Object.entries(topicFrames)) {
  for (const frame of series) {
    // Some Tang maps distinguish several scenes in one year by a suffix.
    const range = eventYears(frame.date) ?? eventYears(frame.date.match(/^\d{3,4}年/)?.[0] ?? '');
    if (range) frames.push({ topic, frame, start: range[0], end: range[1] });
  }
}

// Reuse existing place coordinates and article anchors. These individual
// views distinguish the dated milestones inside the 220–229 overview.
const milestones: TopicFrame[] = [
  { date: '184年', title: '黄巾起义与东汉朝廷', note: '洛阳是东汉朝廷调兵应对起事的中心。图中只标示都城位置。', spots: [
    ['洛阳', 'yellow-turban', '巨鹿、颍川、南阳等地发生战事，朝廷从洛阳调集军队。'],
  ] },
  { date: '220年', title: '曹丕代汉', note: '汉魏交替后，刘备与孙权尚未称帝。', spots: [
    ['洛阳', 'three-kingdoms-start', '曹丕接受禅位，曹魏以洛阳为都。'],
  ] },
  { date: '221年', title: '刘备称帝与孙权受封', note: '刘备在成都即位，孙权受封吴王。', spots: [
    ['成都', 'three-kingdoms-start', '刘备在成都称帝，改元章武。'],
    ['武昌', 'three-kingdoms-start', '孙权在武昌经营政权，此时尚未称帝。'],
  ] },
  { date: '229年', title: '孙权称帝与迁都', note: '孙权在武昌称帝，同年秋迁都建业。', spots: [
    ['武昌', 'me-wu-capital', '今湖北鄂州一带，孙权在这里称帝。'],
    ['建业', 'me-wu-capital', '今江苏南京一带，孙权于当年秋季迁都至此。'],
  ] },
];
for (const frame of milestones) {
  const year = eventYears(frame.date)![0];
  frames.push({ topic: 'three', frame, start: year, end: year });
}

export const mapYears = [...new Set(frames.map(row => row.start))].sort((a,b) => a - b);
export function mapsAt(year: number) {
  const focus = year === 200 ? 'guandu' : year === 280 ? 'jin-unification' : '';
  const priority = (row: FrameEntry) => Number(row.frame.spots.some(([, slug]) => slug === focus));
  return frames.filter(row => row.start <= year && year <= row.end)
    .sort((a,b) => priority(b) - priority(a) || (a.end - a.start) - (b.end - b.start) || b.start - a.start);
}
export function mapFocus(frame: TopicFrame, year: number) {
  if (year === 208 && frame.spots.some(([place]) => place === '赤壁')) return frame.spots.findIndex(([place]) => place === '赤壁');
  const index = frame.spots.findIndex(([, slug]) => {
    const date = eventContractById.get('event-' + slug)?.time.range;
    return date && date[0] <= year && year <= date[1];
  });
  return Math.max(0, index);
}
