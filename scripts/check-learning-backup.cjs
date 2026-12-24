/* node-only synthetic fixture; never loads real user storage */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,esModuleInterop:true}}).outputText,f);
const { DEFAULT_STATE, recordAnswer,parseState,dayLabel,MAX_QUIZ_ATTEMPTS } = require('../src/context/learning.ts');
const { BACKUP_FORMAT, BACKUP_VERSION, BACKUP_LIMIT, serializeLearningBackup, parseLearningBackup, restoreState, mergeLearningState, backupStats, RESTORE_POINT_KEY } = require('../src/context/learningBackup.ts');
const copy = x=>JSON.parse(JSON.stringify(x));
const fixture = (overrides={})=>({...copy(DEFAULT_STATE),...overrides});
const q1='dazexiang',q2='ziying';
let a=fixture({favorites:['event-old','person-old'],readItems:['event-old'],recentItems:['event-old','person-old'],positions:{'event-old':2},positionHeadings:{'event-old':'old heading'},darkMode:true,fontScale:1.12});
a=recordAnswer(a,q1,true,20000,{day:20000,score:1,total:1});
let b=fixture({favorites:['event-new','event-old'],readItems:['event-new'],recentItems:['event-new','event-old'],positions:{'event-old':1,'event-new':3},positionHeadings:{'event-old':'wrong heading','event-new':'new heading'}});
b=recordAnswer(b,q1,false,20001,{day:20001,score:0,total:1});
b=recordAnswer(b,q2,true,20001);
const raw=serializeLearningBackup(b,new Date('2026-11-01T00:00:00.000Z'));
const parsed=parseLearningBackup(raw);
assert.equal(parsed.format,BACKUP_FORMAT);
assert.equal(parsed.version,BACKUP_VERSION);
assert.deepEqual(parsed.state,b);
assert.deepEqual(restoreState(a,parsed,'replace'),b);
const merged=restoreState(a,parsed,'merge');
assert.equal(merged.darkMode,true);
assert.equal(merged.fontScale,1.12);
assert.deepEqual(merged.favorites,['event-new','event-old','person-old']);
assert.deepEqual(merged.readItems,['event-new','event-old']);
assert.deepEqual(merged.recentItems,['event-old','person-old','event-new']);
assert.deepEqual(merged.positions,{'event-old':2,'event-new':3});
assert.deepEqual(merged.positionHeadings,{'event-old':'old heading','event-new':'new heading'});
assert.equal(merged.quiz[q1].day,20001);
assert.equal(merged.quiz[q1].attempts,1); // overlapping historical snapshots must not double-count
assert.equal(merged.quiz[q1].lastCorrect,false);
assert.equal(merged.quiz[q2].correct,1);
assert.deepEqual(merged.lastRound,b.lastRound);
assert.deepEqual(backupStats(merged),{favorites:3,read:2,recent:3,positions:2,quiz:2});
assert.deepEqual(mergeLearningState(merged,b),merged); // idempotent
const localNoHeading=fixture({positions:{'event-old':2}});
assert.equal(mergeLearningState(localNoHeading,b).positionHeadings['event-old'],undefined);
assert.equal(a.positions['event-old'],2); // no mutation
const broken=(edit)=>{const obj=JSON.parse(raw);edit(obj);assert.throws(()=>parseLearningBackup(JSON.stringify(obj)));};
broken(o=>o.version=2);
broken(o=>o.format='unrelated');
broken(o=>o.extra=true);
broken(o=>o.exportedAt='not a date');
broken(o=>o.state.readItems.push('event-new'));
broken(o=>o.state.fontScale=2);
broken(o=>o.state.positions['event-new']=-1);
broken(o=>o.state.quiz[q1].correct=100);
broken(o=>o.state.quiz[q1].due=0);
broken(o=>o.state.quiz[q1].stage=5);
broken(o=>o.state.lastRound.total=0);
broken(o=>o.state.quiz[q1].attempts=Number.MAX_SAFE_INTEGER);
broken(o=>o.state.quiz[q1].due=Number.MAX_SAFE_INTEGER);
broken(o=>o.state.quiz[q1].day=Number.MAX_SAFE_INTEGER);
broken(o=>o.state.lastRound.day=Number.MAX_SAFE_INTEGER);
assert.equal(dayLabel(Number.MAX_SAFE_INTEGER,20000),'日期异常');
const saturated=fixture({quiz:{[q1]:{attempts:MAX_QUIZ_ATTEMPTS,correct:MAX_QUIZ_ATTEMPTS,lastCorrect:true,stage:5,day:20000,due:20030}}});
const nextAtLimit=recordAnswer(saturated,q1,true,20031);
assert.equal(nextAtLimit.quiz[q1].attempts,MAX_QUIZ_ATTEMPTS);
assert.deepEqual(parseState(JSON.stringify(nextAtLimit)),nextAtLimit);
assert.deepEqual(parseLearningBackup(serializeLearningBackup(nextAtLimit)).state,nextAtLimit);
const hugeA=fixture({favorites:Array.from({length:7000},(_,i)=>'old-'+i+'-'+ '甲'.repeat(60))});
const hugeB=fixture({favorites:Array.from({length:7000},(_,i)=>'new-'+i+'-'+ '乙'.repeat(60))});
const hugeRawA=serializeLearningBackup(hugeA),hugeRawB=serializeLearningBackup(hugeB);
assert.ok(Buffer.byteLength(hugeRawA)<BACKUP_LIMIT&&Buffer.byteLength(hugeRawB)<BACKUP_LIMIT);
const hugeBackup=parseLearningBackup(hugeRawB);
assert.throws(()=>restoreState(hugeA,hugeBackup,'merge'),/2 MiB/);
assert.deepEqual(restoreState(hugeA,hugeBackup,'replace'),hugeB);
broken(o=>o.state.positionHeadings['event-old']='');
broken(o=>Object.defineProperty(o.state.positions,'__proto__',{value:1,enumerable:true}));
broken(o=>Object.defineProperty(o.state.quiz,'constructor',{value:o.state.quiz[q2],enumerable:true}));
broken(o=>o.state.favorites.push('toString'));
assert.throws(()=>parseLearningBackup('not JSON'));
assert.throws(()=>parseLearningBackup('x'.repeat(BACKUP_LIMIT+1)));
assert.throws(()=>parseLearningBackup('史'.repeat(BACKUP_LIMIT/2)));
assert.throws(()=>restoreState(a,parsed,'bad'));

