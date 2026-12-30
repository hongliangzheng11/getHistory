/* Independent content audit importer. Inventory ≠ review. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
require.extensions['.ts']=(m,p)=>m._compile(ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:{module:1,target:9,esModuleInterop:true}}).outputText,p);
const {EVENTS,CHAPTERS,PEOPLE}=require('../src/data/shiji.ts');
const {eventArticles}=require('../src/data/eventArticles.ts');
const {articleCitations}=require('../src/data/articleCitations.ts');
const {historicalGranularity}=require('../src/data/historicalGranularity.ts');
const {directRelations,personRelationRows,relationPair}=require('../src/data/personRelations.ts');
const root=path.join(__dirname,'..'),incoming=path.join(root,'docs','content-audit-incoming'),target=path.join(root,'src','data','contentAudit','reviews.json'),ledgerPath=path.join(root,'docs','content-audit-ledger.json');
const dispositions=new Set(['verified','disputed','insufficient','tradition','literary']);
const dimensions=['time','people','background','course','outcome','evidence'];
const eventById=new Map(EVENTS.map(e=>[e.id,e])),chapters=new Map(CHAPTERS.map(c=>[c.id,c])),people=new Set(PEOPLE.map(p=>p.id));
const articles=[],relations=[],articleIndex=new Map(),relationIndex=new Map(),oldCitations=new Map(EVENTS.map(e=>[e.id,articleCitations(e)])),pairs=new Map(directRelations.map(t=>[relationPair(t[0],t[1]),t]));
function requireText(value,label){assert.ok(typeof value==='string'&&value.trim().length>0,'Missing '+label)}
function sourceKey(url){requireText(url,'source URL');const u=new URL(url);assert.equal(u.protocol,'https:','only https source records (no navigation)');return decodeURI(u.href);}
function verifySource(source,label){requireText(source.title,label+' title');requireText(source.locator,label+' locator');sourceKey(source.url);if(source.chapterId||source.anchor){assert.ok(source.chapterId&&source.anchor,label+' complete offline anchor');const chapter=chapters.get(source.chapterId);assert.ok(chapter,label+' unknown chapter');assert.equal(chapter.classicalBlocks.filter(b=>b.text.includes(source.anchor)).length,1,label+' offline anchor must match exactly one block');}if(source.quote!==undefined)requireText(source.quote,label+' quote');}
function verifyDisposition(item,label){assert.ok(dispositions.has(item.disposition),label+' invalid disposition');requireText(item.reason,label+' reason');}
function verifyDate(date,label){assert.match(date,/^\d{4}-\d{2}-\d{2}$/,label+' review date');assert.ok(!Number.isNaN(Date.parse(date)),label+' invalid review date')}
function validateArticle(a,file){
 const label=file+' '+a.eventId,e=eventById.get(a.eventId);assert.ok(e,label+' unknown article');assert.ok(!articleIndex.has(a.eventId),label+' duplicate article');verifyDate(a.reviewedAt,label);
 assert.ok(a.dimensions&&typeof a.dimensions==='object',label+' review dimensions');for(const d of dimensions)requireText(a.dimensions[d],label+' dimension '+d);
 assert.ok(Array.isArray(a.claims)&&a.claims.length,label+' no reviewed claims');
 const ids=new Set(),sectionNames=new Set(eventArticles[a.eventId.slice(6)].sections.map(s=>s.title));for(const c of a.claims){
  requireText(c.id,label+' claim ID');assert.ok(!ids.has(c.id),label+' duplicate claim ID');ids.add(c.id);requireText(c.sectionTitle,label+' section title');
  assert.ok(sectionNames.has(c.sectionTitle)||['摘要','概述','时间','人物','背景','经过','结果','影响','史料边界','阅读提示','全文','纪年','文章概述','正文','事件简介'].includes(c.sectionTitle),label+' unknown section: '+c.sectionTitle);
  requireText(c.claim,label+' claim');verifyDisposition(c,label+' '+c.id);assert.ok(Array.isArray(c.sources),label+' sources array');
  if(c.disposition==='verified'||c.disposition==='disputed')assert.ok(c.sources.length,label+' checked claim needs source');
  for(const s of c.sources)verifySource(s,label+' '+c.id);if(c.correction!==undefined)requireText(c.correction,label+' correction');
 }
 assert.ok(Array.isArray(a.citations),label+' citation array');
 const old=new Map(oldCitations.get(a.eventId).map(c=>[sourceKey(c.url),c])),seen=new Set();
 for(const c of a.citations){const key=sourceKey(c.url),previous=old.get(key);assert.ok(previous,label+' not an existing citation: '+c.url);assert.ok(!seen.has(key),label+' duplicate citation: '+c.url);seen.add(key);verifyDisposition(c,label+' citation '+c.url);if(c.retainPriorEvidence)assert.ok(c.disposition==='insufficient'&&previous.evidence.status.startsWith('本轮核对'),label+' prior evidence retention requires real older checked evidence');if(c.disposition==='verified'||c.disposition==='disputed'){const precise=a.claims.flatMap(claim=>claim.sources).find(s=>sourceKey(s.url)===key||sourceKey(s.url).startsWith(key+'/')||sourceKey(s.url).startsWith(key+'#'));requireText(c.locator??precise?.locator,label+' precise citation locator');// A citation-specific reason + locator can independently record its exact supporting conclusion.
    assert.ok(previous.evidence.status.startsWith('本轮核对')||a.claims.some(claim=>claim.sources.some(s=>sourceKey(s.url)===key||sourceKey(s.url).startsWith(key+'/')||sourceKey(s.url).startsWith(key+'#')))||c.reason.trim().length>=8,label+' checked citation must state the concrete conclusion');}}
 assert.equal(seen.size,old.size,label+' all original citations must receive an explicit assessment');
 articleIndex.set(a.eventId,a);articles.push(a);
}
function validateRelation(r,file){
 const key=relationPair(r.a,r.b),label=file+' '+key,tie=pairs.get(key);assert.ok(tie,label+' unknown relation');assert.ok(tie[0]===r.a&&tie[1]===r.b,label+' incorrect tuple direction');assert.ok(people.has('person-'+r.a)&&people.has('person-'+r.b),label+' invalid identities');assert.ok(!relationIndex.has(key),label+' duplicate pair');verifyDate(r.reviewedAt,label);verifyDisposition(r,label);if(r.priorEvidenceOnly){const old=personRelationRows('person-'+r.a).find(x=>x.id==='person-'+r.b);assert.ok(['verified','disputed'].includes(r.disposition)&&old?.evidence.status.startsWith('本轮核对'),label+' prior-only review requires a real prior checked relationship');if(old.evidence.status==='本轮核对·有争议')assert.equal(r.disposition,'disputed',label+' prior-only review may not remove dispute');}if(r.retainPriorEvidence){const old=personRelationRows('person-'+r.a).find(x=>x.id==='person-'+r.b);assert.ok(r.disposition==='insufficient'&&old?.evidence.status.startsWith('本轮核对'),label+' prior evidence retention requires older checked evidence');}requireText(r.claim,label+' claim');assert.ok(Array.isArray(r.sources),label+' sources array');if(r.disposition==='verified'||r.disposition==='disputed')assert.ok(r.sources.length,label+' checked relation needs source');for(const source of r.sources)verifySource(source,label);if(r.forwardLabel!==undefined||r.reverseLabel!==undefined){assert.ok(['verified','disputed','tradition','literary'].includes(r.disposition)||(r.disposition==='insufficient'&&r.contextOnly===true&&r.category==='其他史事关联'),label+' insufficient label change allowed only for explicit contextual narrowing');requireText(r.forwardLabel,label+' forward label');requireText(r.reverseLabel,label+' reverse label');}if(r.category!==undefined)requireText(r.category,label+' category');relationIndex.set(key,r);relations.push(r);
}
for(const file of fs.readdirSync(incoming).filter(f=>/^(articles|relations)-.+\.json$/.test(f)&&(!process.argv.includes('--pilot-only')||f.endsWith('-pilot.json'))).sort()){
 const rows=JSON.parse(fs.readFileSync(path.join(incoming,file),'utf8').replace(/^\uFEFF/,''));assert.ok(Array.isArray(rows),file+' must contain an array');
 for(const row of rows)(file.startsWith('articles-')?validateArticle:validateRelation)(row,file);
}
articles.sort((a,b)=>a.eventId.localeCompare(b.eventId));relations.sort((a,b)=>relationPair(a.a,a.b).localeCompare(relationPair(b.a,b.b)));
function originalDisposition(evidence){
 if(evidence.status==='本轮核对')return {disposition:'verified',state:'legacy-reviewed',reason:evidence.claim,reviewedAt:evidence.reviewedAt};
 if(evidence.status==='本轮核对·有争议')return {disposition:'disputed',state:'legacy-reviewed',reason:evidence.claim,reviewedAt:evidence.reviewedAt};
 if(evidence.status==='传说')return {disposition:'tradition',state:'legacy-classified',reason:evidence.claim};
 if(evidence.status==='演义')return {disposition:'literary',state:'legacy-classified',reason:evidence.claim};
 if(evidence.status==='存疑')return {disposition:'disputed',state:'legacy-classified',reason:evidence.claim};
 return {disposition:null,state:'pending-review',reason:'现有参考资料未提供已核对的具体结论对应；仍需逐条查证。'};
}
const citationLedger=[],articleLedger=[];
for(const event of EVENTS){
 const review=articleIndex.get(event.id),old=oldCitations.get(event.id),current=new Map((review?.citations??[]).map(c=>[sourceKey(c.url),c]));
 const rows=old.map((citation,index)=>{
  const found=current.get(sourceKey(citation.url)),prior=originalDisposition(citation.evidence);
  return {eventId:event.id,sourceId:event.id+'/source/'+index,url:citation.url,label:citation.label,priorStatus:citation.evidence.status,...(found?{disposition:found.disposition,state:'reviewed',reason:found.reason,locator:found.locator,retainPriorEvidence:found.retainPriorEvidence,reviewedAt:review.reviewedAt}:prior)};
 });citationLedger.push(...rows);
 articleLedger.push({eventId:event.id,title:event.title,level:historicalGranularity(event.id),sections:eventArticles[event.id.slice(6)].sections.map((s,i)=>({index:i,title:s.title})),legacyCheckedClaims:old.filter(c=>c.evidence.status.startsWith('本轮核对')).length,state:review?'reviewed':'pending-review',reviewedAt:review?.reviewedAt,dimensions:review?.dimensions,claimCount:review?.claims.length??0,citationCount:old.length,reviewedCitations:rows.filter(c=>c.state==='reviewed').length});
}
const relationLedger=directRelations.map(([a,b,fwd,rev])=>{const base=personRelationRows('person-'+a).find(row=>row.id==='person-'+b),review=relationIndex.get(relationPair(a,b));return {a,b,priorForward:fwd,priorReverse:rev,priorStatus:base.evidence.status,...(review?{state:'reviewed',disposition:review.disposition,reason:review.reason,claim:review.claim,retainPriorEvidence:review.retainPriorEvidence,contextOnly:review.contextOnly,priorEvidenceOnly:review.priorEvidenceOnly,reviewedAt:review.reviewedAt}:originalDisposition(base.evidence))};});
const counts=rows=>Object.fromEntries([...new Set(rows.map(r=>r.state))].map(state=>[state,rows.filter(r=>r.state===state).length]));
const dispositionCounts=rows=>Object.fromEntries([...dispositions].map(d=>[d,rows.filter(r=>r.disposition===d).length]));
const reviewedClaims=articles.flatMap(r=>r.claims),reviewedCitations=articles.flatMap(r=>r.citations);
const concretelyChecked=article=>article.claims.some(c=>c.disposition==='verified'||c.disposition==='disputed');
const summary={articles:counts(articleLedger),relations:counts(relationLedger),citations:counts(citationLedger),claims:reviewedClaims.length,articleTotal:articleLedger.length,relationTotal:relationLedger.length,citationTotal:citationLedger.length,
 claimDispositions:dispositionCounts(reviewedClaims),citationDispositions:dispositionCounts(reviewedCitations),relationDispositions:dispositionCounts(relations),
 retainedPriorEvidence:{citations:reviewedCitations.filter(c=>c.retainPriorEvidence).length,relations:relations.filter(r=>r.retainPriorEvidence).length,priorEvidenceOnlyRelations:relations.filter(r=>r.priorEvidenceOnly).length},
 reviewedArticlesWithConcreteClaims:articles.filter(concretelyChecked).length,
 reviewedMajorWithConcreteClaims:articles.filter(r=>historicalGranularity(r.eventId)==='major'&&concretelyChecked(r)).length,
 reviewedArticlesWithoutConcreteClaims:articles.filter(r=>!concretelyChecked(r)).map(r=>r.eventId)};

const outputs=[[target,{articles,relations}],[ledgerPath,{summary,articles:articleLedger,relations:relationLedger,citations:citationLedger}]];
for(const [file,data] of outputs){const content=JSON.stringify(data,null,2)+'\n';if(process.argv.includes('--check'))assert.ok(fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n')===content,'Stale generated audit: '+file);else fs.writeFileSync(file,content);}
if(process.argv.includes('--complete')){assert.equal(articles.length,EVENTS.length,'Not all articles have independent review records');assert.equal(relations.length,directRelations.length,'Not all relations have independent review records');assert.equal(citationLedger.filter(r=>r.state==='reviewed').length,citationLedger.length,'All original references require explicit current classification');}
if(process.argv.includes('--pilot')){assert.ok(articles.length>=15,'15 article pilot incomplete');assert.ok(relations.length>=30,'30 relation pilot incomplete');}
console.log(JSON.stringify(summary));
