const assert = require('node:assert/strict');
const fs = require('node:fs'), ts = require('typescript'), crypto = require('node:crypto');
require.extensions['.ts'] = (m,f) => m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{
 compilerOptions:{module:1,target:9,esModuleInterop:true},
}).outputText,f);
const {connectionQuestions,practiceFor}=require('../src/data/connectionPractice.ts');
const {eventContracts,eventContractById}=require('../src/data/eventContract.ts');
const {articleAuditFor}=require('../src/data/contentAudit.ts');
const {topicFrames,topicCoordinates}=require('../src/data/topics/atlas.ts');
const {authoredPaths}=require('../src/data/knowledgePathIndex.ts');
const {QUIZ_QUESTIONS}=require('../src/data/quiz.ts');
const {DEFAULT_STATE,recordAnswer,parseState,planReview,scopedReview}=require('../src/context/learning.ts');
const {progressIndex,masteryQuestionIds}=require('../src/context/progress.ts');
const {serializeLearningBackup,parseLearningBackup}=require('../src/context/learningBackup.ts');

assert.equal(QUIZ_QUESTIONS.length,553);
assert.equal(new Set(connectionQuestions.map(q=>q.id)).size,connectionQuestions.length);
assert(!connectionQuestions.some(q=>QUIZ_QUESTIONS.some(q2=>q.id===q2.id)));
const legacy = connectionQuestions.slice(0,494);
assert.equal(crypto.createHash('sha256').update(JSON.stringify(legacy.map(q=>[q.id,q.question,q.options,q.answer,q.map??null]))).digest('hex'),
 '11aabef93526b5ade10eae049dcaccc8f5a92722f29e40e2a00f6896dc69d43a');
const added=connectionQuestions.slice(494);
// Release candidate fingerprint: any future source/calendar edits that change an
// existing generated prompt, choices, answer or map must be reviewed explicitly.
assert.equal(crypto.createHash('sha256').update(JSON.stringify(added.map(q=>[q.id,q.question,q.options,q.answer,q.map??null]))).digest('hex'),
 'd35892749f900a6fb8110766bdb47b3466896781433dbea18c85365aec28cd08');
const counts=Object.fromEntries([...new Set(connectionQuestions.map(q=>q.skill))].map(skill=>[skill,connectionQuestions.filter(q=>q.skill===skill).length]));
const stats=new Set();
for(const q of added){
 const focus=eventContractById.get(q.relatedId);
 assert(focus&&q.claimRefs.length,q.id);
 assert(q.sourceEventIds.includes(q.relatedId));
 assert(q.options.length===3&&new Set(q.options).size===3&&q.options[q.answer]);
 for(const ref of q.claimRefs)assert(articleAuditFor(ref.eventId).claims.some(c=>c.id===ref.claimId&&c.disposition==='verified'&&c.sources.length),q.id);
 if(q.skill==='时间排序'){
   const titles=q.options[q.answer].split(' → ');
   const rows=titles.map(title=>eventContracts.find(r=>r.event.title===title));
   assert.equal(rows.length,3);
   assert(rows.every(row=>row?.time.range&&row.time.confidence==='stated'),q.id);
   assert(rows[0].time.range[1]<rows[1].time.range[0]&&rows[1].time.range[1]<rows[2].time.range[0],q.id);
   assert.equal(q.sourceEventIds.length,3);assert(rows.some(r=>r.id===focus.id));
   stats.add(focus.primaryPeriodId);
 }
 if(q.skill==='同期判断'){
   const rows=q.options.map(title=>eventContracts.find(r=>r.event.title===title));
   assert(focus.time.precision==='year'&&rows.every(row=>row?.time.precision==='year'&&row.time.confidence==='stated'),q.id);
   assert.equal(rows.filter(r=>r.time.range[0]===focus.time.range[0]).length,1,q.id);
   assert.equal(rows[q.answer].time.range[0],focus.time.range[0],q.id);
 }
 if(q.skill==='因果分析'){
   const targets=authoredPaths.find(p=>p.eventId===q.relatedId)?.links.filter(link=>['cause','consequence'].includes(link.relation));
   assert(targets?.some(link=>q.sourceEventIds.includes(link.eventId)&&link.claimRefs.every(ref=>q.claimRefs.some(r=>r.eventId===ref.eventId&&r.claimId===ref.claimId))),q.id);
 }
 if(q.map){
   const frame=topicFrames[q.map.topic].find(f=>f.date===q.map.date);
   assert(frame.spots.some(s=>s[0]===q.map.places[q.answer]&&q.relatedId==='event-'+s[1]),q.id);
   assert(q.map.places.every(p=>frame.spots.some(s=>s[0]===p)&&topicCoordinates[q.map.topic][p]),q.id);
 }
}
assert(counts['时间排序']>30&&stats.size>=9);
assert(counts['同期判断']>10&&counts['因果分析']>10&&counts['地图定位']>=12);
assert(eventContracts.every(row=>practiceFor(row.id).length>0));
assert(!added.some(q=>q.skill==='时间排序'&&['legend','xia'].includes(eventContractById.get(q.relatedId).primaryPeriodId)));

