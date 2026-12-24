/* Repeatable workstation benchmark; synthetic scale is not an expanded app. */
const fs=require('node:fs'),ts=require('typescript'),assert=require('node:assert/strict');
const {performance}=require('node:perf_hooks'),{DatabaseSync}=require('node:sqlite');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,esModuleInterop:true}}).outputText,f);
const med=nums=>[...nums].sort((a,b)=>a-b)[Math.floor(nums.length/2)];
const round=n=>Math.round(n*100)/100;
const mib=n=>round(n/1048576);
const mem=()=>{global.gc?.();return mib(process.memoryUsage().heapUsed)};
const start=performance.now(),{eventContracts}=require('../src/data/eventContract.ts'),{normalizeSearch}=require('../src/data/normalize.ts'),{chapterLookup}=require('../src/data/searchIndex.ts');
const loaded=performance.now()-start;
const base=eventContracts.map(x=>({title:normalizeSearch(x.event.title),rows:x.article.sections.flatMap(s=>[s.title,...s.paragraphs]).map(normalizeSearch)}));
const needles=['交子','玄武门','王安石','征税','不可能存在的检索词甲乙'].map(normalizeSearch);
const cases=[];
for(const count of [470,1000,3000]){
  const before=mem(),rows=Array.from({length:count},(_,i)=>({title:base[i%base.length].title,rows:base[i%base.length].rows.map(text=>Buffer.from(text+" #"+i,"utf8").toString("utf8"))}));
  const times=[],hits=[];
  for(let i=0;i<20;i++){
    const begun=performance.now();let total=0;
    for(const term of needles) total+=rows.filter(row=>row.title.includes(term)||row.rows.some(text=>text.includes(term))).length;
    times.push(performance.now()-begun);hits.push(total);
  }
  assert.equal(new Set(hits).size,1);
  cases.push({count,queriesPerTrial:needles.length,trials:20,medianMs:round(med(times)),maxMs:round(Math.max(...times)),heapMiB:mem(),heapDeltaMiB:round(mem()-before),hits:hits[0]});
}
const db=new DatabaseSync('assets/library.db',{readOnly:true});
const terms=['孔子','秦始皇','鸿门宴','司马迁','不可能存在的检索词甲乙'].map(normalizeSearch);
const sql=[];
for(const term of terms){
  const {sql:query,params}=chapterLookup(term);
  let first=performance.now();const expected=db.prepare(query).all(...params);first=performance.now()-first;
  const runs=[];
  for(let i=0;i<10;i++){const t=performance.now();assert.deepEqual(db.prepare(query).all(...params),expected);runs.push(performance.now()-t);}
  sql.push({term,hits:expected.length,firstMs:round(first),medianWarmMs:round(med(runs)),trials:10});
}
db.close();
(async()=>{
  // Resolve the exact web backend instead of Node trying to load Expo native modules.
  require.cache[require.resolve('../src/data/searchIndex.ts')].exports=require('../src/data/searchIndex.web.ts');
  const {lookup}=require('../src/data/search.ts');
  const web=[];
  for(const term of ['交子','孔子','1023','玄武门']){
    let t=performance.now(),hits=await lookup(term),first=performance.now()-t;
    const runs=[];
    for(let i=0;i<10;i++){t=performance.now();assert.deepEqual((await lookup(term)).map(h=>h.item.id),hits.map(h=>h.item.id));runs.push(performance.now()-t);}
    web.push({term,hits:hits.length,firstMs:round(first),medianWarmMs:round(med(runs)),trials:10});
  }
  console.log(JSON.stringify({node:process.version,moduleLoadIncludingTranspileMs:round(loaded),heapMiB:mem(),syntheticEventLinearScan:cases,sqliteReadOnlyChapterQueries:sql,actualJsLookup:web},null,2));
})().catch(error=>{console.error(error);process.exitCode=1;});