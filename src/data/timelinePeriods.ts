import { westernZhouStages } from './westernZhouDeepening';
import { ERAS_WITH_STORIES } from './encounters';
import { EVENTS, findLibraryItem, type Event, type LibraryItem } from './shiji';
import { chronologicalEvents } from './eventYears';
import { LATER_HISTORY_ERAS } from './timeline';
function uniqueEvents(items: (LibraryItem | undefined)[]) {
  return [...new Map(items.filter((x): x is Event => x?.type === 'event').map(e => [e.id,e])).values()];
}
const westernOrder = new Map(westernZhouStages.flatMap(stage=>stage.keys).map((slug,i)=>['event-'+slug,i]));
const orderEarly=(id:string,events:Event[])=>id==='western-zhou'?[...events].sort((a,b)=>(westernOrder.get(a.id)??Infinity)-(westernOrder.get(b.id)??Infinity)):chronologicalEvents(events);
const laterGroups: Record<string, string> = {
  'han-after-shiji': '秦汉',
  'three-kingdoms': '三国两晋',
  'jin-sixteen': '三国两晋',
  'north-south': '南北朝',
  'sui-tang': '隋唐五代',
  'five-dynasties': '隋唐五代',
  'song-liao-xia-jin': '宋辽夏金',
  'yuan-ming-qing': '元明清',
  'late-qing': '近现代',
  republic: '近现代',
};
export const periods = [
  ...ERAS_WITH_STORIES.map((era) => ({
    ...era,
    filter: era.group === '秦汉' ? '秦汉' : '先秦',
    later: false,
    events: orderEarly(era.id,uniqueEvents([...era.milestones.map(m => findLibraryItem(m.eventId ?? "event-" + m.id)), ...EVENTS.filter(e => e.laterEraId === era.id)])),
  })),
  ...LATER_HISTORY_ERAS.map((era) => ({
    ...era,
    filter: laterGroups[era.id],
    later: true,
    events: chronologicalEvents(uniqueEvents(EVENTS.filter((e) => e.laterEraId === era.id ||
      (era.id === 'five-dynasties' && e.id === 'event-tang-end') ||
      (era.id === 'late-qing' && e.id === 'event-republic-start') ||
      (era.id === 'song-liao-xia-jin' && ['event-yuan-founding', 'event-yashan'].includes(e.id))))),
  })),
];
