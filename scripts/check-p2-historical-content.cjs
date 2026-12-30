const assert = require('node:assert/strict'), fs = require('node:fs'), crypto = require('node:crypto'), ts = require('typescript');
require.extensions['.ts'] = (m,f) => m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,target:9,esModuleInterop:true}}).outputText,f);
const { PEOPLE, EVENTS, CHAPTERS, findLibraryItem, relatedPassages } = require('../src/data/shiji.ts');
const { BIOGRAPHY_EVIDENCE, personBiographyEvidence } = require('../src/data/spring/biographyEvidence.ts');
const readings = require('../src/data/spring/classicalReadings.json');
const drafts = require('../src/data/p2CoreQuizData.json');
const { P2_CORE_QUESTIONS } = require('../src/data/p2CoreQuiz.ts');
const { QUIZ_QUESTIONS, BASE_QUIZ_QUESTIONS, masteryEventId } = require('../src/data/quiz.ts');
const { masteryQuestionIds, progressIndex } = require('../src/context/progress.ts');
const { DEFAULT_STATE, recordAnswer, parseState } = require('../src/context/learning.ts');
const { eventArticles } = require('../src/data/eventArticles.ts');
const { historicalGranularity } = require('../src/data/historicalGranularity.ts');
const { UNITS } = require('../src/data/units.ts');
const sha = x => crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
const cmp = (a,b) => a[0]<b[0]?-1:a[0]>b[0]?1:0;
// Fingerprints were taken from the read-only P1 SQLite before any source edits.
// The 1006 original profiles include the audit corrections for Zhang Xueliang, Zhao Kuangyin and Chai Zongxun.
assert.equal(PEOPLE.length,1209); assert.equal(EVENTS.length,482); assert.equal(CHAPTERS.length,130);
assert.equal(PEOPLE.filter(p=>!p.biography?.length).length,0);
assert.equal(BIOGRAPHY_EVIDENCE.length,199);
const ids=BIOGRAPHY_EVIDENCE.map(r=>r.personId).sort(), idSet=new Set(ids);
assert.equal(idSet.size,199);
assert.equal(sha(ids),'4eeb6cca50f647244523cea910b3f52ff244af7517b39c7f6fe2096d0d0fb6a5');
const untouched=PEOPLE.filter(p=>!idSet.has(p.id)&&!p.id.startsWith('person-audit-')).map(p=>[p.id,p.biography]).sort(cmp);
assert.equal(untouched.length,1006);
assert.equal(PEOPLE.filter(p=>p.id.startsWith('person-audit-')).length,4);
// P1 historical audit: the two Shiji accounts disagree on Zhao Xie's final circumstances.
// Revert only that exact audited paragraph for the old fingerprint, and verify its new text.
const zhao=untouched.find(row=>row[0]==='person-zhao-xie');
assert.ok(zhao);
const oldZhao='韩信、张耳进攻赵地时，赵军在井陉战败，赵歇被俘并死于楚汉战争。';
const newZhao='韩信、张耳进攻赵地时，赵军在井陉战败，赵歇失去统治；《史记·淮阴侯列传》记被俘，《张耳陈余列传》记追杀，具体经过存在记载差异。';
assert.ok(zhao[1].includes(newZhao),'audited alternative accounts retained in Zhao Xie biography');
const originalUntouched=untouched.map(([id,biography])=>[id,id==='person-zhao-xie'?biography.map(p=>p===newZhao?oldZhao:p):biography]);
assert.equal(sha(originalUntouched),'d665cbada66b5f1e8209b4bd9546e1c8f808332fc90b0c26bcbddabd37dcd5b4');
const local=BIOGRAPHY_EVIDENCE.filter(r=>r.sourceKind==='embedded-shiji'), external=BIOGRAPHY_EVIDENCE.filter(r=>r.sourceKind==='external-classic');
assert.equal(local.length,166); assert.equal(external.length,33);
for(const r of BIOGRAPHY_EVIDENCE) {
 const p=findLibraryItem(r.personId); assert.equal(p?.type,'person',r.personId);
 assert.equal(p.name,r.personName); assert.deepEqual(p.biography,[r.claim]); assert.equal(personBiographyEvidence(p.id),r);
 assert.ok(r.claim.length>=20 && r.sourceTitle && r.locator && r.quote.length>=4 && r.reviewedAt==='2026-12-25',p.name);
}
for(const r of local) {
 const c=findLibraryItem(r.chapterId);
 assert.equal(c?.type,'chapter'); assert.ok(Number.isInteger(r.blockSeq)&&r.blockSeq>0,r.personName);
 assert.ok(c.classicalBlocks[r.blockSeq-1]?.text.includes(r.quote),r.personName);
 assert.equal(c.classicalBlocks.filter(b=>b.type==='paragraph'&&b.text.includes(r.quote)).length,1,r.personName);
 assert.equal(r.sourceUrl,undefined,r.personName);
}
for(const r of external) {
 assert.equal(r.chapterId,undefined); assert.equal(r.blockSeq,undefined);
 assert.ok(r.sourceUrl.startsWith('https://zh.wikisource.org/wiki/')&&r.locator.length>2,r.personName);
}
assert.equal(BIOGRAPHY_EVIDENCE.find(r=>r.personName==='齐姜').sourceKind,'external-classic');
assert.match(BIOGRAPHY_EVIDENCE.find(r=>r.personName==='齐姜').claim,/同名母亲/);
assert.match(BIOGRAPHY_EVIDENCE.find(r=>r.personName==='孟献子').claim,/不将三桓作三军/);
assert.match(BIOGRAPHY_EVIDENCE.find(r=>r.personName==='高张').claim,/两种结局/);
// New selected excerpts have exact complete original paragraphs and existing link targets.
assert.equal(readings.length,15);
const passageKey=(v,h)=>v+'|'+h, addedKeys=new Set(readings.map(r=>passageKey(r.volume,r.heading)));
assert.equal(addedKeys.size,15);
const all=CHAPTERS.flatMap(c=>c.passages.map(p=>[Number(c.number),p.heading,p.anchor,p.original,p.translation?.join('\n'),p.source,p.note]));
assert.equal(all.length,195);
const previous=all.filter(p=>!addedKeys.has(passageKey(p[0],p[1]))).sort((a,b)=>a[0]-b[0]||(a[1]<b[1]?-1:a[1]>b[1]?1:0));
assert.equal(previous.length,180);
assert.equal(sha(previous),'cd9d2426d2a1c2d6844bdafa7f16a5fc2c472ab4c8125be83e30d847592d2d55');
// Exact prior sequence (including positions and content targets), computed
// independently by loading committed P1 shiji.ts and bookPassages.ts a9ce4cd.
const oldOrdinals=CHAPTERS.flatMap(c=>c.passages.map((p,i)=>[Number(c.number),i+1,p.heading,p.anchor,p.itemIds]).filter(row=>!addedKeys.has(passageKey(row[0],row[2]))));
assert.equal(sha(oldOrdinals),'bdafda3dfeaa2da8ce6d89909a30640e11cd6aa24b38ffca43fdf62345575c7d');
for(const c of CHAPTERS) {
 const appended=c.passages.filter(p=>addedKeys.has(passageKey(Number(c.number),p.heading)));
 if(!appended.length)continue;
 assert.deepEqual(c.passages.slice(-appended.length),appended,c.id);
 const indices=appended.map(p=>c.classicalBlocks.findIndex(b=>b.type==='paragraph'&&b.text.startsWith(p.anchor)));
 assert.ok(indices.every((i,j)=>i>=0&&(j===0||i>indices[j-1])),c.id);
}
for(const r of readings){
 const c=CHAPTERS.find(c=>Number(c.number)===r.volume),p=c.passages.find(x=>x.heading===r.heading);
 assert.ok(p&&p.translation.length&&p.note.length>15&&r.itemIds.length>=2);
 assert.equal(p.original,c.classicalBlocks[r.seq-1].text,r.heading);
 assert.equal(c.classicalBlocks.filter(b=>b.type==='paragraph'&&b.text.startsWith(p.anchor)).length,1,r.heading);
 for(const id of r.itemIds){assert.ok(findLibraryItem(id),id);assert.ok(relatedPassages(id).some(x=>x.chapter.id===c.id&&x.passage.heading===p.heading),id);}
}
assert.equal(P2_CORE_QUESTIONS.length,7); assert.equal(QUIZ_QUESTIONS.length,553); assert.equal(BASE_QUIZ_QUESTIONS.length,190);
assert.equal(new Set(QUIZ_QUESTIONS.map(q=>q.id)).size,553);
assert.equal(new Set(QUIZ_QUESTIONS.map(masteryEventId).filter(Boolean)).size,482);
assert.equal(sha(BASE_QUIZ_QUESTIONS.map(q=>({...q,topics:q.topics.filter(t=>!t.startsWith('person-audit-'))}))),'5e6ffeee4db6930b2491b40eccf42f2171a4048d1f9dd8c2de21ae61ebd261b1');
let s=DEFAULT_STATE;
for(const [i,q] of P2_CORE_QUESTIONS.entries()){
 const d=drafts[i], article=eventArticles[d.slug], section=article.sections.find(x=>x.title===q.anchor);
 assert.equal(q.id,'p2-core-'+d.slug); assert.equal(q.relatedId,'event-'+d.slug);
 assert.ok(section.paragraphs.some(p=>p.includes(d.sourcePhrase)));
 assert.deepEqual(q.options,d.options); assert.equal(q.answer,d.answer); assert.equal(new Set(q.options).size,3);
 assert.ok(d.sourceTitle&&d.sourceQuote&&q.explanation.length>30); assert.equal(masteryEventId(q),q.relatedId);
 assert.deepEqual(masteryQuestionIds(q.relatedId),[q.id]);
 assert.ok(UNITS.some(u=>u.id===q.unit&&u.eventIds.includes(q.relatedId)),q.id);
 s=recordAnswer(recordAnswer(s,q.id,true,19999),q.id,true,20000);
 assert.equal(progressIndex(s,20000).status(q.relatedId).mastered,false,q.id);
}
assert.equal(EVENTS.filter(e=>historicalGranularity(e.id)==='major'&&!masteryQuestionIds(e.id).length).length,0);
const roundtrip=parseState(JSON.stringify(s));assert.deepEqual(roundtrip.quiz,s.quiz);
console.log(JSON.stringify({people:PEOPLE.length,completedBiographies:199,originalBiographies:1006,localSources:166,externalSources:33,readings:195,newReadings:15,unchangedReadings:180,questions:553,newCore:7,masteryArticles:482,majorWithoutAssessment:0}));
