const assert=require('node:assert/strict');
const fs=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,esModuleInterop:true}}).outputText,f);
const {DEFAULT_STATE, recordAnswer}=require('../src/context/learning.ts');
const {progressIndex,uniqueEventIds,eventMemberships,periodMembershipCount,sharedEventIds,masteryQuestionIds}=require('../src/context/progress.ts');
const {periods}=require('../src/data/timelinePeriods.ts');
const {granularityCounts}=require('../src/data/historicalGranularity.ts');
const {recommendTopic,orderedUnits}=require('../src/data/topicOrder.ts');
const {QUIZ_QUESTIONS,masteryEventId}=require('../src/data/quiz.ts');
assert.equal(uniqueEventIds.length,482);
assert.equal(periodMembershipCount,486);
assert.equal(sharedEventIds.length,4);
for(const pair of [['event-shang-start','event-xia-end'],['event-zhou-start','event-shang-end']]){
 assert(pair.every(id=>uniqueEventIds.includes(id)));
 const one={...DEFAULT_STATE,readItems:[pair[0]]};
 assert.equal(progressIndex(one,20000).counts(pair).total,2,'different perspectives remain independent articles');
 assert.equal(progressIndex(one,20000).counts(pair).read,1);
 assert.equal(progressIndex(one,20000).status(pair[1]).read,false);
}
for(const id of sharedEventIds)assert.equal(progressIndex(DEFAULT_STATE,20000).counts([id,id]).total,1,'same ID across periods counted once');

