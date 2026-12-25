const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,target:9,esModuleInterop:true}}).outputText,f);
const {PEOPLE,findLibraryItem}=require('../src/data/shiji.ts');
const {PERSON_DOSSIERS,personDossier}=require('../src/data/personDossiers.ts');
const ids=new Set(), profiles=new Set();
for (const row of PERSON_DOSSIERS) {
  const p=findLibraryItem(row.id);
  assert.equal(p?.type,'person',row.id);
  assert.equal(p.id,row.id,'canonical '+row.id);
  assert.equal(p.name,row.name,row.id);
  assert.ok(!ids.has(row.id)&&!profiles.has(row.profile),row.id);
  ids.add(row.id); profiles.add(row.profile);
  assert.ok(row.profile.trim().length>=15&&row.profile.trim().length<=500,row.id);
  assert.ok(row.evidence.length,row.id);
  for(const ev of row.evidence) {
    assert.ok(ev.title&&ev.locator,row.id);
    if(ev.url) assert.match(ev.url,/^https:\/\//);
    if(ev.chapterId) {
      const ch=findLibraryItem(ev.chapterId);
      assert.equal(ch?.type,'chapter');
      assert.ok(ev.blockSeq===undefined||ch.classicalBlocks[ev.blockSeq-1],row.id);
    } else assert.equal(ev.blockSeq,undefined,row.id);
  }
  assert.equal(personDossier(row.id),row);
}
assert.equal(PEOPLE.length,1205);
const ledger=require('../docs/person-dossiers-review-016.json');
const ledgerIds=new Set();
let retained=0;
for(const row of ledger){
 const p=findLibraryItem(row.id);assert.equal(p?.type,'person',row.id);assert.equal(p.name,row.name,row.id);assert.ok(!ledgerIds.has(row.id),row.id);ledgerIds.add(row.id);
 const d=personDossier(row.id);
 if(row.status==='existing-local-profile-retained'){
  assert.ok(!d,row.id);assert.ok((p.biography??[]).join('').length>=100,row.id);retained++;
 } else {assert.equal(row.status,'new-profile-key-facts-reviewed');assert.ok(d,row.id);assert.equal(d.profile.length,row.newChars,row.id);assert.equal(d.evidence.length,row.sourceCount,row.id);}
}
assert.equal(ledgerIds.size,1205);assert.equal(ids.size,990);assert.equal(retained,215);assert.ok(PEOPLE.every(p=>ledgerIds.has(p.id)));
console.log(JSON.stringify({newDossiers:ids.size,retainedReviewedProfiles:retained,totalReviewed:ledgerIds.size,unaccounted:0}));
