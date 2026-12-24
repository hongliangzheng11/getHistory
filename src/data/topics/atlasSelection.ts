import { eventYears } from '../eventYears';
import { type TopicFrame } from './atlas';

// For events repeated as background points, these are the editorially selected main frames.
const mainFrames: Record<string, Record<string, string>> = {
  spring: { qihuan: '前681—前651年', 'eastward-move': '前770年', jinwen: '前636—前632年' },
  states: { 'sp-jinf': '前403—前376年' },
};

export function atlasSelection(unitId: string, frames: TopicFrame[], anchor?: string, eventDate?: string) {
  const options = frames.flatMap((frame, index) => {
    const pin = frame.spots.findIndex(([, slug]) => slug === anchor);
    if (pin < 0) return [];
    const event = eventDate && eventYears(eventDate);
    const range = eventYears(frame.date);
    const overlap = event && range ? range[0] <= event[1] && event[0] <= range[1] : undefined;
    const distance = overlap === false && event && range
      ? Math.min(Math.abs(event[0] - range[1]), Math.abs(range[0] - event[1]))
      : 0;
    const preferred = mainFrames[unitId]?.[anchor ?? ''] === frame.date;
    return [{ index, pin, overlap, distance, preferred }];
  });
  options.sort((a,b) => Number(b.preferred) - Number(a.preferred) ||
    Number(b.overlap === true) - Number(a.overlap === true) ||
    Number(a.overlap === false) - Number(b.overlap === false) || a.distance - b.distance);
  const chosen = options[0];
  return { index: chosen?.index ?? 0, pin: chosen?.pin ?? 0, found: !!chosen,
    contemporary: !!chosen && chosen.overlap !== false };
}
