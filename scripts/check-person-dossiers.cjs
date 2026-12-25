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
console.log(JSON.stringify({reviewedDossiers:ids.size,total:PEOPLE.length,remaining:PEOPLE.length-ids.size}));

