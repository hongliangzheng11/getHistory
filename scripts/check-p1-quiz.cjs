const assert = require('node:assert/strict');
const fs = require('node:fs'), crypto = require('node:crypto'), ts = require('typescript');
require.extensions['.ts'] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), {
  compilerOptions: { module: 1, esModuleInterop: true, target: 9 }
}).outputText, f);
const { BASE_QUIZ_QUESTIONS, QUIZ_QUESTIONS, isRelatedQuestion } = require('../src/data/quiz.ts');
const { P1_FACT_QUESTIONS, P1_ORDER_QUESTIONS, P1_QUESTIONS } = require('../src/data/p1Quiz.ts');
const { P2_CORE_QUESTIONS } = require('../src/data/p2CoreQuiz.ts');
const { EVENTS, findLibraryItem } = require('../src/data/shiji.ts');
const { periods } = require('../src/data/timelinePeriods.ts');
const { UNITS } = require('../src/data/units.ts');
const { historicalGranularity } = require('../src/data/historicalGranularity.ts');
const { allEraDrafts } = require('../src/data/eraExpansion.ts');
const { eventArticles } = require('../src/data/eventArticles.ts');
const { eventYears } = require('../src/data/eventYears.ts');
const { DEFAULT_STATE, parseState, recordAnswer, reviewEntry, scopedReview, planReview } = require('../src/context/learning.ts');
assert.equal(BASE_QUIZ_QUESTIONS.length, 190);
assert.equal(crypto.createHash('sha256').update(JSON.stringify(BASE_QUIZ_QUESTIONS)).digest('hex'),
  'ef147cbda3b9844b1091ce02129d09824bea0ed353282a3642f2f50ce5483a4d', 'legacy questions, answer indices and IDs are unchanged');
assert.equal(QUIZ_QUESTIONS.length, BASE_QUIZ_QUESTIONS.length + P1_QUESTIONS.length + P2_CORE_QUESTIONS.length);
assert.equal(new Set(QUIZ_QUESTIONS.map(q => q.id)).size, QUIZ_QUESTIONS.length);
assert.equal(P1_FACT_QUESTIONS.length, 165);
assert.equal(P1_ORDER_QUESTIONS.length, 17);
for (const q of P1_QUESTIONS) {
  assert.ok(q.kind && q.options.length === 3 && new Set(q.options).size === 3 && q.options[q.answer] && q.explanation.includes(q.kind === 'order' ? '从早到晚' : '正确要点：'));
  const event = findLibraryItem(q.relatedId);
  assert.equal(event?.type, 'event', q.id);
  assert.ok(UNITS.some(u => u.id === q.unit && u.eventIds.includes(event.id)), q.id);
  assert.ok(eventArticles[event.id.slice(6)]?.sections.length, 'source reply unavailable: ' + q.id);
  if (q.anchor) assert.ok(eventArticles[event.id.slice(6)].sections.some(s => s.title === q.anchor), q.id);
  assert.ok(q.topics.every(id => !!findLibraryItem(id)), q.id);
}
for (const q of P1_ORDER_QUESTIONS) {
  const [a,b,c] = q.sourceEventIds.map(id => eventYears(findLibraryItem(id).date)?.[0]);
  assert.ok(Number.isInteger(a) && Number.isInteger(b) && Number.isInteger(c) && a < b && b < c, q.id);
  assert.ok(q.options[q.answer].split(' → ').length === 3 && q.options.some((value,i) => i !== q.answer && value !== q.options[q.answer]));
  assert.ok(q.sourceEventIds.every(id => isRelatedQuestion(q,id) && eventArticles[id.slice(6)].sections.length), q.id);
  assert.ok(!planReview(DEFAULT_STATE,100,'recommended',undefined,q.unit,[q.relatedId]).some(x => x.id===q.id), 'cross-stage order must not be injected into one-stage practice');
}
const major = EVENTS.filter(e => historicalGranularity(e.id) === 'major');
assert.ok(major.length > 0);
assert.ok(major.every(e => QUIZ_QUESTIONS.some(q => isRelatedQuestion(q,e.id))), 'every major node has a direct quiz');
assert.ok(allEraDrafts.every(d => QUIZ_QUESTIONS.some(q => isRelatedQuestion(q,'event-'+d.id))), 'all 83 new articles have a direct quiz');
const entries = EVENTS.map(e => ({ id:e.id, ...reviewEntry(e.id) }));
assert.ok(entries.every(e => e.count > 0 && e.scope !== 'none'), 'no dead detail practice entrance');
for (const p of periods) {
  assert.ok(p.events.length && p.events.some(e => QUIZ_QUESTIONS.some(q => isRelatedQuestion(q,e.id))), 'period has no direct practice: ' + p.id);
  assert.ok(p.events.every(e => reviewEntry(e.id).count > 0), p.id);
}
const fallback = entries.find(e => e.scope === 'period');
assert.ok(fallback);
const fallbackQuestions = scopedReview(DEFAULT_STATE,100,'recommended',fallback.id,fallback.topic).questions;
assert.ok(fallbackQuestions.length > 0 && !fallbackQuestions.some(q => isRelatedQuestion(q,fallback.id)));
const order = P1_ORDER_QUESTIONS.find(q => q.id === 'p1-order-western-zhou');
const original = BASE_QUIZ_QUESTIONS[0];
let state = recordAnswer(DEFAULT_STATE,original.id,true,100);
state = recordAnswer(state,order.id,false,100);
assert.equal(state.quiz[original.id].attempts,1);
assert.equal(state.quiz[order.id].attempts,1);
assert.ok(scopedReview(state,100,'mistakes',order.relatedId).questions.some(q => q.id===order.id));
state = recordAnswer(state,order.id,true,101);
const roundtrip = parseState(JSON.stringify(state));
assert.deepEqual(roundtrip.quiz[original.id], state.quiz[original.id]);
assert.deepEqual(roundtrip.quiz[order.id], state.quiz[order.id]);
assert.equal(roundtrip.quiz[order.id].attempts,2);
console.log(JSON.stringify({legacy:BASE_QUIZ_QUESTIONS.length,new:P1_QUESTIONS.length,total:QUIZ_QUESTIONS.length,major:major.length,all83:allEraDrafts.length,periods:periods.length,
  scope:entries.reduce((out,row)=>(out[row.scope]=(out[row.scope]??0)+1,out),{}),questionKinds:P1_QUESTIONS.reduce((out,q)=>(out[q.kind]=(out[q.kind]??0)+1,out),{})}));

