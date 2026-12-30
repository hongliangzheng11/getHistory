const assert=require('node:assert/strict'),fs=require('fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,target:9,esModuleInterop:true}}).outputText,f);
const {DEFAULT_STATE,parseState,recordAnswer}=require('../src/context/learning.ts');
const {serializeLearningBackup,parseLearningBackup,mergeLearningState}=require('../src/context/learningBackup.ts');
const {applyLearningUpdates}=require('../src/context/learningWrites.ts');
const {validTimelineName,setTimelineMembership,renameTimeline,deleteTimeline}=require('../src/context/personalKnowledge.ts');
const base=recordAnswer({...DEFAULT_STATE,notes:{'event-red-cliffs':'私人理解','event-guandu|event-red-cliffs':'两次史事之间的联系','shiji-001#1':'原典笔记'},favorites:['event-red-cliffs'],recentItems:['event-red-cliffs'],readItems:['event-red-cliffs'],positions:{'shiji-001':1}},'three-red-cliffs',false,100);
let s=setTimelineMembership(base,'三国','event-red-cliffs',true);
s=setTimelineMembership(s,'三国','event-guandu',true);
assert.deepEqual(s.timelines.三国,['event-red-cliffs','event-guandu']);
assert.equal(setTimelineMembership(s,'三国','event-guandu',true),s);
assert.equal(setTimelineMembership(s,'三国','event-not-in-catalog',true),s);
for(const name of ['',' 史 ','constructor','__proto__','prototype','x'.repeat(41)]){assert(!validTimelineName(name));assert.equal(setTimelineMembership(s,name,'event-guandu',true),s)}
s=setTimelineMembership(s,'秦汉','event-hanxin-appointed',true);
assert(s.timelines.秦汉);
assert.equal(renameTimeline(s,'三国','秦汉'),s);
s=renameTimeline(s,'三国','三国大事');assert(!s.timelines.三国);assert.equal(s.timelines.三国大事.length,2);
s=setTimelineMembership(s,'三国大事','event-red-cliffs',false);
s=setTimelineMembership(s,'三国大事','event-guandu',false);assert.deepEqual(s.timelines.三国大事,[]);
assert.deepEqual(parseState(JSON.stringify(s)),s);
assert.deepEqual(parseLearningBackup(serializeLearningBackup(s)).state,s);
const beforeDelete=s;
s=deleteTimeline(s,'三国大事');assert(!s.timelines.三国大事);assert.deepEqual(s.timelines.秦汉,beforeDelete.timelines.秦汉);
for(const k of ['notes','favorites','readItems','recentItems','positions','quiz'])assert.deepEqual(s[k],base[k]);
assert.equal(applyLearningUpdates(s,[x=>renameTimeline(x,'秦汉','我的秦汉')]).rejected,0);
const merged=mergeLearningState(s,beforeDelete);assert.deepEqual(parseLearningBackup(serializeLearningBackup(merged)).state,merged);
console.log('P9 personal knowledge: empty collections retained, unique rename/remove, safe names, notes+relations+old learning saved, local/backup roundtrip passed.');


