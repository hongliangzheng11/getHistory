const assert=require('node:assert/strict'),fs=require('fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,target:9,esModuleInterop:true}}).outputText,f);
const {UNITS}=require('../src/data/units.ts'),{topicFrames}=require('../src/data/topics/atlas.ts'),{resolveDestination,planNavigation}=require('../src/navigationPolicy.ts');
const tabs=[['/','index'],['/people','people'],['/chapters','chapters'],['/practice','practice'],['/me','me']];
for(const [url,tab] of tabs)assert.deepEqual(resolveDestination(url),{name:'(tabs)',params:{},tab});
for(const u of UNITS){assert(topicFrames[u.id]?.length);assert.equal(resolveDestination('/unit?topic='+u.id+'&view='+ (u.id==='tang'?'early-map':'map')).params.topic,u.id)}
assert.equal(UNITS.length,12);assert.equal(resolveDestination('https://example.com'),null);
assert.equal(planNavigation([{name:'(tabs)',key:'a',tab:'practice'},{name:'review',key:'b'},{name:'history',key:'c',params:{id:'event-red-cliffs'}}],resolveDestination('/review')).action,'pop');
console.log('P11: five internal tabs, all twelve map topic destinations and review/history navigation policy passed.');

