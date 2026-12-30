const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript'),crypto=require('node:crypto');require.extensions['.ts']=(m,p)=>m._compile(ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:{module:1,target:9,esModuleInterop:true}}).outputText,p);
const old=require('../docs/knowledge-audit-baseline.json');
const {eventContracts}=require('../src/data/eventContract.ts'),{PEOPLE,CHAPTERS}=require('../src/data/shiji.ts'),{directRelations}=require('../src/data/personRelations.ts'),{QUIZ_QUESTIONS}=require('../src/data/quiz.ts');
const hash=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
assert.deepEqual(eventContracts.map(e=>e.id),old.events,'all old article IDs and order');
assert.deepEqual(PEOPLE.map(p=>p.id),old.people,'all existing person IDs and order');
assert.deepEqual(CHAPTERS.map(c=>c.id),old.chapters,'all existing chapter IDs and order');
const qids=new Map(QUIZ_QUESTIONS.map(q=>[q.id,q.answer]));
assert.equal(qids.size,QUIZ_QUESTIONS.length);for(const [id,answer] of old.quiz){assert.equal(qids.get(id),answer,'old answer ID/index '+id);}
assert.equal(hash(eventContracts.map(x=>[x.id,x.sourceRefs])),old.sources,'unchanged old source IDs and URL order');
assert.equal(hash(eventContracts.map(x=>[x.id,x.sectionRefs])),old.sections,'unchanged old reading slot IDs and titles');
assert.equal(hash(directRelations),old.relations,'unchanged raw relationship tuples');
console.log('Knowledge audit baseline: '+old.events.length+' events, '+old.people.length+' persons, '+old.chapters.length+' chapters, '+old.quiz.length+' quiz answers, source/reading/relationship identities preserved.');
