const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(m,p)=>m._compile(ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:{module:1,target:9,esModuleInterop:true}}).outputText,p);
const {contentReviews,articleAuditFor,relationAuditFor,auditEvidenceStatus}=require('../src/data/contentAudit.ts');
const {EVENTS,CHAPTERS}=require('../src/data/shiji.ts'),{articleCitations,auditedArticleCitations}=require('../src/data/articleCitations.ts');
const {personRelationRows,auditedPersonRelationRows,directRelations,relationPair}=require('../src/data/personRelations.ts');
const ledger=JSON.parse(fs.readFileSync('docs/content-audit-ledger.json','utf8'));
assert.equal(ledger.articles.length,482);assert.equal(ledger.relations.length,840);assert.equal(ledger.citations.length,2073);
assert.equal(new Set(ledger.citations.map(r=>r.sourceId)).size,2073);
assert.equal(ledger.articles.filter(r=>r.state==='reviewed').length,contentReviews.articles.length);
assert.equal(ledger.relations.filter(r=>r.state==='reviewed').length,contentReviews.relations.length);
const sourceKey=url=>decodeURI(new URL(url).href);
for(const e of EVENTS){
 const base=articleCitations(e),next=auditedArticleCitations(e),audit=articleAuditFor(e.id);
 assert.deepEqual(base.map(c=>c.url),next.map(c=>c.url),e.id+' altered stable source order');
 assert.equal(base.length,next.length);
 for(let i=0;i<next.length;i++){
  const actual=next[i],previous=base[i],review=audit?.citations.find(c=>sourceKey(c.url)===sourceKey(actual.url));
  if(review&&!review.retainPriorEvidence){assert.equal(actual.evidence.status,auditEvidenceStatus(review.disposition),e.id+' '+actual.url);assert.equal(actual.evidence.reviewedAt,actual.evidence.status.startsWith('本轮核对')?audit.reviewedAt:undefined);}
  else assert.deepEqual(actual.evidence,previous.evidence,e.id+' unaudited citation changed');
  for(const claim of actual.auditClaims){assert.ok(audit.claims.includes(claim));assert.ok(claim.sources.some(s=>sourceKey(s.url)===sourceKey(actual.url)||sourceKey(s.url).startsWith(sourceKey(actual.url)+'/')||sourceKey(s.url).startsWith(sourceKey(actual.url)+'#')));}
 }
 for(const claim of audit?.claims??[])for(const source of claim.sources)if(source.chapterId){const chapter=CHAPTERS.find(c=>c.id===source.chapterId);assert.ok(chapter?.classicalBlocks.some(block=>block.text.includes(source.anchor)),e.id+' bad offline source');}
}
for(const [a,b] of directRelations){
 const review=relationAuditFor(a,b),forward=auditedPersonRelationRows('person-'+a).find(row=>row.id==='person-'+b),reverse=auditedPersonRelationRows('person-'+b).find(row=>row.id==='person-'+a);
 assert.ok(forward&&reverse,relationPair(a,b));
 if(review){
  assert.deepEqual(forward.evidence,reverse.evidence);
  assert.equal(forward.audit,review);assert.equal(reverse.audit,review);
  if(!review.retainPriorEvidence)assert.equal(forward.evidence.status,auditEvidenceStatus(review.disposition));
  if(!review.retainPriorEvidence)assert.equal(forward.evidence.reviewedAt,forward.evidence.status.startsWith('本轮核对')?(review.priorEvidenceOnly?personRelationRows('person-'+a).find(row=>row.id==='person-'+b).evidence.reviewedAt:review.reviewedAt):undefined);
  if(review.forwardLabel!==undefined){assert.equal(forward.label,review.forwardLabel);assert.equal(reverse.label,review.reverseLabel);}
  if(review.contextOnly){assert.equal(forward.category,'其他史事关联');assert.equal(reverse.category,'其他史事关联');assert.equal(forward.evidence.status,'存疑');}
 }else{
  assert.deepEqual(forward.evidence,personRelationRows('person-'+a).find(row=>row.id==='person-'+b).evidence);
  assert.deepEqual(reverse.evidence,personRelationRows('person-'+b).find(row=>row.id==='person-'+a).evidence);
 }
}
if(process.argv.includes('--pilot')){assert.ok(contentReviews.articles.length>=15);assert.ok(contentReviews.relations.length>=30);}
if(process.argv.includes('--complete')){assert.equal(contentReviews.articles.length,482);assert.equal(contentReviews.relations.length,840);assert.equal(ledger.citations.filter(r=>r.state==='pending-review').length,0);}
console.log('Content audit sidecar: '+contentReviews.articles.length+' article reviews / '+contentReviews.relations.length+' relation reviews; stable old source order, reciprocal overlays, anchor verification and honest states passed.');

const disputedXiqi=EVENTS.find(e=>e.id==='event-sp-xiqi');
const {historicalTime}=require('../src/data/eventYears.ts');
assert.deepEqual(historicalTime(disputedXiqi).range,[-651,-650]);
assert.equal(historicalTime(disputedXiqi).confidence,'approximate');
const xiqiArticle=require('../src/data/eventArticles.ts').eventArticles['sp-xiqi'];
assert.match(xiqiArticle.sections.at(-1).paragraphs.join(''),/僖公九年冬.*僖公十年春.*史记·晋世家/s);

const sixTowns=require('../src/data/eventArticles.ts').eventArticles['six-towns'];
assert.match(sixTowns.sections[1].paragraphs[0],/魏书.*524.*资治通鉴考异.*523年冬/);

const sandu=require('../src/data/eventArticles.ts').eventArticles['sp-sandu'];
assert.match(sandu.sections.at(-1).paragraphs.join(''),/左传.*定公十二年.*孔子世家.*定公十三年/);
const westernEnd=require('../src/data/eventArticles.ts').eventArticles['western-end'];
assert.match(westernEnd.sections.at(-1).paragraphs.join(''),/竹书纪年.*王子余臣.*传本层次/);

const xuzhou=require('../src/data/eventArticles.ts').eventArticles['ws-xuzhou-kings'];
assert.match(xuzhou.sections[2].paragraphs[0],/魏世家.*魏襄王.*魏惠王/);
const relocate=require('../src/data/eventArticles.ts').eventArticles['ws-qin-relocate'];
assert.match(relocate.sections[2].paragraphs[0],/商君列传.*三十一县.*秦本纪.*四十一县/);
const poets=require('../src/data/eventArticles.ts').eventArticles.poets;
assert.match(poets.overview,/洛阳.*陈留/);
assert.equal(EVENTS.find(e=>e.id==='event-poets').title,'李白杜甫相识与梁宋交游');
