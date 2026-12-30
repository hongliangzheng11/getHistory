const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
require.extensions['.ts']=(m,p)=>m._compile(ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:{module:1,target:9,esModuleInterop:true}}).outputText,p);
const {eventContracts,eventContractById}=require('../src/data/eventContract.ts'),{articleAuditFor}=require('../src/data/contentAudit.ts'),{QUIZ_QUESTIONS,masteryEventId}=require('../src/data/quiz.ts');
const dir=path.join(__dirname,'../docs/content-audit-incoming'),out=path.join(__dirname,'../src/data/knowledgeQuiz.json');
const old=QUIZ_QUESTIONS.filter(q=>!q.id.startsWith('knowledge-')),ids=new Set(old.map(masteryEventId).filter(Boolean));
const expected=eventContracts.map(x=>x.id).filter(id=>!ids.has(id));
assert.equal(expected.length,148,'legacy direct coverage baseline');
let rows=fs.readdirSync(dir).filter(n=>/^quiz-.*\.json$/.test(n)).sort().flatMap(n=>JSON.parse(fs.readFileSync(path.join(dir,n),'utf8')));
const unique=new Set(),types={};let refs=0;
for(const r of rows){
 assert(expected.includes(r.eventId),'not a direct-mastery gap '+r.eventId);
 assert(!unique.has(r.eventId),'duplicate '+r.eventId);unique.add(r.eventId);
 assert(['chronology','cause','person','institution','evidence'].includes(r.studyKind),r.eventId+' study kind');types[r.studyKind]=(types[r.studyKind]??0)+1;
 const row=eventContractById.get(r.eventId); assert(row);
 assert(row.sectionRefs.some(s=>s.title===r.sectionTitle)||r.sectionTitle==='摘要',r.eventId+' section '+r.sectionTitle);
 for(const field of ['question','explanation'])assert(typeof r[field]==='string'&&r[field].trim().length>=5,r.eventId+' '+field);
 assert(Array.isArray(r.options)&&r.options.length===3&&new Set(r.options.map(x=>x.trim())).size===3&&r.options.every(x=>typeof x==='string'&&x.trim().length>0));
 assert([0,1,2].includes(r.answer),r.eventId+' answer');
 assert(Array.isArray(r.optionExplanations)&&r.optionExplanations.length===3&&r.optionExplanations.every(x=>typeof x==='string'&&x.trim().length>=5),r.eventId+' option explanations');
 assert(Array.isArray(r.claimRefs)&&r.claimRefs.length>0&&r.claimRefs.some(x=>x.eventId===r.eventId),r.eventId+' claimRefs');
 const claims=r.claimRefs.map(ref=>{const c=articleAuditFor(ref.eventId)?.claims.find(x=>x.id===ref.claimId);assert(c,JSON.stringify(ref));if(c.disposition!=='verified')assert(r.studyKind==='evidence'||(r.studyKind==='chronology'&&c.disposition==='disputed'),r.eventId+' uncertain source');return c;});refs+=claims.length;
 assert(r.claimRefs.some((ref,i)=>ref.eventId===r.eventId&&(claims[i].sectionTitle===r.sectionTitle||claims[i].sectionTitle==='摘要'))||(typeof r.sourceSectionNote==='string'&&r.sourceSectionNote.trim().length>=12),r.eventId+' source section mismatch');
}
rows.sort((a,b)=>expected.indexOf(a.eventId)-expected.indexOf(b.eventId));
// Permute NEW options only, deterministically by ID. Assign 49/50/49
// positions over all 148 expected IDs before considering incoming batches.
const hash=id=>require('node:crypto').createHash('sha256').update('guanshi-knowledge-quiz-v1/'+id).digest('hex');
const ranked=expected.slice().sort((a,b)=>hash(a).localeCompare(hash(b)));
rows=rows.map(r=>{
 const target=ranked.indexOf(r.eventId)%3,old=r.answer,wrong=[0,1,2].filter(i=>i!==old);
 if(parseInt(hash(r.eventId).slice(-2),16)%2)wrong.reverse();
 const permutation=Array.from({length:3},(_,i)=>i===target?old:wrong.shift());
 return {...r,answer:target,options:permutation.map(i=>r.options[i]),optionExplanations:permutation.map(i=>r.optionExplanations[i])};
});
const value=JSON.stringify(rows,null,2)+'\n';
if(process.argv.includes('--complete'))assert.equal(rows.length,expected.length,'still missing '+expected.filter(x=>!unique.has(x)).join(','));
if(process.argv.includes('--check'))assert.equal(fs.readFileSync(out,'utf8').replace(/\r\n/g,'\n'),value,'quiz output stale');else fs.writeFileSync(out,value);
console.log(JSON.stringify({oldQuestions:old.length,oldDirectCoverage:ids.size,newQuestions:rows.length,newCoverage:unique.size,claimRefs:refs,types,missing:expected.length-rows.length}));
