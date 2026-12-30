const assert=require('node:assert/strict');
const fs=require('fs'), ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,esModuleInterop:true,target:9}}).outputText,f);
const {PEOPLE, EVENTS}=require('../src/data/shiji.ts'), {allTies,UNITS}=require('../src/data/units.ts');
const {verifiedRelations,directRelations,personRelationRows,sharedEvents,relationPair}=require('../src/data/personRelations.ts');
const keys=new Set(PEOPLE.map(p=>p.id.slice(7)));
const all=UNITS.flatMap(u=>u.ties);
for (const [a,b] of [...all,...verifiedRelations]) assert.ok(a!==b&&keys.has(a)&&keys.has(b),a+'/'+b);
assert.equal(new Set(directRelations.map(([a,b])=>relationPair(a,b))).size,directRelations.length);
for(const [a,b,fwd,rev,cat,src] of verifiedRelations){
 assert.ok(fwd&&rev&&cat&&src.trim());
 assert.equal(personRelationRows('person-'+a).find(x=>x.id==='person-'+b).source,src);
 assert.equal(personRelationRows('person-'+b).find(x=>x.id==='person-'+a).source,src);
}
const report=PEOPLE.map(p=> {
 const direct=personRelationRows(p.id), context=sharedEvents(p.id);
 for (const row of context) {
  const e=EVENTS.find(x=>x.id===row.eventId);
  assert.ok(e.personIds.includes(p.id));for(const id of row.people)assert.ok(id!==p.id&&e.personIds.includes(id));
 }
 return {id:p.id, direct:direct.length, context:context.length};
});
for(const [id,min] of [['guanyu',11],['caocao',15],['liubei',16],['qinshihuang',8],['li-shimin',21]])assert.ok(personRelationRows('person-'+id).length>=min,id);
console.log(JSON.stringify({people:PEOPLE.length,raw:all.length,oldPairs:allTies.length,newPairs:directRelations.length,curated:verifiedRelations.length,oldConnected: new Set(allTies.flatMap(t=>t.slice(0,2))).size,newConnected:report.filter(x=>x.direct).length,context:report.filter(x=>x.context).length,allCovered:report.filter(x=>x.direct||x.context).length,missing:report.filter(x=>!x.direct&&!x.context).map(x=>x.id)}));
const reversedPairs=[
['sp-90d1-5e84-516c','sp-5171-53d4-6bb5'],['sp-90d1-5e84-516c','sp-6b66-59dc'],['sp-90d1-5e84-516c','sp-90d1-6b66-516c'],['sp-5b8b-8944-516c','sp-76ee-5937'],['confucius','sp-5b50-8def'],['confucius','sp-5b50-8d21'],['confucius','sp-5189-6c42'],['confucius','sp-989c-56de'],['wuzixu','sp-4f0d-5962'],['wuzixu','sp-4f0d-5c1a'],['sp-9616-95fe','sp-592b-5dee'],['sp-7530-4e5e','sp-7530-5e38'],['tian-rong','tian-heng'],['jingdi','wendi'],['jingdi','wudi'],['caocao','caopi']];
for(const [a,b] of reversedPairs){
 const tie=directRelations.find(([x,y])=>relationPair(x,y)===relationPair(a,b));assert.ok(tie,a+'/'+b);
 const f=personRelationRows('person-'+tie[0]).find(r=>r.id==='person-'+tie[1]),r=personRelationRows('person-'+tie[1]).find(r=>r.id==='person-'+tie[0]);
 assert.equal(f.label,tie[3],a+'/'+b);assert.equal(r.label,tie[2],a+'/'+b);assert.deepEqual(f.evidence,r.evidence);
}
console.log('16 audited target-relative kinship/mentor pairs verified in both directions.');
