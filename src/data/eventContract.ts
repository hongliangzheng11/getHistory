// Read-only compatibility layer: stable legacy IDs, no second editorial catalog.
// New entries already flow from the draft registry via EVENTS / periods / UNITS.
import { EVENTS, type Event } from './shiji';
import { periods } from './timelinePeriods';
import { UNITS } from './units';
import { historicalTime, type HistoricalTime } from './eventYears';
import { historicalGranularity, type HistoricalGranularity } from './historicalGranularity';
import { eventArticles } from './eventArticles';
import { articleSourceUrls } from './articleCitations';

export type TopicStageRef = { topicId: string; stageIndex: number; stageTitle: string };
export type EventContract = {
  id: string;
  event: Event;
  time: HistoricalTime;
  level: HistoricalGranularity;
  primaryPeriodId: string;
  periodIds: readonly string[];
  topicStages: readonly TopicStageRef[];
  personIds: readonly string[];
  chapterIds: readonly string[];
  sourceIds: readonly string[];
  sourceRefs: readonly { id: string; label: string }[];
  relatedEventIds: readonly string[];
  sectionRefs: readonly { id: string; index: number; title: string }[];
  article: (typeof eventArticles)[string];
};

const membership = new Map<string, string[]>();
for (const period of periods) for (const event of period.events)
  membership.set(event.id, [...(membership.get(event.id) ?? []), period.id]);
const topicStages = new Map<string, TopicStageRef[]>();
for (const unit of UNITS) unit.stages.forEach((stage, stageIndex) => {
  for (const key of stage.keys) {
    const id = 'event-' + key;
    topicStages.set(id, [...(topicStages.get(id) ?? []), {topicId:unit.id,stageIndex,stageTitle:stage.title}]);
  }
});

export const eventContracts: readonly EventContract[] = EVENTS.map(event => {
  const periodIds = membership.get(event.id) ?? [];
  const primaryPeriodId = event.laterEraId && periodIds.includes(event.laterEraId) ? event.laterEraId : periodIds[0];
  const level = historicalGranularity(event.id);
  const article = eventArticles[event.id.slice(6)];
  if (!primaryPeriodId || !level || !article)
    throw new Error('Invalid event contract: ' + event.id);
  return {
    id:event.id,event,time:historicalTime(event),level,primaryPeriodId,periodIds,
    topicStages:topicStages.get(event.id) ?? [],personIds:event.personIds,chapterIds:event.chapterIds,
    sourceIds:event.sourceIds ?? [],article,
    sourceRefs:articleSourceUrls(event).map((label,index)=>({id:event.id+"/source/"+index,label})),
    relatedEventIds:[...new Set(article.next.map(([,target])=>target))],
    // Slot identifiers are the existing reading-position index. Never renumber or
    // insert before existing sections: append only; migration needed for a reorder.
    sectionRefs:article.sections.map((s,index)=>({id:event.id+'/section/'+index,index,title:s.title})),
  };
});
export const eventContractById: ReadonlyMap<string, EventContract> = new Map(eventContracts.map(row=>[row.id,row]));
export const crossPeriodEventCount = eventContracts.filter(row=>row.periodIds.length>1).length;

// Reuse in CI and new import tooling. An editorial order is not a factual year.
export function validateEventContract(row:EventContract): string[] {
  const errors:string[]=[];
  if(row.id!==row.event.id || !row.id.startsWith('event-')) errors.push('event ID mismatch');
  if(!row.periodIds.includes(row.primaryPeriodId)||new Set(row.periodIds).size!==row.periodIds.length) errors.push('period membership conflict');
  if(!['major','event','reading','overview'].includes(row.level)) errors.push('unknown granularity');
  if(row.time.dateLabel!==row.event.date||!Number.isFinite(row.time.sortKey)) errors.push('date mismatch');
  if(row.time.range && (!Number.isInteger(row.time.range[0])||!Number.isInteger(row.time.range[1])||row.time.range[0]===0||row.time.range[1]===0||row.time.range[0]>row.time.range[1])) errors.push('invalid year range');
  if(row.time.range && ['traditional','undetermined'].includes(row.time.confidence)) errors.push('uncertain date represented as factual range');
  if(row.sectionRefs.length!==row.article.sections.length||row.sectionRefs.some((s,i)=>s.id!==row.id+'/section/'+i||s.index!==i||s.title!==row.article.sections[i]?.title)) errors.push('section identity mismatch');
  const sourceUrls=articleSourceUrls(row.event);
  if(row.sourceRefs.length!==sourceUrls.length || row.sourceRefs.some((ref,i)=>ref.id!==row.id+'/source/'+i||ref.label!==sourceUrls[i])) errors.push('source identity mismatch');
  if(new Set(row.topicStages.map(s=>s.topicId+'/'+s.stageIndex)).size!==row.topicStages.length) errors.push('duplicate topic stage');
  return errors;
}