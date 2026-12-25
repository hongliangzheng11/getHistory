const assert=require('node:assert/strict');
const fs=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,esModuleInterop:true}}).outputText,f);
const {DEFAULT_STATE, recordAnswer}=require('../src/context/learning.ts');
const {progressIndex,uniqueEventIds,eventMemberships,periodMembershipCount,sharedEventIds,masteryQuestionIds}=require('../src/context/progress.ts');
const {periods}=require('../src/data/timelinePeriods.ts');
const {granularityCounts}=require('../src/data/historicalGranularity.ts');
const {recommendTopic,orderedUnits}=require('../src/data/topicOrder.ts');
const {QUIZ_QUESTIONS,masteryEventId}=require('../src/data/quiz.ts');
assert.equal(uniqueEventIds.length,470);
assert.equal(periodMembershipCount,474);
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
 let state=DEFAULT_STATE;
 for(const qid of masteryQuestionIds(id)){state=recordAnswer(state,qid,true,19999);state=recordAnswer(state,qid,true,20000);}
 assert.ok(progressIndex(state,20000).status(id).mastered);
 state=recordAnswer(state,ids[0],false,20000);assert.ok(!progressIndex(state,20000).status(id).mastered);
}
assert.equal(mappedCount,13);
for(const id of ['event-sp-bei','event-sp-wan','event-sp-kuaiji','event-sp-jianqi','event-sp-jinf','event-pengcheng','event-honggou']){
 assert.ok(!progressIndex(DEFAULT_STATE,20000).status(id).testable,id);assert.equal(masteryQuestionIds(id).length,0,id);
}
for(const id of ['guanzhong-pact','zi-fang','spring-bei-xing-kui-order','spring-wuyue-order','spring-tian-sequence','spring-tian-three-jins']){
 const q=QUIZ_QUESTIONS.find(x=>x.id===id);assert.ok(q,id);assert.equal(masteryEventId(q),undefined,id);
}
for(const q of QUIZ_QUESTIONS.filter(q=>q.kind==='order'||(q.sourceEventIds?.length??0)>1))assert.equal(masteryEventId(q),undefined,q.id);
assert.equal(QUIZ_QUESTIONS.length,372);
const [id,questions]=[...groups].find(([,qs])=>qs.length>=2);
const today=20000;
let state={...DEFAULT_STATE,recentItems:[id]};
let status=()=>progressIndex(state,today).status(id);
assert.deepEqual(status(),{browsed:true,read:false,testable:true,mastered:false,due:false});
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
const noQuestion=uniqueEventIds.find(id=>!groups.has(id));assert(noQuestion);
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
console.log('P2 progress: 470 unique / 474 memberships / 4 shared; all 19 granularity counts; independent browse/read/mastery/due, no direct question, mistakes, clear history, duplicate IDs, stage and next topic recommendation passed.');
