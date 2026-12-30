const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,target:9,esModuleInterop:true}}).outputText,f);
const {PEOPLE}=require('../src/data/shiji.ts');
const {directRelations,relationPair,auditedPersonRelationRows}=require('../src/data/personRelations.ts');
const {relations: audits}=require('../src/data/contentAudit/reviews.json');
const {eventContractById}=require('../src/data/eventContract.ts');
const {relationHistory,relationPhases}=require('../src/data/relationHistory.ts');
const {articleAuditFor}=require('../src/data/contentAudit.ts');
const {planNavigation,resolveDestination}=require('../src/navigationPolicy.ts');
const rowsByPerson=Object.fromEntries(PEOPLE.map(p=>[p.id,relationHistory(p.id)]));
const curated=new Set();
let stageCount=0,contextOnly=0,undated=0,shared=0;
for(const [a,b] of directRelations){
  const first='person-'+a,second='person-'+b;
  const left=rowsByPerson[first].find(row=>row.id===second),right=rowsByPerson[second].find(row=>row.id===first);
  assert(left&&right,relationPair(a,b));
  assert(left.audit&&right.audit,'audit missing '+relationPair(a,b));
  assert.deepEqual(left.changes,right.changes,relationPair(a,b));
  assert.deepEqual(left.shared.map(c=>c.id),right.shared.map(c=>c.id),relationPair(a,b));
  if(left.audit.contextOnly){contextOnly++;assert.equal(left.changes.length,0);}
  if(left.changes.length){
    assert.equal(left.audit.disposition,'verified');
    curated.add(relationPair(a,b));
    stageCount+=left.changes.length;
    assert.equal(left.changes.length,relationPhases[relationPair(a,b)].length);
    for(const phase of left.changes){
      const row=eventContractById.get(phase.event.id);
      assert(row&&phase.sources.length&&phase.label&&phase.summary);
      assert.equal(phase.time.dateLabel,row.event.date);
      const ids=phase.claimIds??[];
      for(const id of ids){
        const claim=articleAuditFor(row.id).claims.find(c=>c.id===id);
        assert.equal(claim?.disposition,'verified',row.id+'/'+id);
        assert(claim.sources.every(source=>phase.sources.some(s=>s.url===source.url&&s.locator===source.locator)));
      }
      assert(left.audit.sources.every(source=>phase.sources.some(s=>s.url===source.url&&s.locator===source.locator)));
    }
  }else undated++;
  for(const row of left.shared){assert(row.personIds.includes(first)&&row.personIds.includes(second));shared++;}
}
assert.equal(curated.size,Object.keys(relationPhases).length,'there must be no dropped phases');
assert.equal(directRelations.length,840);
assert.equal(audits.length,840);
for(const person of PEOPLE){
  const input=auditedPersonRelationRows(person.id).map(row=>row.id).sort();
  assert.deepEqual(rowsByPerson[person.id].map(row=>row.id).sort(),input);
}
const sun=rowsByPerson['person-liubei'].find(row=>row.id==='person-sunquan');
assert.deepEqual(sun.changes.map(p=>p.label),['联合抗曹','利益冲突与议和','联盟破裂','军事对抗']);
assert.deepEqual(sun.changes.map(p=>p.event.id),['event-red-cliffs','event-xiangshui','event-jingzhou','event-yiling']);
assert(!rowsByPerson['person-caocao'].some(r=>r.id==='person-sunquan'),'do not infer direct tie from shared period');
assert.deepEqual(relationHistory('invalid'),[]);
// A relation-network cycle must select an existing origin, not keep pushing.
const a=resolveDestination('/relations?id=person-liubei'),b=resolveDestination('/relations?id=person-sunquan');
const visits=[{name:'(tabs)',tab:'people',key:'root'},{...a,key:'A'},{...b,key:'B'}];
assert.deepEqual(planNavigation(visits,a),{action:'pop',count:1});
assert.deepEqual(planNavigation(visits,b),{action:'stay'});
console.log(JSON.stringify({directPairs:directRelations.length,curatedPairs:curated.size,documentedStages:stageCount,remainingWithoutDatedPhase:undated,contextOnly,sharedArticlePairs:shared,sourceAndReciprocalChecks:'passed'}));

