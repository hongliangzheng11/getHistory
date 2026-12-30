const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
require.extensions['.ts']=(m,p)=>m._compile(ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:{module:1,target:9,esModuleInterop:true}}).outputText,p);
const {eventContracts,eventContractById}=require('../src/data/eventContract.ts');
const {articleAuditFor}=require('../src/data/contentAudit.ts');
const root=path.resolve(__dirname,'..'),incoming=path.join(root,'docs','content-audit-incoming'),output=path.join(root,'src','data','knowledgePaths.json');
const seen=new Set(),rows=[],counts={},allowed=new Set(['background','cause','consequence','sequence','context']);
for(const file of fs.readdirSync(incoming).filter(n=>/^paths-.+\.json$/.test(n)).sort()){
 const items=JSON.parse(fs.readFileSync(path.join(incoming,file),'utf8').replace(/^\uFEFF/,''));
 assert.ok(Array.isArray(items),file);
 for(const row of items){
  const current=eventContractById.get(row.eventId);assert.ok(current&&current.level==='major',file+' not a major '+row.eventId);assert.ok(!seen.has(row.eventId),file+' duplicate major '+row.eventId);seen.add(row.eventId);
  assert.ok(Array.isArray(row.links)&&row.links.length,row.eventId+' empty path');
  const targets=new Set();
  for(const link of row.links){
   const label=row.eventId+' -> '+link.eventId;
   assert.ok(eventContractById.has(link.eventId)&&link.eventId!==row.eventId,label+' bad target');
   assert.ok(!targets.has(link.eventId),label+' duplicate target');targets.add(link.eventId);
   assert.ok(allowed.has(link.relation)&&typeof link.note==='string'&&link.note.trim(),label+' invalid relation or explanation');
   const currentTime=current.time.range,targetTime=eventContractById.get(link.eventId).time.range;
   if(currentTime&&targetTime){if(['background','cause'].includes(link.relation))assert.ok(targetTime[0]<=currentTime[1],label+' later event cannot be its prior cause/background');if(link.relation==='consequence')assert.ok(targetTime[1]>=currentTime[0],label+' earlier event cannot be its consequence');}
   assert.ok(Array.isArray(link.claimRefs)&&link.claimRefs.length,label+' missing actual reviewed claim reference');
   for(const ref of link.claimRefs){
    const claim=articleAuditFor(ref.eventId)?.claims.find(c=>c.id===ref.claimId);
    assert.ok(claim,label+' invalid claim '+ref.eventId+'/'+ref.claimId);
    if(['cause','consequence','background'].includes(link.relation))assert.equal(claim.disposition,'verified',label+' causal/context background claim must be verified');
    else assert.ok(claim.disposition!=='insufficient',label+' contextual/sequence reference lacks evidence');
   }
   counts[link.relation]=(counts[link.relation]??0)+1;
  }
  rows.push(row);
 }
}
const major=eventContracts.filter(r=>r.level==='major');if(process.argv.includes('--complete'))assert.equal(seen.size,major.length,'not every major event has an independently curated path');
rows.sort((a,b)=>a.eventId.localeCompare(b.eventId));const text=JSON.stringify(rows,null,2)+'\n';
if(process.argv.includes('--check'))assert.ok(fs.readFileSync(output,'utf8').replace(/\r\n/g,'\n')===text,'stale generated paths');else fs.writeFileSync(output,text);
console.log(JSON.stringify({majorPaths:rows.length,totalMajor:major.length,links:rows.reduce((n,r)=>n+r.links.length,0),counts,claimRefs:rows.reduce((n,r)=>n+r.links.reduce((m,l)=>m+l.claimRefs.length,0),0)}));