// Simulated storage backend; exercise rollback order and failed writes using actual adapters.
const KEY='synthetic-learning-state';
const fakeStore=()=>{
  const map=new Map([[KEY,JSON.stringify(a)]]);
  let fail;
  const order=[];
  return {
    map,order,setFail:key=>{fail=key;}, getItem:key=>map.get(key)??null,
    setItem:(key,value)=>{order.push(key);if(fail===key) throw new Error('simulated write error');map.set(key,value);},
  };
};
const backup={key:RESTORE_POINT_KEY,snapshot:current=>serializeLearningBackup(JSON.parse(current))};
const update=old=>JSON.stringify(restoreState(JSON.parse(old),parsed,'replace'));
async function checkAdapter(adapter, store) {
  const initial=store.map.get(KEY);
  store.setFail(RESTORE_POINT_KEY);
  await assert.rejects(adapter.updateItem(KEY,update,backup));
  assert.equal(store.map.get(KEY),initial);
  assert.deepEqual(store.order,[RESTORE_POINT_KEY]); // do not attempt primary write
  store.order.length=0;
  store.setFail(KEY);
  await assert.rejects(adapter.updateItem(KEY,update,backup));
  assert.equal(store.map.get(KEY),initial);
  assert.deepEqual(store.order,[RESTORE_POINT_KEY,KEY]);
  assert.deepEqual(parseLearningBackup(store.map.get(RESTORE_POINT_KEY)).state,a);
  store.order.length=0;
  store.setFail(undefined);
  const next=await adapter.updateItem(KEY,update,backup);
  assert.deepEqual(JSON.parse(next),b);
  assert.deepEqual(JSON.parse(store.map.get(KEY)),b);
  assert.deepEqual(parseLearningBackup(store.map.get(RESTORE_POINT_KEY)).state,a);
  assert.deepEqual(store.order,[RESTORE_POINT_KEY,KEY]);
  // Undo the successful import; the new restore point keeps the replaced data.
  const undo=parseLearningBackup(store.map.get(RESTORE_POINT_KEY));
  await adapter.updateItem(KEY,old=>JSON.stringify(restoreState(JSON.parse(old),undo,'replace')),backup);
  assert.deepEqual(JSON.parse(store.map.get(KEY)),a);
  assert.deepEqual(parseLearningBackup(store.map.get(RESTORE_POINT_KEY)).state,b);
  // Parsing or validation failure preempts both writes.
  store.order.length=0;
  await assert.rejects(adapter.updateItem(KEY,()=>{throw new Error('invalid');},backup));
  assert.equal(store.order.length,0);
  assert.deepEqual(JSON.parse(store.map.get(KEY)),a);
  const oldRollback=store.map.get(RESTORE_POINT_KEY);
  store.map.set(KEY,JSON.stringify(hugeA));store.order.length=0;
  await assert.rejects(adapter.updateItem(KEY,old=>JSON.stringify(restoreState(JSON.parse(old),hugeBackup,'merge')),backup),/2 MiB/);
  assert.equal(store.order.length,0);
  assert.deepEqual(JSON.parse(store.map.get(KEY)),hugeA);
  assert.equal(store.map.get(RESTORE_POINT_KEY),oldRollback);
}
(async()=>{
  const web=fakeStore();
  Object.defineProperty(globalThis,'window',{configurable:true,value:{localStorage:web}});
  Object.defineProperty(globalThis,'navigator',{configurable:true,value:{locks:{request:(_key,write)=>Promise.resolve().then(write)}}});
  await checkAdapter(require('../src/context/storage.web.ts').default,web);
  const native=fakeStore();
  const Module=require('module'),oldLoad=Module._load;
  Module._load=function(name,...args){if(name==='expo-sqlite/kv-store')return {getItem:k=>Promise.resolve(native.getItem(k)),setItem:(k,v)=>Promise.resolve().then(()=>native.setItem(k,v))};return oldLoad.call(this,name,...args);};
  let adapter;
  try {adapter=require('../src/context/storage.ts').default;} finally {Module._load=oldLoad;}
  await checkAdapter(adapter,native);
  console.log('Learning backup verified: strict envelope and state validation, 2 MiB limit, merge/replace/idempotence, reading headings and review statistics, Web/native adapter simulated backup-first failure and undo.');
})().catch(e=>{console.error(e);process.exitCode=1;});

