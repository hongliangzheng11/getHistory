const assert=require('node:assert/strict'),fs=require('fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,esModuleInterop:true}}).outputText,f);
const {westernZhouEvents,westernZhouPeople,westernZhouSources,westernZhouArticles,westernZhouStudies,westernZhouStages}=require('../src/data/westernZhouDeepening.ts');
const {earlyArticles}=require('../src/data/earlyArticles.ts');
const keys=westernZhouStages.flatMap(s=>s.keys);
assert.equal(keys.length,14);assert.equal(new Set(keys).size,14);
assert.deepEqual([...keys].sort(),Object.keys(westernZhouArticles).sort());
assert.deepEqual([...keys].sort(),westernZhouEvents.map(e=>e.id.slice(6)).sort());
for(const e of westernZhouEvents){const a=westernZhouArticles[e.id.slice(6)],s=westernZhouStudies[e.id.slice(6)];
 assert.equal(e.laterEraId,'western-zhou');assert.equal(a.sections.length,6);assert.equal(a.chronology.length,e.id.startsWith('event-zz-')?7:6);
 assert.ok(a.sections.flatMap(x=>x.paragraphs).join('').length>=(e.id.startsWith('event-zz-')?590:400));
 assert.ok(a.sections.some(x=>x.title===s.focus));
 assert.ok(e.sourceIds.every(s=>westernZhouSources.some(x=>x.id===s)));
 for(const [date,id] of Object.entries(a.milestones??{})){const person=westernZhouPeople.find(p=>p.id===id);assert.ok(person&&a.chronology.find(([d])=>d===date)?.[1].includes(person.name));}
}
for(const id of ['zhou-start','zhou-gong','western-end'])assert.deepEqual(westernZhouArticles[id].sections.slice(0,4),earlyArticles[id].sections);
console.log('Western Zhou verified:',keys.length,'events;',westernZhouPeople.length,'new people;',westernZhouSources.length,'sources.');
