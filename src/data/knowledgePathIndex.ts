import authored from './knowledgePaths.json';
import { eventContracts,eventContractById } from './eventContract';
import { chronologyNeighbors } from './chronology';
import { articleAuditFor } from './contentAudit';

export type KnowledgeRelation='background'|'cause'|'consequence'|'context'|'sequence';
export type ClaimReference={eventId:string;claimId:string};
export type KnowledgeLink={eventId:string;relation:KnowledgeRelation;note:string;claimRefs:ClaimReference[]};
export type AuthoredKnowledgePath={eventId:string;links:KnowledgeLink[]};
export const authoredPaths=authored as AuthoredKnowledgePath[];
const index=new Map(authoredPaths.map(path=>[path.eventId,path.links]));
const majorsByPeriod=new Map<string,string[]>();
const majorsByStage=new Map<string,string[]>();
for(const row of eventContracts.filter(r=>r.level==='major')){
 for(const id of row.periodIds)majorsByPeriod.set(id,[...(majorsByPeriod.get(id)??[]),row.id]);
 for(const stage of row.topicStages){const key=stage.topicId+'/'+stage.stageIndex;majorsByStage.set(key,[...(majorsByStage.get(key)??[]),row.id]);}
}
const rank=(current:string,id:string)=>{
 const a=eventContractById.get(current)?.time.sortKey,b=eventContractById.get(id)?.time.sortKey;
 return a===undefined||b===undefined?Number.MAX_SAFE_INTEGER:Math.abs(a-b);
};
const nearest=(id:string,choices:string[])=>[...new Set(choices)].filter(x=>x!==id).sort((a,b)=>rank(id,a)-rank(id,b))[0];
export function knowledgePathFor(id:string):{major:boolean;links:KnowledgeLink[]}|undefined{
 const row=eventContractById.get(id);if(!row)return undefined;
 if(row.level==='major'){
   const curated=index.get(id);if(curated?.length)return {major:true,links:curated};
   // Fallback from existing editorial links, not an inferred causal relationship.
   const explicit=row.relatedEventIds.filter(target=>target!==id&&eventContractById.has(target))
    .slice(0,3).map(target=>({eventId:target,relation:'context' as const,note:row.article.next.find(x=>x[1]===target)?.[0]??'相关史事；不表示直接因果。',claimRefs:[]}));
   if(explicit.length)return {major:true,links:explicit};
   const old=chronologyNeighbors(id),neighbors=[old?.previous,old?.next].filter(e=>e&&e.id!==id);
   return {major:true,links:neighbors.map(e=>({eventId:e!.id,relation:'sequence',note:'按已有编年阅读；不表示直接因果。',claimRefs:[]}))};
 }
 const direct=nearest(id,row.relatedEventIds.filter(target=>eventContractById.get(target)?.level==='major'));
 if(direct)return {major:false,links:[{eventId:direct,relation:'context',note:'正文关联的重大节点。',claimRefs:[]}]};
 for(const stage of row.topicStages){const major=nearest(id,majorsByStage.get(stage.topicId+'/'+stage.stageIndex)??[]);if(major)return {major:false,links:[{eventId:major,relation:'context',note:'同一专题阶段 · '+stage.stageTitle,claimRefs:[]}]};}
 const major=nearest(id,majorsByPeriod.get(row.primaryPeriodId)??[]);
 if(major)return {major:false,links:[{eventId:major,relation:'context',note:'同一历史时期的重大节点；不表示直接因果。',claimRefs:[]}]};
 return {major:false,links:[]};
}
export function relationLabel(currentId:string,link:KnowledgeLink){
 if(link.relation==='cause')return '起因';
 if(link.relation==='consequence')return '结果与影响';
 if(link.relation==='background')return '历史背景';
 if(link.relation==='context')return '相关史事';
 const a=eventContractById.get(currentId)?.time.range,b=eventContractById.get(link.eventId)?.time.range;
 if(!a||!b)return '编年阅读线索';
 if(b[1]<a[0])return '前序史事（时序）';
 if(b[0]>a[1])return '后续史事（时序）';
 return '时期交叠（时序）';
}
export function claimReadingTarget(ref:ClaimReference){
 const row=eventContractById.get(ref.eventId),claim=articleAuditFor(ref.eventId)?.claims.find(c=>c.id===ref.claimId);
 if(!row||!claim)return undefined;
 const section=row.sectionRefs.find(s=>s.title===claim.sectionTitle);
 return {id:ref.eventId,...(section?{section:String(section.index)}:{})};
}
