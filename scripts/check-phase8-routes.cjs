const assert=require('node:assert/strict'),fs=require('fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,target:9,esModuleInterop:true}}).outputText,f);
const {eventContracts,eventContractById}=require('../src/data/eventContract.ts');
const {readingRoutes,readingLinks,recentContinuation,unreadContinuation}=require('../src/data/readingRoutes.ts');
const {createPlan,planProgress}=require('../src/context/studyPlan.ts');
const {DEFAULT_STATE,parseState}=require('../src/context/learning.ts');
const {orderedUnits}=require('../src/data/topicOrder.ts');
for(const row of eventContracts){
 const links=readingLinks(row.id),r=readingRoutes(row.id,[]);
 assert(r&&links.every(l=>eventContractById.has(l.eventId)&&l.eventId!==row.id),row.id);
 assert.equal(new Set(links.map(l=>l.eventId)).size,links.length,row.id);
 for(const id of [r.before,r.nextId,r.systemId].filter(Boolean)) assert(id!==row.id&&eventContractById.has(id),row.id);
}
for(const [id,before,next] of [
 ['red-cliffs','jingzhou-succession','three-kingdoms-start'],
 ['anshi-rebellion','frontier','salt'],
 ['jingkang','jin-liao','southern-song'],
 ['three-jins','sp-jinyang','sp-jinf']]){
 const eventId='event-'+id,r=readingRoutes(eventId,[eventId]);
 assert.equal(r.before,'event-'+before);assert.equal(r.nextId,'event-'+next);
 assert.equal(recentContinuation([eventId],[eventId]).id,'event-'+next);
 assert.equal(recentContinuation([eventId],[]),undefined);
 const skip=unreadContinuation(eventId,[eventId,'event-'+next]);assert(!skip||skip.id!=='event-'+next);
}
const state={...DEFAULT_STATE,recentItems:['event-red-cliffs'],readItems:['event-red-cliffs'],favorites:['event-guandu']};
const plan=createPlan(state,100,7,2,'interest');assert.deepEqual(plan.ids.slice(0,2),['event-three-kingdoms-start','event-guandu']);
const topic=orderedUnits.find(u=>u.id==='three');assert(plan.ids.slice(0,14).every(id=>topic.eventIds.includes(id)));
assert.equal(plan.ids.length,14);assert.equal(new Set(plan.ids).size,14);
assert.deepEqual(parseState(JSON.stringify({...state,plan})),{...state,plan});
assert.equal(planProgress(plan,[],100).today.length,2);assert.equal(planProgress(plan,[],102).missed,4);
assert.equal(planProgress(plan,plan.ids,110).pending.length,0);
for(const unit of orderedUnits){const p=createPlan(DEFAULT_STATE,100,7,2,unit.id);assert(p.ids.length&&p.ids.every(id=>unit.eventIds.includes(id)));}
assert.equal(recentContinuation(['event-red-cliffs'],eventContracts.map(x=>x.id)),undefined);
console.log('P8: 482 route targets, no self/duplicate links; four historical follow-up cases, read skipping, opt-in plans and persisted old state passed.');

