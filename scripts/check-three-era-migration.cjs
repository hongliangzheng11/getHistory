const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript'),{DatabaseSync}=require('node:sqlite');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,esModuleInterop:true}}).outputText,f);
const {EVENTS}=require('../src/data/shiji.ts'),{eventArticles}=require('../src/data/eventArticles.ts');
const {resolveEventPosition}=require('../src/data/readingPositions.ts');
const oldPath=process.env.GUANSHI_BASELINE_DB;if(!oldPath)throw Error('Set GUANSHI_BASELINE_DB to prior installed edition database');
const old=new DatabaseSync(oldPath,{readOnly:true}),current=new Map(EVENTS.map(e=>[e.id,e]));
const rows=old.prepare('SELECT event_id, sections_json FROM event_articles').all();
let headings=0;
for(const {event_id,sections_json} of rows){
 assert.ok(current.has(event_id),'Prior event lost '+event_id);
 const legacy=JSON.parse(sections_json),article=eventArticles[event_id.slice(6)];
 assert.ok(article,'Prior article lost '+event_id);
 for(const [index,section] of legacy.entries()){
  assert.equal(resolveEventPosition(article.sections,index,section.title),index,event_id+' lost saved heading');
  headings++;
 }
}
old.close();console.log('Prior edition IDs and reading section index preserved:',rows.length,'events,',headings,'saved headings');
