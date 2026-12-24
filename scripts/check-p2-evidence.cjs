const assert=require('node:assert/strict'),fs=require('fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,esModuleInterop:true,target:9}}).outputText,f);
const {EVENTS,PEOPLE,CHAPTERS}=require('../src/data/shiji.ts');
const {eventArticles}=require('../src/data/eventArticles.ts');
const {articleCitations}=require('../src/data/articleCitations.ts');
const {reviewedArticleEvidence}=require('../src/data/reviewedArticleEvidence.ts');
const {reviewedRelationEvidence,reviewedTies}=require('../src/data/reviewedRelations.ts');
const {personRelationRows,directRelations,relationPair}=require('../src/data/personRelations.ts');
const {EVIDENCE_REVIEW_DATE}=require('../src/data/evidence.ts');
const checked=e=>e.status.startsWith('本轮核对');
function verify(e){
 for(const k of ['title','edition','locator','claim','evidenceType','status'])assert.ok(e[k]?.trim(),k+': '+JSON.stringify(e));
 if(checked(e))assert.equal(e.reviewedAt,EVIDENCE_REVIEW_DATE);
 else assert.equal(e.reviewedAt,undefined);
 if(e.anchor){assert.ok(e.chapterId); const chapter=CHAPTERS.find(c=>c.id===e.chapterId); assert.ok(chapter?.classicalBlocks.some(b=>b.text.includes(e.anchor)),e.title+' '+e.anchor);}
}
let citations=0, reviewed=0, articles=0;
for(const event of EVENTS){
 const rows=articleCitations(event);
 assert.ok(rows.length,event.id);
 assert.equal(new Set(rows.map(c=>c.url)).size,rows.length);
 for(const url of eventArticles[event.id.slice(6)].sources)assert.ok(rows.some(c=>c.url===url),'lost source '+url);
 citations+=rows.length;
 const n=rows.filter(c=>checked(c.evidence)).length;
 reviewed+=n; if(n)articles++;
 for(const row of rows)verify(row.evidence);
 if(reviewedArticleEvidence[event.id.slice(6)])assert.equal(n,reviewedArticleEvidence[event.id.slice(6)].length,event.id);
}
assert.equal(EVENTS.length,470);
assert.equal(articles,Object.keys(reviewedArticleEvidence).length);
assert.ok(reviewed>=12);
let relations=0;
for(const [a,b] of directRelations){
 const f=personRelationRows('person-'+a).find(r=>r.id==='person-'+b),r=personRelationRows('person-'+b).find(r=>r.id==='person-'+a);
 assert.ok(f&&r,a+' '+b);
 verify(f.evidence);verify(r.evidence);
 if(reviewedRelationEvidence[relationPair(a,b)]){
  assert.deepEqual(f.evidence,r.evidence);
  assert.ok(checked(f.evidence));relations++;
 }
}
assert.equal(relations,Object.keys(reviewedRelationEvidence).length);
for(const [a,b] of reviewedTies){assert.ok(PEOPLE.some(p=>p.id==='person-'+a)&&PEOPLE.some(p=>p.id==='person-'+b));}
console.log(JSON.stringify({articles:EVENTS.length,citations,reviewedArticles:articles,reviewedCitations:reviewed,pendingCitations:citations-reviewed,directRelations:directRelations.length,reviewedRelations:relations,pendingRelations:directRelations.length-relations,curatedTies:reviewedTies.length}));
