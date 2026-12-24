const fs=require('fs'),ts=require('typescript'),assert=require('node:assert/strict');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,esModuleInterop:true}}).outputText,f);
const {periods}=require('../src/data/timelinePeriods.ts');
const {EVENTS,findLibraryItem}=require('../src/data/shiji.ts');
const {granularityCounts,historicalGranularity}=require('../src/data/historicalGranularity.ts');
const {eventArticles}=require('../src/data/eventArticles.ts');
const {topicStudies}=require('../src/data/topics/studies.ts');
const {UNITS}=require('../src/data/units.ts');
const target=['western-zhou','spring-autumn','warring-states'];
for(const id of target){
 const p=periods.find(p=>p.id===id);
 const ids=p.events.map(e=>e.id);const counts=granularityCounts(ids);
 assert.equal(new Set(ids).size,ids.length,id+' duplicates');
 assert.equal(Object.values(counts).reduce((a,b)=>a+b,0),ids.length,id+' missing level classification');
 assert.ok(ids.every(k=>historicalGranularity(k)),id);
 for(const k of ids) {const entry=findLibraryItem(k),article=eventArticles[k.slice(6)],study=topicStudies[k.slice(6)];assert.ok(entry&&article&&!article.outlineOnly,k);assert.ok(article.sources.length,k+' source');assert.ok(article.sections.length>=4,k+' sections'); if(k.startsWith('event-ws-')||k.startsWith('event-zz-')||k.startsWith('event-western-')||k.startsWith('event-zhou-')) assert.ok(study,k+' study');}
 console.log(id, ids.length, counts);
}
assert.equal(periods.find(p=>p.id==='spring-autumn').events.length,101);
assert.equal(UNITS.find(u=>u.id==='spring').eventIds.length,107);
const all=new Set(periods.flatMap(p=>p.events.map(e=>e.id)));
assert.deepEqual([...all].sort(),EVENTS.map(e=>e.id).sort());
const origins=UNITS.find(u=>u.id==='origins'),states=UNITS.find(u=>u.id==='states');
for(const [id,unit] of [['western-zhou',origins],['warring-states',states]])for(const e of periods.find(p=>p.id===id).events)assert.ok(unit.eventIds.includes(e.id),e.id);
console.log('All original and extended three-era navigation data passes.');
