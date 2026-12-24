const assert=require('node:assert/strict'),fs=require('fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,esModuleInterop:true}}).outputText,f);
const {earlyDrafts,earlyPeople,earlyLevels}=require('../src/data/allEraEarly.ts');
const {PEOPLE,EVENTS,CHAPTERS}=require('../src/data/shiji.ts');
assert.equal(earlyDrafts.length,28);assert.equal(earlyPeople.length,14);assert.equal(Object.keys(earlyLevels).length,57);
const people=new Map([...PEOPLE,...earlyPeople].map(p=>[p.id,p]));
const events=new Set([...EVENTS.map(e=>e.id.slice(6)),...earlyDrafts.map(e=>e.id)]);
const chapters=new Set(CHAPTERS.map(c=>c.id));
for(const d of earlyDrafts){
 assert.equal(d.sections.length,6,d.id);assert.equal(d.chronology.length,7,d.id);
 assert.ok(d.sections.map(s=>s.slice(1).join('')).join('').length>=590,d.id);
 assert.equal(new Set(d.chronology.map(x=>x[0])).size,7,d.id);
 assert.ok(d.people.length&&d.people.every(p=>people.has('person-'+p)),d.id);
 assert.ok(d.next.every(([,s])=>events.has(s)&&s!==d.id),d.id);
 assert.ok(d.chapterIds.every(s=>chapters.has(s)),d.id);
 assert.ok(d.sources.length&&d.sources.every(s=>s.url.startsWith('https://')),d.id);
 assert.ok(d.chronology.some(x=>x[2]),d.id);
 for(const [date,desc,id] of d.chronology){if(id)assert.ok(desc.includes(people.get(id).name),d.id);}
}
console.log('Early history expansion verified: 28 new articles, 14 people, 57 existing IDs classified.');
