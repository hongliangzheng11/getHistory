const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(m,p)=>m._compile(ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:{module:1,target:9,esModuleInterop:true}}).outputText,p);
const {QUIZ_QUESTIONS,KNOWLEDGE_QUESTIONS,masteryEventId}=require('../src/data/quiz.ts'),{uniqueEventIds,masteryQuestionIds,progressIndex,weakArticleRecommendations}=require('../src/context/progress.ts'),{DEFAULT_STATE,recordAnswer,parseState,scopedReview,reviewEntry}=require('../src/context/learning.ts');
const {eventContractById}=require('../src/data/eventContract.ts'),{articleAuditFor}=require('../src/data/contentAudit.ts'),{knowledgePathFor}=require('../src/data/knowledgePaths.ts');
assert.equal(QUIZ_QUESTIONS.length,553);assert.equal(KNOWLEDGE_QUESTIONS.length,148);assert.equal(uniqueEventIds.length,482);
const day=20000;const types={},answers={0:0,1:0,2:0};
for(const id of uniqueEventIds){
 assert(masteryQuestionIds(id).length>0,id);assert.equal(reviewEntry(id).scope,'direct',id);
 const s=progressIndex(DEFAULT_STATE,day).status(id);assert.equal(s.testable,true);assert.equal(s.attempted,false);
 const r=scopedReview(DEFAULT_STATE,day,'recommended',id).questions;assert(r.some(q=>masteryEventId(q)===id),id);
}
for(const q of KNOWLEDGE_QUESTIONS){
 const id=masteryEventId(q);assert.equal(id,q.relatedId);assert.equal(q.id,'knowledge-'+id.slice(6));assert.equal(q.optionExplanations.length,3);
 assert.equal(new Set(q.options).size,3);assert(q.options[q.answer]);assert(q.claimRefs.length);
 for(const ref of q.claimRefs)assert(articleAuditFor(ref.eventId)?.claims.find(c=>c.id===ref.claimId));
 if(q.anchor)assert(eventContractById.get(id).sectionRefs.some(s=>s.title===q.anchor));
 types[q.studyKind]=(types[q.studyKind]??0)+1;answers[q.answer]++;
 let state={...DEFAULT_STATE,readItems:[id],recentItems:[id]};
 assert.equal(progressIndex(state,day).status(id).attempted,false);
 state=recordAnswer(state,q.id,false,day);
 assert.equal(progressIndex(state,day).status(id).attempted,true);assert.equal(progressIndex(state,day).status(id).mastered,false);
 assert.equal(weakArticleRecommendations(state,day)[0].eventId,id);assert.equal(weakArticleRecommendations(state,day)[0].reason,'mistake');
 assert(scopedReview(state,day,'mistakes',id).questions.some(x=>x.id===q.id));assert(knowledgePathFor(id)?.links.length>0);
 const parsed=parseState(JSON.stringify(state));assert.deepEqual(parsed.quiz[q.id],state.quiz[q.id]);assert(parsed.readItems.includes(id));
 state=recordAnswer(state,q.id,true,day+1);state=recordAnswer(state,q.id,true,day+2);
 assert.equal(progressIndex(state,day+2).status(id).mastered,false);
 assert.equal(weakArticleRecommendations(state,day+2).length,0);
 assert.equal(weakArticleRecommendations(state,day+5)[0].reason,'due');
}
assert(Object.keys(types).length>=4);assert(Math.max(...Object.values(answers))<110,'extreme answer-position bias');
assert.equal(progressIndex(DEFAULT_STATE,day).counts(uniqueEventIds).testable,482);
assert.equal(progressIndex(DEFAULT_STATE,day).counts(uniqueEventIds).attempted,0);
console.log(JSON.stringify({questions:553,new:148,articles:482,types,answers,individualWrongCorrectDueRoundtrip:148}));

// Exact old bank emulation, not a fabricated historical fallback. Preserve
// previously attempted question by ID even if its former article now has
// a direct mastery question instead of period-based practice.
const added=QUIZ_QUESTIONS.splice(405);
const formerlyFallback=uniqueEventIds.find(id=>reviewEntry(id).scope==='period'&&added.some(q=>q.relatedId===id));
assert(formerlyFallback,'the actual 405 bank must retain a period fallback example');
const oldEntry=reviewEntry(formerlyFallback);
const oldQuestion=scopedReview(DEFAULT_STATE,day,'recommended',formerlyFallback,oldEntry.topic).questions[0];
assert(oldQuestion&&masteryEventId(oldQuestion)!==formerlyFallback);
let prior=recordAnswer(DEFAULT_STATE,oldQuestion.id,false,day);
QUIZ_QUESTIONS.push(...added);
prior=parseState(JSON.stringify(prior));
assert.equal(reviewEntry(formerlyFallback).scope,'direct');
assert.equal(prior.quiz[oldQuestion.id].lastCorrect,false);
assert(scopedReview(prior,day,'mistakes').questions.some(q=>q.id===oldQuestion.id));
assert(scopedReview(prior,day+1,'due').questions.some(q=>q.id===oldQuestion.id));
const newQuestion=added.find(q=>q.relatedId===formerlyFallback);assert(!prior.quiz[newQuestion.id]);
const separate=progressIndex(prior,day+1).status(formerlyFallback);
assert.equal(separate.attempted,false);assert.equal(separate.mastered,false);assert.equal(separate.due,false);
console.log('Actual former period fallback: '+formerlyFallback+' / '+oldQuestion.id+' retained in global mistakes and due; direct '+newQuestion.id+' has no inherited progress.');
