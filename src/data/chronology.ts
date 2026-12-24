import { periods } from './timelinePeriods';

import { eventContractById } from './eventContract';

export const chronologicalPath = periods.flatMap(period =>
  period.events.filter(event => eventContractById.get(event.id)?.primaryPeriodId === period.id).map(event => ({event, periodId:period.id, periodName:period.name}))).sort((a,b)=>(eventContractById.get(a.event.id)?.time.sortKey??0)-(eventContractById.get(b.event.id)?.time.sortKey??0));
const indexes = new Map(chronologicalPath.map((entry,index)=>[entry.event.id,index]));
export function chronologyNeighbors(id:string) {
  const index=indexes.get(id);
  if(index===undefined) return undefined;
  const here=chronologicalPath[index];
  let previous:typeof here['event']|undefined,next:typeof here['event']|undefined;
  for(let i=index-1;i>=0;i--) if(eventContractById.get(chronologicalPath[i].event.id)?.level==='major'){previous=chronologicalPath[i].event;break;}
  for(let i=index+1;i<chronologicalPath.length;i++) if(eventContractById.get(chronologicalPath[i].event.id)?.level==='major'){next=chronologicalPath[i].event;break;}
  return {...here,previous,next,relatedPeriods:(eventContractById.get(id)?.periodIds??[]).filter(p=>p!==here.periodId)};
}
