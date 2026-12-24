import { periods } from './timelinePeriods';
import { historicalGranularity } from './historicalGranularity';
import type { Event } from './shiji';

const memberships = new Map<string, string[]>();
for (const period of periods) {
  for (const event of period.events) memberships.set(event.id, [...(memberships.get(event.id) ?? []), period.id]);
}
// A cross-period link is a second reading entry, not a second historical event.
// Prefer the catalog's primary period when available; otherwise keep the first.
const primary = (event: Event) => {
  const ids = memberships.get(event.id) ?? [];
  return event.laterEraId && ids.includes(event.laterEraId) ? event.laterEraId : ids[0];
};
export const chronologicalPath = periods.flatMap(period =>
  period.events.filter(event => primary(event) === period.id).map(event => ({event, periodId:period.id, periodName:period.name})));
const indexes = new Map(chronologicalPath.map((entry,index)=>[entry.event.id,index]));
export function chronologyNeighbors(id:string) {
  const index=indexes.get(id);
  if(index===undefined) return undefined;
  const here=chronologicalPath[index];
  let previous:typeof here['event']|undefined,next:typeof here['event']|undefined;
  for(let i=index-1;i>=0;i--) if(historicalGranularity(chronologicalPath[i].event.id)==='major'){previous=chronologicalPath[i].event;break;}
  for(let i=index+1;i<chronologicalPath.length;i++) if(historicalGranularity(chronologicalPath[i].event.id)==='major'){next=chronologicalPath[i].event;break;}
  return {...here,previous,next,relatedPeriods:(memberships.get(id)??[]).filter(p=>p!==here.periodId)};
}
