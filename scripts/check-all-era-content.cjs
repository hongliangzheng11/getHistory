const fs=require('fs'),ts=require('typescript'),assert=require('node:assert/strict');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,esModuleInterop:true}}).outputText,f);
const {periods}=require('../src/data/timelinePeriods.ts'),{EVENTS,PEOPLE,findLibraryItem}=require('../src/data/shiji.ts'),{UNITS}=require('../src/data/units.ts');
const {allEraDrafts,allEraPeople,periodUnit}=require('../src/data/eraExpansion.ts');
const {granularityCounts,historicalGranularity}=require('../src/data/historicalGranularity.ts');
const {eventArticles}=require('../src/data/eventArticles.ts'),{topicStudies}=require('../src/data/topics/studies.ts');
const {HISTORY_SOURCES}=require('../src/data/history.ts');
const baseline={legend:2,xia:2,shang:3,'western-zhou':14,'spring-autumn':101,'warring-states':43,qin:6,'chu-han':11,'western-han':9,'han-after-shiji':24,'three-kingdoms':9,'jin-sixteen':9,'north-south':8,'sui-tang':75,'five-dynasties':6,'song-liao-xia-jin':15,'yuan-ming-qing':21,'late-qing':16,republic:17};
const srcIds=new Set(HISTORY_SOURCES.map(s=>s.id));
const all=new Set(EVENTS.map(e=>e.id));
assert.equal(all.size,EVENTS.length);
assert.equal(new Set(PEOPLE.map(p=>p.id)).size,PEOPLE.length);
assert.equal(new Set(allEraDrafts.map(d=>d.id)).size,allEraDrafts.length);
assert.equal(EVENTS.length,387+allEraDrafts.length);
assert.equal(periods.length,19);
for(const p of periods){
 const ids=p.events.map(e=>e.id),counts=granularityCounts(ids);
 assert.equal(new Set(ids).size,ids.length,p.id+' duplicates');
 assert.equal(Object.values(counts).reduce((s,n)=>s+n,0),ids.length,p.id+' unclassified: '+ids.filter(id=>!historicalGranularity(id)).join(','));
 assert.equal(ids.length,baseline[p.id]+allEraDrafts.filter(d=>d.period===p.id).length,p.id+' missing additions');
 if(!['western-zhou','spring-autumn'].includes(p.id))assert.ok(ids.length>baseline[p.id],p.id+' not expanded');
 console.log(p.id,baseline[p.id]+'→'+ids.length,counts);
}
assert.deepEqual([...new Set(periods.flatMap(p=>p.events.map(e=>e.id)))].sort(),[...all].sort());
for(const d of allEraDrafts){
 const id='event-'+d.id,e=findLibraryItem(id),a=eventArticles[d.id],s=topicStudies[d.id];
 assert.ok(e?.type==='event'&&a&&s,id);
 assert.equal(a.sections.length,6,id+' sections');
 assert.ok(a.chronology.length>=7,id+' chronology');
 assert.ok(a.sections.flatMap(section=>section.paragraphs).join('').length>=590,id+' body too short');
 assert.ok(a.sections.some(section=>section.title===s.focus),id+' unmatched answer');
 assert.ok(d.sources.length&&d.sources.every(src=>srcIds.has(src.id)&&src.url.startsWith('https://')&&src.title),id+' source');
 assert.ok(e.personIds.every(p=>findLibraryItem(p)?.type==='person'),id+' people');
 if(!e.personIds.length)assert.ok(['audit-liangzhu','audit-taosi-shimao','audit-erlitou','audit-sanxingdui'].includes(d.id),id+' unexplained empty people');
 assert.ok(a.next.length&&a.next.every(([,next])=>all.has(next)&&next!==id),id+' next');
 assert.ok(UNITS.find(u=>u.id===periodUnit[d.period]).eventIds.includes(id),id+' topic');
}
console.log('All era coverage verified:',EVENTS.length,'total events;',allEraDrafts.length,'additions;',allEraPeople.length,'new person records; every new article meets the content contract.');
