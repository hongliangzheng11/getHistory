const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(m,p)=>m._compile(ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:{module:1,target:9,esModuleInterop:true}}).outputText,p);
const {eventContracts,eventContractById}=require('../src/data/eventContract.ts');
const {periods}=require('../src/data/timelinePeriods.ts');
const {periodSnapshots,eventSnapshots,snapshotYears,threeSnapshots}=require('../src/data/knowledgeSnapshots.ts');
const {knowledgePathFor,authoredPaths,relationLabel,claimReadingTarget}=require('../src/data/knowledgePaths.ts');
const {articleAuditFor}=require('../src/data/contentAudit.ts');
const major=eventContracts.filter(r=>r.level==='major');assert.equal(major.length,213);assert.equal(authoredPaths.length,213);
const authoredMap=new Map(authoredPaths.map(x=>[x.eventId,x]));assert.equal(authoredMap.size,213);
let paths=0,relations=0,claimRefs=0,causal=0,ordinary=0,snapshotCount=0,exactCoverage=0,maxGap=0;
for(const row of eventContracts){
 const path=knowledgePathFor(row.id);assert.ok(path?.links.length,row.id+' no meaningful history context');paths++;relations+=path.links.length;
 if(row.level==='major')assert.equal(path.links,authoredMap.get(row.id).links,row.id+' must use independently curated path');
 else{ordinary++;assert.equal(path.links.length,1);assert.equal(eventContractById.get(path.links[0].eventId).level,'major');assert.equal(path.links[0].relation,'context');}
 const seen=new Set();
 for(const link of path.links){
  assert.ok(eventContractById.has(link.eventId));assert.notEqual(link.eventId,row.id);assert.ok(!seen.has(link.eventId));seen.add(link.eventId);assert.ok(link.note&&relationLabel(row.id,link));
  if(['cause','consequence'].includes(link.relation)){causal++;assert.ok(link.claimRefs.length);}
  for(const ref of link.claimRefs){claimRefs++;const claim=articleAuditFor(ref.eventId).claims.find(c=>c.id===ref.claimId);assert.ok(claim);if(['background','cause','consequence'].includes(link.relation))assert.equal(claim.disposition,'verified');const target=claimReadingTarget(ref);assert.equal(target.id,ref.eventId);if(target.section!==undefined)assert.equal(eventContractById.get(target.id).sectionRefs[Number(target.section)].title,claim.sectionTitle);}
 }
 const comparison=eventSnapshots(row.id);
 if(!row.time.range){assert.equal(comparison,undefined,row.id+' undated editorial slot cannot become year');}
 if(!comparison)continue;
 snapshotCount++;assert.ok(comparison.snapshots.length>=1&&comparison.snapshots.length<=3);
 const [start,end]=row.time.range;let overlaps=0,previous=-Infinity;
 for(const snap of comparison.snapshots){
  const [a,b]=snapshotYears(snap.year);assert.ok(a!==0&&b!==0&&a<=b&&a>=previous);previous=a;
  const gap=a>end?a-end:b<start?start-b:0;maxGap=Math.max(maxGap,gap);assert.ok(gap<=30,row.id+' unrelated distant snapshot '+snap.year);
  if(gap===0)overlaps++;
  assert.equal(comparison.yearRoles[snap.year],b<start?'事件之前':a>end?'事件之后':'时间范围交叠');
 }
 assert.equal(comparison.hasOverlap,overlaps>0);if(comparison.hasOverlap){exactCoverage++;const s=comparison.snapshots[comparison.initialIndex],r=snapshotYears(s.year);assert.ok(r[0]<=end&&r[1]>=start);}
 assert.ok(comparison.initialIndex>=0&&comparison.initialIndex<comparison.snapshots.length);
}
assert.equal(paths,482);assert.equal(ordinary,269);assert.equal(relations,694);assert.equal(claimRefs,924);assert.equal(causal,21);
for(const p of periods){const rows=periodSnapshots(p.id);for(const snap of rows){const found=new Set();for(const [region,name,detail,slug] of snap.lanes){assert.ok(region&&name&&detail);assert.ok(!found.has(region));found.add(region);assert.ok(eventContractById.has('event-'+slug));}for(const source of snap.evidence??[]){assert.ok(source.title&&source.locator&&source.url.startsWith('https://'));}}}
assert.equal(threeSnapshots.length,7);
assert.equal(periodSnapshots('western-han').length,3);assert.ok(periodSnapshots('qin').some(s=>s.year==='前221年'));assert.ok(periodSnapshots('republic').some(s=>s.year==='1912年'));
assert.deepEqual(eventSnapshots('event-jingkang').snapshots.map(s=>s.year),['1125年','1127年','1142年']);
assert.ok(eventSnapshots('event-red-cliffs').snapshots.some(s=>s.year==='208年'));
assert.deepEqual(eventSnapshots('event-seven-states').snapshots.map(s=>s.year),['前180年','前154年','前127年']);
assert.equal(eventSnapshots('event-five-emperors'),undefined);
assert.equal(eventSnapshots('event-audit-liangzhu'),undefined);
const silver=eventSnapshots('event-audit-daoguang-silver');assert.ok(!silver||!silver.hasOverlap,'no invented exact year');
console.log(JSON.stringify({major:major.length,paths,ordinary,relations,causal,claimRefs,snapshotCount,exactCoverage,maxGap,periodsWithSnapshots:periods.filter(p=>periodSnapshots(p.id).length).length,threeSnapshots:threeSnapshots.length}));
