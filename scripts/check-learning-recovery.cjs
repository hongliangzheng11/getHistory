// Synthetic local-state recovery and backup validation, isolated in-memory adapters.
const assert=require('node:assert/strict'), fs=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,esModuleInterop:true}}).outputText,f);
const {DEFAULT_STATE,parseState,parseLocalState,STORAGE_KEY,LEGACY_KEY,recordAnswer}=require('../src/context/learning.ts');
const {serializeLearningBackup,parseLearningBackup}=require('../src/context/learningBackup.ts');
const state=recordAnswer({...DEFAULT_STATE,favorites:['event-guandu'],readItems:['event-guandu'],recentItems:['event-guandu'],positions:{'shiji-001':2},positionHeadings:{'event-guandu':'heading'},darkMode:true},'dazexiang',true,20000);
const invalids=[{attempts:1_000_000_001},{correct:0},{stage:0},{due:19999},{day:2_932_897},{attempts:0},{lastCorrect:false}];
for(const edit of invalids){const broken={...state,quiz:{...state.quiz,invalid:{...state.quiz.dazexiang,...edit}}}; const raw=JSON.stringify(broken);assert.throws(()=>parseState(raw));assert.equal(parseLocalState(raw).isolated,1);assert.deepEqual(parseLocalState(raw).state,state);assert.throws(()=>parseLearningBackup(JSON.stringify({format:'guanshi-learning-backup',version:1,exportedAt:'2026-12-25T00:00:00.000Z',state:broken})));}
const broken={...state,favorites:['event-guandu','constructor','event-guandu'],positions:{...state.positions,bad:-1},quiz:{...state.quiz,invalid:{...state.quiz.dazexiang,due:19999}},lastRound:{day:20000,total:0,score:0}};
const raw=JSON.stringify(broken);const checked=parseLocalState(raw);assert.equal(checked.isolated,5);assert.deepEqual(checked.state,state);assert.deepEqual(parseLearningBackup(serializeLearningBackup(checked.state)).state,state);
assert.throws(()=>parseLocalState('{'));assert.throws(()=>parseLocalState('{}'));
const legacy={favorites:['person-shun'],recentItems:[],readItems:['shiji-001'],darkMode:false,fontScale:1};assert.equal(parseLocalState(JSON.stringify(legacy),true).isolated,0);assert.deepEqual(parseLocalState(JSON.stringify(legacy),true).state.recentItems,['shiji-001']);
const {applyLearningUpdates}=require('../src/context/learningWrites.ts');
const full=Array.from({length:20000},(_,i)=>'legacy-'+i);
const validFull=parseLearningBackup(serializeLearningBackup({...DEFAULT_STATE,favorites:full})).state;
const addFavorite=s=>({...s,favorites:[...s.favorites,'event-guandu']});
const removeFavorite=s=>({...s,favorites:s.favorites.slice(1)});
const addRead=s=>({...s,readItems:[...s.readItems,'event-guandu']});
let guarded=applyLearningUpdates(validFull,[addFavorite,addRead]);assert.equal(guarded.rejected,1);assert.deepEqual(guarded.state.favorites,full);assert.deepEqual(guarded.state.readItems,['event-guandu']);assert.doesNotThrow(()=>serializeLearningBackup(guarded.state));
guarded=applyLearningUpdates(guarded.state,[removeFavorite,addFavorite]);assert.equal(guarded.rejected,0);assert.equal(guarded.state.favorites.length,20000);assert.ok(guarded.state.favorites.includes('event-guandu'));
for(const field of ['readItems','recentItems']){const old={...DEFAULT_STATE,[field]:full};const result=applyLearningUpdates(old,[state=>({...state,[field]:[...state[field],'event-guandu']})]);assert.equal(result.rejected,1);assert.equal(result.state,old);}
for(const field of ['positions','positionHeadings','quiz']){const entry=field==='positions'?2:field==='positionHeadings'?'heading':state.quiz.dazexiang;const old={...DEFAULT_STATE,[field]:Object.fromEntries(full.map(id=>[id,entry]))};const result=applyLearningUpdates(old,[s=>({...s,[field]:{...s[field],'event-guandu':entry}})]);assert.equal(result.rejected,1);assert.equal(result.state,old);}
const huge={...DEFAULT_STATE,favorites:Array.from({length:7000},(_,i)=>'legacy-'+i+'-'+String.fromCodePoint(0x53f2).repeat(60))};
const oversizedUpdate=s=>({...s,readItems:Array.from({length:7000},(_,i)=>'new-'+i+'-'+String.fromCodePoint(0x53f2).repeat(60))});
assert.doesNotThrow(()=>serializeLearningBackup(huge));const oversizedLocal=applyLearningUpdates(huge,[oversizedUpdate]);assert.equal(oversizedLocal.rejected,0);assert.throws(()=>serializeLearningBackup(oversizedLocal.state),/2 MiB/);const reduced=applyLearningUpdates(oversizedLocal.state,[s=>({...s,readItems:[]})]);assert.equal(reduced.rejected,0);assert.doesNotThrow(()=>serializeLearningBackup(reduced.state));
console.log('Learning mutation boundary passed: all six bounded fields, large local state can be reduced until exportable, rejected update does not prevent valid updates and removal permits retry.');
const backend=new Map();let fail=false;const writes=[];
const Module=require('module'),load=Module._load;
Module._load=function(name,...args){if(name==='expo-sqlite/kv-store')return {getItem:k=>Promise.resolve(backend.get(k)??null),setItem:(k,v)=>{writes.push(k);if(fail&&k.startsWith('visual-shiji.learning-state.quarantine.'))return Promise.reject(Error('synthetic quota'));backend.set(k,v);return Promise.resolve();}};return load.call(this,name,...args);};
const {recoverLocalState,QUARANTINE_PREFIX}=require('../src/context/learningRecovery.ts');Module._load=load;
(async()=>{
 backend.set(STORAGE_KEY,raw);fail=true;await assert.rejects(recoverLocalState());assert.equal(backend.get(STORAGE_KEY),raw);assert.equal(writes.length,1);assert.ok(writes[0].startsWith(QUARANTINE_PREFIX));
 fail=false;writes.length=0;const restored=await recoverLocalState();assert.deepEqual(restored.saved,state);assert.equal(restored.isolated,5);assert.equal(backend.get(writes[0]),raw);assert.equal(writes[1],STORAGE_KEY);
 writes.length=0;assert.equal((await recoverLocalState()).isolated,0);assert.equal(writes.length,0);
 backend.set(STORAGE_KEY,'{');await assert.rejects(recoverLocalState());assert.equal(backend.get(STORAGE_KEY),'{');assert.equal(writes.length,0);
 backend.delete(STORAGE_KEY);backend.set(LEGACY_KEY,JSON.stringify(legacy));assert.equal((await recoverLocalState()).migrated,true);assert.equal(backend.get(LEGACY_KEY),JSON.stringify(legacy));
 console.log('Learning recovery passed: 7 inconsistent-record cases, strict explicit imports, field isolation, raw archive-before-write, no writes on malformed JSON, legacy unchanged.');
})().catch(e=>{console.error(e);process.exitCode=1;});