// Preserve old questions, old notes/timeline state, old global queue. New
// multi-article questions are practice, never substituted into the base deck.
const old=QUIZ_QUESTIONS[0], extra=added.find(q=>q.skill==='时间排序');
let fixture={...DEFAULT_STATE,favorites:['event-red-cliffs'],positions:{'event-red-cliffs':4},readItems:[]};
fixture=recordAnswer(fixture,old.id,false,100);
fixture=recordAnswer(fixture,extra.id,false,100);
const restored=parseLearningBackup(serializeLearningBackup(fixture)).state;
assert.deepEqual(restored,fixture);
assert(planReview(restored,101,'mistakes').some(q=>q.id===old.id));
assert(planReview(restored,101,'mistakes').some(q=>q.id===extra.id));
assert(planReview(restored,101,'due').some(q=>q.id===extra.id));
assert(scopedReview(restored,101,'mistakes',extra.relatedId).questions.some(q=>q.id===extra.id));
assert(!masteryQuestionIds(extra.relatedId).includes(extra.id));

// A single item cannot yield mastery by repeating it in short bursts;
// marking read is necessary, and long-term status needs an actual 30-day
// delayed correct return as well as spaced review progress.
const id=eventContracts.find(row=>masteryQuestionIds(row.id).length===1&&practiceFor(row.id).some(q=>q.skill==='时间排序')).id;
const [direct]=masteryQuestionIds(id), extension=practiceFor(id).find(q=>q.skill==='时间排序').id;
let state=recordAnswer(recordAnswer(DEFAULT_STATE,direct,true,100),direct,true,100);
assert.equal(progressIndex(state,100).status(id).mastered,false);
state=recordAnswer(state,direct,true,101);
assert.equal(progressIndex(state,101).status(id).mastered,false);
state={...state,readItems:[id]};
assert.equal(progressIndex(state,101).status(id).mastered,false);
state=recordAnswer(state,extension,true,101);
assert.equal(progressIndex(state,101).status(id).mastered,true);
state=recordAnswer(state,extension,true,102);
for(const day of [104,111,125])state=recordAnswer(state,direct,true,day);
assert.equal(progressIndex(state,125).status(id).retained,false);
state=recordAnswer(state,direct,true,155);
assert.equal(progressIndex(state,155).status(id).retained,true);
state=recordAnswer(state,extension,false,155);
assert.equal(progressIndex(state,155).status(id).mastered,false);
assert.equal(progressIndex(state,155).status(id).retained,false);
assert.deepEqual(parseState(JSON.stringify(state)),state);
console.log('Phase7 learning passed:',JSON.stringify({oldArticles:482,baseQuestions:553,existingPractice:494,additionalPractice:added.length,skills:counts,orderedPeriods:stats.size,verifiedClaims:added.reduce((n,q)=>n+q.claimRefs.length,0)}));
