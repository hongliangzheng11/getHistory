import { allEraDrafts, periodUnit } from './eraExpansion';
import { historicalTime } from './eventYears';
import type { TopicFrame } from './topics/atlas';

export const allEraMapFrames = allEraDrafts.flatMap(d=>{
  if(!d.mapPlace) return [];
  const {place,coordinate,note,sourceId}=d.mapPlace;
  if(!d.sources.some(s=>s.id===sourceId)) throw new Error('Unlinked map source '+d.id);
  const topic=periodUnit[d.period], year=historicalTime({id:'event-'+d.id,date:d.date}).sortKey;
  const date=d.date+' · '+d.title;
  const y=year??Number.POSITIVE_INFINITY;
  const phase=topic==='states'?(y<-350?0:y<-278?1:2)
    :topic==='han'?(y<-100?0:y<25?1:2)
    :topic==='chu'?(y<-207?0:y<-205?1:2)
    :topic==='tang'? [604,618,627,649,705,742,755,763,805,820,859].filter(x=>y>=x).length
    :topic==='modern'?(y<1931?0:y<1945?1:2)
    :topic==='qing'?(y<1861?0:y<1900?1:2)
    :topic==='empire'?(y<1405?0:y<1616?1:y<1685?2:3)
    :topic==='division'?(y<311?0:y<420?1:2)
    :topic==='song'?(y<963?0:y<1115?1:2)
    :topic==='three'?(y<220?0:y<265?1:2):0;
  const frame:TopicFrame={date,title:d.title,note,spots:[[place,d.id,note]]};
  return [{topic,phase,frame,place,coordinate,sourceId}];
});
export function expansionMapPhase(topic:string,date:string):number|undefined {
  return allEraMapFrames.find(m=>m.topic===topic&&m.frame.date===date)?.phase;
}
