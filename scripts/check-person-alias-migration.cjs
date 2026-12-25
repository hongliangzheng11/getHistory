const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,esModuleInterop:true}}).outputText,f);
const {PEOPLE,EVENTS,CHAPTERS,findLibraryItem}=require('../src/data/shiji.ts');
const {PERSON_ID_ALIASES}=require('../src/data/personIdentity.ts');
const {migratePersonAliases,PERSON_MIGRATION_ARCHIVE_PREFIX}=require('../src/context/personAliasMigration.ts');
const {DEFAULT_STATE,STORAGE_KEY,recordAnswer}=require('../src/context/learning.ts');
const {restoreState,parseLearningBackup,serializeLearningBackup}=require('../src/context/learningBackup.ts');
const {resolveDestination,planNavigation}=require('../src/navigationPolicy.ts');
assert.equal(PEOPLE.length,1205);
const oldIds=Object.keys(PERSON_ID_ALIASES);
for(const [alias,id] of Object.entries(PERSON_ID_ALIASES)){
 assert.equal(PEOPLE.some(p=>p.id===alias),false);
 assert.equal(findLibraryItem(alias),findLibraryItem(id));
 assert.ok(findLibraryItem(id).biography.length>=7);
 assert.equal(resolveDestination('/detail/'+alias).params.id,id);
 assert.deepEqual(planNavigation([{name:'detail/[id]',params:{id}}],resolveDestination('/detail/'+alias)),{action:'stay'});
}
assert.equal(PEOPLE.filter(p=>p.name==='\u5b59\u6b66').length,2);
assert.ok(findLibraryItem('person-meng-chang').eventIds.includes('event-me-latershu'));
assert.ok(findLibraryItem('person-meng-chang').eventIds.includes('event-song-unification'));
assert.ok(findLibraryItem('person-yeli-renrong').eventIds.includes('event-me-xixia-writing'));
assert.ok(findLibraryItem('person-yeli-renrong').eventIds.includes('event-xixia'));
assert.ok(!EVENTS.some(e=>(e.personIds||[]).some(id=>oldIds.includes(id))));
const alias=oldIds[0],stable=PERSON_ID_ALIASES[alias],otherAlias=oldIds[1],otherStable=PERSON_ID_ALIASES[otherAlias];
const original=recordAnswer({...DEFAULT_STATE,favorites:[alias,stable,otherAlias,'event-guandu'],readItems:[stable,alias],recentItems:[alias,stable,otherStable,otherAlias],positions:{[alias]:12,[stable]:4,[otherAlias]:8,[otherStable]:9,'event-guandu':2},positionHeadings:{[alias]:'old heading',[stable]:'stable heading',[otherAlias]:'older heading',[otherStable]:'recent heading'}},'dazexiang',true,20000);
const raw=JSON.stringify(original),out=migratePersonAliases(original);
assert.deepEqual(out.favorites,[stable,otherStable,'event-guandu']);assert.deepEqual(out.readItems,[stable]);assert.deepEqual(out.recentItems,[stable,otherStable]);
assert.deepEqual(out.positions,{[stable]:12,[otherStable]:9,'event-guandu':2});
assert.deepEqual(out.positionHeadings,{[stable]:'old heading',[otherStable]:'recent heading'});
assert.equal(out.quiz,original.quiz);assert.equal(JSON.stringify(original),raw);assert.equal(migratePersonAliases(out),out);
const backup=parseLearningBackup(serializeLearningBackup(original));
for(const mode of ['merge','replace']){const restored=restoreState(DEFAULT_STATE,backup,mode);assert.deepEqual(restored.favorites,out.favorites);assert.deepEqual(restored.quiz,out.quiz);assert.equal(restored.positions[stable],12);}
const backend=new Map(),writes=[];let fail=true;
const Module=require('module'),load=Module._load;
Module._load=function(name,...args){if(name==='expo-sqlite/kv-store')return {getItem:k=>Promise.resolve(backend.get(k)??null),setItem:(k,v)=>{writes.push(k);if(fail&&k.startsWith(PERSON_MIGRATION_ARCHIVE_PREFIX))return Promise.reject(Error('synthetic quota'));backend.set(k,v);return Promise.resolve();}};return load.call(this,name,...args);};
const {recoverLocalState}=require('../src/context/learningRecovery.ts');Module._load=load;
(async()=>{backend.set(STORAGE_KEY,raw);await assert.rejects(recoverLocalState());assert.equal(backend.get(STORAGE_KEY),raw);fail=false;writes.length=0;const restored=await recoverLocalState();assert.deepEqual(restored.saved,out);assert.equal(backend.get(writes[0]),raw);assert.ok(writes[0].startsWith(PERSON_MIGRATION_ARCHIVE_PREFIX));assert.equal(writes[1],STORAGE_KEY);writes.length=0;await recoverLocalState();assert.equal(writes.length,0);console.log('Person identity migration: all aliases, two distinct names, archive-before-write, data and quiz preservation passed.');})().catch(e=>{console.error(e);process.exitCode=1;});