assert.equal(periods.length,19);
for(const p of periods) {
 const ids=p.events.map(e=>e.id), counts=granularityCounts(ids);
 assert.equal(Object.values(counts).reduce((a,b)=>a+b,0),ids.length);
 for(const id of ids)assert(eventMemberships.get(id).includes(p.id));
}
const groups=new Map();
for(const q of QUIZ_QUESTIONS){const id=masteryEventId(q);if(id)groups.set(id,[...(groups.get(id)??[]),q.id]);}
const mapped={
 'event-chen-she':['dazexiang','zhangchu'], 'event-entry':['ziying','xiaohe-archives','bashang'],
 'event-hongmen':['hongmen-warning','hongmen-apology','hongmen-jade'], 'event-westward':['han-fief','zhangliang-counsel','hanxin-recommendation'],
 'event-gaixia':['gaixia-song','wujiang'],
};
let mappedCount=0;
for(const [id,ids] of Object.entries(mapped)){
 assert.ok(progressIndex(DEFAULT_STATE,20000).status(id).testable);
 for(const qid of ids){
  const q=QUIZ_QUESTIONS.find(x=>x.id===qid);assert.ok(q);assert.equal(masteryEventId(q),id);assert.ok(masteryQuestionIds(id).includes(qid));mappedCount++;
 }
 let state={...DEFAULT_STATE,readItems:[id]};
 for(const qid of masteryQuestionIds(id)){state=recordAnswer(state,qid,true,19999);state=recordAnswer(state,qid,true,20000);}
 assert.ok(progressIndex(state,20000).status(id).mastered);
 state=recordAnswer(state,ids[0],false,20000);assert.ok(!progressIndex(state,20000).status(id).mastered);
}
assert.equal(mappedCount,13);
for(const id of ['event-sp-bei','event-sp-wan','event-pengcheng','event-honggou']){
 assert.ok(progressIndex(DEFAULT_STATE,20000).status(id).testable,id);assert.ok(masteryQuestionIds(id).includes('knowledge-'+id.slice(6)),id);
}
for(const id of ['guanzhong-pact','zi-fang','spring-bei-xing-kui-order','spring-wuyue-order','spring-tian-sequence','spring-tian-three-jins']){
 const q=QUIZ_QUESTIONS.find(x=>x.id===id);assert.ok(q,id);assert.equal(masteryEventId(q),undefined,id);
}
for(const q of QUIZ_QUESTIONS.filter(q=>q.kind==='order'||(q.sourceEventIds?.length??0)>1))assert.equal(masteryEventId(q),undefined,q.id);
assert.equal(QUIZ_QUESTIONS.length,553);
for(const slug of ['shang-start','sp-kuaiji','sp-jianqi','sp-jinf','wu-zhou','yashan','qing-name']) {
 const id='event-'+slug,qid='p2-core-'+slug;
 assert.deepEqual(masteryQuestionIds(id),[qid]);
 assert.equal(progressIndex(DEFAULT_STATE,20000).status(id).testable,true);
 const s=recordAnswer(recordAnswer(DEFAULT_STATE,qid,true,19999),qid,true,20000);
 assert.equal(progressIndex(s,20000).status(id).mastered,false);
 assert.equal(progressIndex({...s,readItems:[id]},20000).status(id).mastered,false);
}
// Re-audit found glossary navigation placeholders and further old comparisons.
const glossary=QUIZ_QUESTIONS.filter(q=>q.id.startsWith('st-term-'));
assert.equal(glossary.length,20);
for(const q of glossary){
 assert.equal(masteryEventId(q),undefined,q.id);
 assert.ok(!masteryQuestionIds(q.relatedId).includes(q.id),q.id);
 assert.ok(q.topics.includes(q.relatedId),q.id); // review navigation remains intact
}
for(const id of ['origins-shang-start','tang-tang-end','song-yashan','empire-qing-name','tang-wu-zhou']){
 const q=QUIZ_QUESTIONS.find(x=>x.id===id);assert.ok(q,id);assert.equal(masteryEventId(q),undefined,id);
 assert.ok(!masteryQuestionIds(q.relatedId).includes(id));
 let state=recordAnswer(recordAnswer(DEFAULT_STATE,id,true,19999),id,true,20000);
 assert.equal(state.quiz[id].stage,2);assert.ok(!progressIndex(state,20000).status(q.relatedId).mastered,id);
}
for(const [id,event] of [['st-treaty-1','event-treaty'],['modern-republic-start','event-republic-start'],['three-red-cliffs','event-red-cliffs'],['st-daxing-1','event-daxing'],['st-fengtian-1','event-fengtian']]){
 const q=QUIZ_QUESTIONS.find(x=>x.id===id);assert.ok(q,id);assert.equal(masteryEventId(q),event,id);
 assert.ok(masteryQuestionIds(event).includes(id),id);
}
for(const [id,event] of [['st-term-漕运','event-daxing'],['st-term-神策军','event-fengtian'],['st-term-科举','event-wu-zhou'],['st-term-都护府','event-gao-chang']]){
 const q=QUIZ_QUESTIONS.find(x=>x.id===id);assert.equal(q.relatedId,event,id);
 assert.equal(masteryEventId(q),undefined,id);
}
const [id,questions]=[...groups].find(([,qs])=>qs.length>=2);
const today=20000;
let state={...DEFAULT_STATE,recentItems:[id]};
let status=()=>progressIndex(state,today).status(id);
assert.deepEqual(status(),{browsed:true,read:false,testable:true,attempted:false,mastered:false,retained:false,due:false});
state={...state,readItems:[id]};
assert.equal(status().read,true);assert.equal(status().mastered,false);
for(const q of questions){state=recordAnswer(state,q,true,today-1);state=recordAnswer(state,q,true,today);}
assert.equal(status().mastered,true);assert.equal(status().due,false);
assert.equal(progressIndex(state,today+3).status(id).due,true);
state=recordAnswer(state,questions[0],false,today);
assert.equal(status().mastered,false);assert.equal(status().read,true);
state={...state,recentItems:[]};
assert.equal(status().browsed,false);assert.equal(status().read,true);
assert.equal(progressIndex(state,today).counts([id,id]).total,1);
assert.equal(groups.size,482);const noQuestion="event-no-such-id";assert(!groups.has(noQuestion));
assert.equal(progressIndex({...DEFAULT_STATE,readItems:[noQuestion]},today).status(noQuestion).mastered,false);
const first=orderedUnits[0];
let rec=recommendTopic({recentItems:[],readItems:[]});
assert.equal(rec.unit.id,first.id);assert.equal(rec.stage,first.stages[0]);
rec=recommendTopic({recentItems:[first.eventIds[0]],readItems:first.stages[0].keys.map(k=>'event-'+k)});
assert.equal(rec.unit.id,first.id);assert.notEqual(rec.stage,first.stages[0]);assert(rec.eventId);
rec=recommendTopic({recentItems:[first.eventIds[0]],readItems:first.eventIds});
assert.equal(rec.unit.id,orderedUnits[1].id);
rec=recommendTopic({recentItems:[],readItems:orderedUnits.flatMap(u=>u.eventIds)});
assert.equal(rec.eventId,undefined);
console.log('P2 progress: 482 unique / 486 memberships / 4 shared; all 19 granularity counts; independent browse/read/attempt/mastery/due, all direct assessment, mistakes, clear history, duplicate IDs, stage and next topic recommendation passed.');
