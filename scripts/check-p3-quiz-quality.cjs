const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,target:9}}).outputText,f);
const {reviewedQuizDrafts}=require('../src/data/p3QuizReview.ts');
const {QUIZ_QUESTIONS,BASE_QUIZ_QUESTIONS,masteryEventId}=require('../src/data/quiz.ts');
const {eventArticles}=require('../src/data/eventArticles.ts');
const {DEFAULT_STATE,recordAnswer}=require('../src/context/learning.ts');
const {masteryQuestionIds}=require('../src/context/progress.ts');
const sha=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const ids=new Set(reviewedQuizDrafts.map(d=>'p1-fact-'+d[0]));
assert.equal(ids.size,30);assert.equal(reviewedQuizDrafts.length,30);
assert.equal(QUIZ_QUESTIONS.length,379);assert.equal(BASE_QUIZ_QUESTIONS.length,190);
const newCoreIds=new Set(['shang-start','sp-kuaiji','sp-jianqi','sp-jinf','wu-zhou','yashan','qing-name'].map(slug=>'p2-core-'+slug));
assert.deepEqual(QUIZ_QUESTIONS.filter(q=>newCoreIds.has(q.id)).map(q=>q.id),[...newCoreIds]);
// Independently computed from committed P2 baseline 88dfb8b before review.
// Reverse only the two approved person-ID association migrations for the original fingerprints.
const baselineQuestions=QUIZ_QUESTIONS.filter(q=>!newCoreIds.has(q.id)).map(q=>q.id==='p1-fact-me-latershu'?{...q,topics:q.topics.map(t=>t==='person-meng-chang'?'person-me-meng-chang':t)}:q.id==='p1-fact-me-xixia-writing'?{...q,topics:q.topics.map(t=>t==='person-yeli-renrong'?'person-me-yeli-renrong':t)}:q);
// Whole-bank identity/answer/index/topic/kind/association must not drift.
assert.equal(sha(baselineQuestions.map(q=>[q.id,q.answer,q.relatedId,q.kind,q.unit,q.topics,q.sourceEventIds])),'490791aa2844f8898c4271dd12d867859b3a92f5489db25b4e78ddd4ebb3591d');
// Every non-reviewed question, including all 190 legacy questions, must remain identical.
assert.equal(sha(baselineQuestions.filter(q=>!ids.has(q.id))),'71a761b65f3593d74cd3b1d1c678903499b8099c137725f5c413e5f921041d8b');
let state=DEFAULT_STATE, types={};
for(const [slug,anchor,phrase,prompt,correct,wrong1,wrong2,explanation] of reviewedQuizDrafts){
 const id='p1-fact-'+slug,q=QUIZ_QUESTIONS.find(q=>q.id===id),article=eventArticles[slug];
 assert.ok(q&&article,id);
 assert.equal(q.anchor,anchor,id);assert.ok(anchor.trim());assert.ok(phrase.trim().length>=6,id);
 assert.equal(article.sections.filter(s=>s.title===anchor).length,1,id);
 assert.ok(article.sections.find(s=>s.title===anchor).paragraphs.some(p=>p.includes(phrase)),id);
 assert.equal(q.question,prompt,id);
 assert.equal(q.options.length,3,id);assert.equal(new Set(q.options).size,3,id);
 assert.equal(q.options.filter(v=>v===correct).length,1,id);assert.equal(q.options[q.answer],correct,id);
 assert.deepEqual(new Set(q.options),new Set([correct,wrong1,wrong2]),id);
 assert.ok(q.explanation.includes(explanation));assert.ok(explanation.length>=35,id);
 assert.ok(q.explanation.includes('辨析：'),id);
 assert.equal(masteryEventId(q),q.relatedId,id);assert.ok(masteryQuestionIds(q.relatedId).includes(q.id),id);
 // An existing answer keyed by ID remains associated with the same item.
 state=recordAnswer(state,q.id,true,20000);state=recordAnswer(state,q.id,true,20001);
 assert.equal(state.quiz[q.id].stage,2,id);assert.equal(state.quiz[q.id].lastCorrect,true,id);
 types[q.kind]=(types[q.kind]??0)+1;
}
assert.equal(Object.keys(state.quiz).length,30);assert.ok(types.cause>0&&types.person>0);
console.log(JSON.stringify({reviewed:ids.size,verifiedAnchors:30,uniqueOptions:30,unchanged:342,addedCore:7,total:379,types,legacyAnswerIdentity:'same as 88dfb8b',sample:'article anchors and existing answer history retained'}));
