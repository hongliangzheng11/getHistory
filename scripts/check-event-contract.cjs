const fs=require('node:fs'),ts=require('typescript'),assert=require('node:assert/strict');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,esModuleInterop:true}}).outputText,f);
const {EVENTS,LIBRARY}=require('../src/data/shiji.ts');
const {eventContracts,eventContractById,crossPeriodEventCount,validateEventContract}=require('../src/data/eventContract.ts');
const {periods}=require('../src/data/timelinePeriods.ts');
const {UNITS}=require('../src/data/units.ts');
const {articleCitations}=require('../src/data/articleCitations.ts');
const {rootReviewedArticleEvidence}=require('../src/data/reviewedArticleEvidenceAuditRoot.ts');
const known=new Map(LIBRARY.map(x=>[x.id,x]));
assert.equal(eventContractById.size,EVENTS.length);
assert.equal(eventContractById.size,482);
assert.equal(crossPeriodEventCount,4);
assert.equal(eventContracts.reduce((sum,x)=>sum+x.periodIds.length,0),486);
assert.equal(eventContracts.reduce((sum,x)=>sum+x.sectionRefs.length,0),2879);
assert.equal(eventContracts.reduce((sum,x)=>sum+x.sourceRefs.length,0),2059+Object.values(rootReviewedArticleEvidence).flat().filter(x=>x.additional).length);
assert.equal(eventContractById.get('event-ae-siku').sourceRefs.length,3);
for(const row of eventContracts){
  assert.deepEqual(validateEventContract(row),[],row.id);
  assert.ok(row.topicStages.length,row.id);
  assert.deepEqual(row.sourceRefs.map(r=>r.label),articleCitations(row.event).map(c=>c.url),row.id);
  for(const id of row.personIds)assert.equal(known.get(id)?.type,'person');
  for(const id of row.chapterIds)assert.equal(known.get(id)?.type,'chapter');
  for(const id of row.relatedEventIds)assert.equal(known.get(id)?.type,'event');
  for(const id of row.periodIds)assert.ok(periods.find(p=>p.id===id)?.events.some(e=>e.id===row.id));
  for(const t of row.topicStages)assert.ok(UNITS.find(u=>u.id===t.topicId)?.stages[t.stageIndex]?.keys.includes(row.id.slice(6)));
}
const example=eventContracts[0];
for(const invalid of [
  {...example,primaryPeriodId:'nonexistent'}, {...example,level:'unknown'},
  {...example,time:{...example.time,range:[2,1]}}, {...example,time:{...example.time,range:[0,2]}},
  {...example,sectionRefs:[]},{...example,sourceRefs:[]}, {...example,id:'fake'}, {...example,topicStages:[example.topicStages[0],example.topicStages[0]]}
])assert.ok(validateEventContract(invalid).length);
console.log('Event contract: 482 stable events, 486 memberships, 4 cross-period events, 2879 stable reading slots; associations and negative cases passed.');