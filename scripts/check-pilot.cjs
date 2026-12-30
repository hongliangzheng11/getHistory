const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (m, file) => m._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), {
  compilerOptions: { module: 1, target: 9, esModuleInterop: true },
}).outputText, file);
const { pilots, pilotChoiceOrder } = require('../src/data/pilot.ts');
const { eventContractById } = require('../src/data/eventContract.ts');
const { articleAuditFor } = require('../src/data/contentAudit.ts');
const { recordPilot, nextStage, availableDay, score } = require('../src/context/pilotState.ts');
const { DEFAULT_STATE, parseState } = require('../src/context/learning.ts');
const { mergeLearningState, parseLearningBackup, serializeLearningBackup } = require('../src/context/learningBackup.ts');
const backup = state => parseLearningBackup(serializeLearningBackup(state)).state;
for (const p of pilots) {
  assert.equal(p.forms.length, 4);
  const questions = p.forms.flat();
  assert.equal(new Set(questions.map(q => q.prompt + q.options.join(''))).size, 12);
  for (const q of questions) {
    assert(eventContractById.has(q.source));
    assert(p.reading.includes(q.source.slice(6)));
    assert(articleAuditFor(q.source).claims.some(c => c.disposition === 'verified'));
    assert.equal(new Set(q.options).size, 3);
    assert(q.reviewIds.includes(q.source));
    for(const id of q.reviewIds) assert(p.reading.includes(id.slice(6)),id);
    for(const ref of q.evidence){assert(q.reviewIds.includes(ref.eventId));assert(articleAuditFor(ref.eventId).claims.some(c=>c.id===ref.claimId && c.disposition==='verified'),JSON.stringify(ref));}
    if(q.ordering){const years=q.ordering.map(id=>eventContractById.get(id).time.range[0]);assert(years[0]<years[1] && years[1]<years[2]);assert(q.ordering.every(id=>q.reviewIds.includes(id)));}
  }
  const positions=[];
  for(let stage=0;stage<4;stage++)for(let i=0;i<3;i++){
    const order=pilotChoiceOrder(p.id,stage,i);
    assert.deepEqual([...order].sort(),[0,1,2]);
    assert.deepEqual(order,pilotChoiceOrder(p.id,stage,i));
    positions.push(order.indexOf(0));
    if(i===2) assert(p.forms[stage][i].evidence.length);
  }
  assert.equal(new Set(positions).size,3);
  assert(positions.some((v,i)=>i>2&&v!==positions[i-3]));
  assert.equal(availableDay([],1),Infinity);
  assert.equal(availableDay([],4),Infinity);
  let state = { ...DEFAULT_STATE, favorites: ['event-red-cliffs'] };
  const answer = (stage, index, choice, day) => recordPilot(state, p.id, stage, index, choice, day);
  assert.equal(answer(1,0,0,100),state);
  for(const day of [NaN,Infinity,-1,1.5,Number.MAX_SAFE_INTEGER]) assert.equal(answer(0,0,0,day),state);
  for(const i of [-1,0.5,3,NaN]) assert.equal(answer(0,i,0,100),state);
  state = answer(0,0,1,100);
  assert.equal(answer(0,0,0,100),state);
  assert.equal(answer(0,1,0,99),state);
  const partial = backup(state);
  assert.equal(nextStage(partial.pilot[p.id]),0);
  state = answer(0,1,0,100);
  state = answer(0,2,0,100);
  assert.equal(score(state.pilot[p.id][0]),2);
  for (const index of [0,1,2]) state = answer(1,index,0,101);
  assert.equal(availableDay(state.pilot[p.id],2),108);
  assert.equal(answer(2,0,0,107),state);
  for (const index of [0,1,2]) state = answer(2,index,0,109);
  assert.equal(answer(3,0,0,130),state);
  for (const index of [0,1,2]) state = answer(3,index,0,131);
  assert.equal(nextStage(state.pilot[p.id]),4);
  assert.deepEqual(backup(state),state);
  assert.deepEqual(parseState(JSON.stringify(state)),state);
  assert.deepEqual(mergeLearningState(partial,state),state);
  const other = recordPilot(DEFAULT_STATE,p.id,0,0,2,100);
  assert.deepEqual(mergeLearningState(other,state).pilot,other.pilot);
  assert.deepEqual(state.quiz,{});
  assert.throws(() => backup({ ...state, pilot: { [p.id]: [{ day: 100, answers: [0,0,0] }, { day: 101, answers: [0,0,0] }, { day: 107, answers: [1] }] } }));
}
console.log('Pilot: 3 subjects, 36 questions. Partial resume, duplicate prevention, 7/30 day boundaries and backup merge passed.');
