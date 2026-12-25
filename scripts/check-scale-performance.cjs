/* Reproducible, local-only performance baseline. Synthetic event/quiz expansion
 * exists only inside an isolated process; there are no writes to library.db,
 * source content, or real learning records. node --expose-gc is used per worker.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { performance } = require('node:perf_hooks');
const { spawnSync } = require('node:child_process');
const { DatabaseSync } = require('node:sqlite');
const ts = require('typescript');

require.extensions['.ts'] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), {
  compilerOptions: { module: 1, esModuleInterop: true },
}).outputText, f);

const round = n => Math.round(n * 100) / 100;
const report = a => {
  const sorted = [...a].sort((x,y) => x-y);
  return { n:a.length, p50: round(sorted[Math.max(0,Math.ceil(a.length*.5)-1)]),
    p95: round(sorted[Math.max(0,Math.ceil(a.length*.95)-1)]), max: round(sorted.at(-1)) };
};
const timed = fn => { const start = performance.now(); const value = fn(); return { ms:performance.now()-start, value }; };
const timedAsync = async fn => { const start = performance.now(); const value = await fn(); return { ms:performance.now()-start, value }; };
const memory = () => { global.gc(); const m=process.memoryUsage(); return { heapMiB:round(m.heapUsed/1048576), rssMiB:round(m.rss/1048576) }; };
const root=path.resolve(__dirname,'..');
const from = f => require(path.join(root,f));
const cloneId=(id,i)=>id.startsWith('event-')?'event-perf-'+i+'-'+id.slice(6):id;
const querySet = [
  { q:'\u5173\u7fbd', family:'person' }, { q:'\u5546\u6c64',family:'event' },
  { q:'1023',family:'year' }, { q:'\u524d207',family:'bce' },
  { q:'\u4e09\u56fd',family:'broad' }, { q:'\u9879\u7fbd\u672c\u7eaa',family:'chapter' },
  { q:'\u7834\u91dc\u6c89\u821f',family:'text' }, { q:'zzq_perf_nonexistent_9214',family:'miss' },
];
const coldQuery=querySet[0].q;

async function worker(factor, coldOnly) {
  const start=performance.now();
  const shiji=from('src/data/shiji.ts');
  const contract=from('src/data/eventContract.ts');
  const articles=from('src/data/eventArticles.ts').eventArticles;
  const quizModule=from('src/data/quiz.ts'), quiz=quizModule.QUIZ_QUESTIONS;
  const DBPath=path.join(root,'assets/library.db');
  const events=shiji.EVENTS.slice(), eventContracts=contract.eventContracts.slice(), questions=quiz.slice();
  // Test-only lookup lets production mastery validation resolve synthetic IDs
  // without altering source modules or persisted data. Preserve original lookup.
  const syntheticItems=new Map(), originalFind=shiji.findLibraryItem;
  shiji.findLibraryItem=id=>syntheticItems.get(id)??originalFind(id);
  const masteryOf=q=>typeof quizModule.masteryEventId==='function'?quizModule.masteryEventId(q):
    q.relatedId.startsWith('event-')&&(q.sourceEventIds?.length??0)<=1?q.relatedId:undefined;
  const originalTestableCount=new Set(questions.map(masteryOf).filter(Boolean)).size;
  const initialEvents=events.length, initialPeople=shiji.PEOPLE.length, initialChapters=shiji.CHAPTERS.length;
  const byId=contract.eventContractById;
  assert.equal(initialEvents,470,'reviewed baseline event count');
  const longest=from('src/data/timelinePeriods.ts').periods
    .map(p=>({ id:p.id, events:p.events.map(e=>e.id) })).sort((a,b)=>b.events.length-a.events.length)[0];
  const longestIds=longest.events.slice();
  // Preserve source texts/years/anchors/related IDs. Only add synthetic IDs and
  // corresponding in-memory article/metadata slots. Original people/volumes stay fixed.
  for(let i=1;i<factor;i++){
    for(const row of eventContracts){
      const id=cloneId(row.id,i);
      const event={...row.event,id};
      const copy={...row,id,event,sectionRefs:row.sectionRefs.map(s=>({...s,id:id+'/section/'+s.index}))};
      shiji.EVENTS.push(event); shiji.LIBRARY.push(event); syntheticItems.set(id,event);
      contract.eventContracts.push(copy); byId.set(id,copy); articles[id.slice(6)]=row.article;
    }
    for(const q of questions.filter(q=>q.relatedId.startsWith('event-') || q.topics.some(t=>t.startsWith('event-')))){
      const mastery=masteryOf(q);
      const copy={...q,id:'perf-'+i+'-'+q.id,relatedId:cloneId(mastery??q.relatedId,i),
        topics:q.topics.map(t=>cloneId(t,i)),sourceEventIds:q.sourceEventIds?.map(t=>cloneId(t,i))};
      // Legacy chapter mastery is mapped by original ID; the synthetic version
      // directly references that event. Excluded cross-event order questions stay
      // excluded after their IDs are synthetic. No question text/real ID changes.
      if(!mastery&&masteryOf(copy))copy.kind='order';
      assert.equal(masteryOf(copy),mastery?cloneId(mastery,i):undefined);
      quiz.push(copy);
    }
    longestIds.push(...longest.events.map(id=>cloneId(id,i)));
  }
  const dataLoadMs=performance.now()-start;
  assert.equal(shiji.EVENTS.length,initialEvents*factor);
  assert.equal(new Set(shiji.EVENTS.map(e=>e.id)).size,initialEvents*factor);
  assert.equal(shiji.PEOPLE.length,initialPeople);
  assert.equal(shiji.CHAPTERS.length,initialChapters);
  // Production web resolver (not a network fetch/native SQLite emulation).
  const nativeModule=require.resolve(path.join(root,'src/data/searchIndex.ts'));
  const nativeApi=require(nativeModule);
  require.cache[nativeModule].exports=from('src/data/searchIndex.web.ts');
  const searchLoad=timed(()=>from('src/data/search.ts'));
  const {lookup}=searchLoad.value;
  const cold=await timedAsync(()=>lookup(coldQuery));
  assert(cold.value.some(h=>h.item.id==='person-guanyu'));
  const coldStats={dataLoadMs:round(dataLoadMs), searchModuleInitMs:round(searchLoad.ms), firstQueryMs:round(cold.ms),
      importAndFirstMs:round(searchLoad.ms+cold.ms)};
  if(coldOnly){ console.log(JSON.stringify(coldStats)); return; }
  const warm=[], perQuery=[], checks=[];
  for(const item of querySet){
    const hits=await lookup(item.q); checks.push({family:item.family,count:hits.length});
    if(item.family==='miss')assert.equal(hits.length,0);
    if(item.family==='year')assert(hits.some(h=>h.item.id==='event-me-song-jiaozi'));
    if(item.family==='bce')assert(hits.some(h=>h.item.id==='event-julu'));
    if(item.family==='chapter')assert(hits.some(h=>h.item.id==='chapter-xiangyu'));
  }
  const heapAfterSearch=memory();
  const timings=new Map(querySet.map(q=>[q.family,[]]));
  for(let trial=0;trial<8;trial++)for(const item of querySet){
    const out=await timedAsync(()=>lookup(item.q));
    warm.push(out.ms);timings.get(item.family).push(out.ms);
    assert.equal(out.value.length,checks.find(c=>c.family===item.family).count,'repeat search stability');
  }
  for(const [family,values] of timings)perQuery.push({family,...report(values)});
  const {DEFAULT_STATE,parseState,recordAnswer}=from('src/context/learning.ts');
  const {readingPositions,migrateEventHeadings}=from('src/data/readingPositions.ts');
  const {progressIndex,uniqueEventIds}=from('src/context/progress.ts');
  assert.equal(uniqueEventIds.length,initialEvents*factor);
  const today=20000;
  const eventIds=shiji.EVENTS.map(e=>e.id);
  const positions=Object.fromEntries(eventIds.map(id=>[id,0]));
  const positionHeadings=Object.fromEntries(eventIds.map(id=>[id,articles[id.slice(6)].sections[0].title]));
  const results=Object.fromEntries(quiz.map(q=>[q.id,{attempts:2,correct:2,lastCorrect:true,stage:2,day:today-1,due:today+2}]));
  let state={...DEFAULT_STATE, recentItems:eventIds, readItems:eventIds.filter((_,i)=>i%2===0),
    favorites:eventIds.filter((_,i)=>i%5===0), positions, positionHeadings, quiz:results};
  const baseline=progressIndex(state,today).counts(eventIds);
  assert.equal(baseline.read,Math.ceil(eventIds.length/2));
  assert.equal(baseline.browsed,eventIds.length);
  assert.equal(baseline.testable,originalTestableCount*factor,'scaled mastery question association');
  // Reproduce native code path at expansion: period count, per-row EventProgress
  // and the overall status summary. Production code creates one progressIndex per
  // row; report separate reusable-index comparator rather than disguising the cost.
  const listRepeated=[], listShared=[], allProgress=[], positionValidation=[], writes=[];
  const query=quiz.find(q=>q.relatedId.startsWith('event-'))||quiz[0];
  let raw=JSON.stringify(state);
  const store=new Map([['perf-synthetic',raw]]);
  // Production storage.web code, with synthetic in-process localStorage/Web Lock
  // stand-ins. Actual browser persistence is measured separately.
  globalThis.window={localStorage:{getItem:key=>store.get(key)??null,setItem:(key,value)=>store.set(key,value)}};
  Object.defineProperty(globalThis,'navigator',{configurable:true,value:{locks:{request:async (_key,fn)=>fn()}}});
  const storage=from('src/context/storage.web.ts').default;
  const longPeriod={id:longest.id,original:longest.events.length,total:longestIds.length};
  function repeated(s){ const result=longestIds.map(id=>progressIndex(s,today).status(id)); return result; }
  function shared(s){ const index=progressIndex(s,today); return longestIds.map(index.status); }
  const reference=shared(state); assert.deepEqual(repeated(state),reference);
  const getProgress=s=>progressIndex(s,today).counts(eventIds);
  for(let trial=0;trial<20;trial++){
    const a=timed(()=>repeated(state));listRepeated.push(a.ms);
    assert.deepEqual(a.value,reference);
    const b=timed(()=>shared(state));listShared.push(b.ms);assert.deepEqual(a.value,b.value);
    const c=timed(()=>getProgress(state));allProgress.push(c.ms);assert.deepEqual(c.value,baseline);
    const d=timed(()=>readingPositions(state.positions,state.positionHeadings));positionValidation.push(d.ms);
    assert.equal(d.value.adjustedPositions.length,0);
  }
  const beforeLoop=memory(), heapTrend=[beforeLoop];
  for(let i=0;i<40;i++){
    const outcome=await timedAsync(()=>storage.updateItem('perf-synthetic',previous=>{
      let parsed=parseState(previous);
      const h=migrateEventHeadings(parsed.positions,parsed.positionHeadings);
      parsed=h===parsed.positionHeadings?parsed:{...parsed,positionHeadings:h};
      const next=recordAnswer(parsed,query.id,i%2===0,today+i);
      return JSON.stringify(next);
    }));
    writes.push(outcome.ms);
    state=parseState(outcome.value);
    assert.equal(state.quiz[query.id].attempts,i+3);
    assert.equal(state.readItems.length,baseline.read);
    assert.equal(Object.keys(state.positions).length,eventIds.length);
    progressIndex(state,today+i).counts(eventIds);
    await lookup(querySet[i%querySet.length].q);
    if((i+1)%10===0)heapTrend.push(memory());
  }
  const heapEnd=memory();
  assert.equal(JSON.parse(store.get('perf-synthetic')).quiz[query.id].attempts,42);
  delete globalThis.window;
  // Real read-only SQLite library at the production chapter count. This measures
  // the SQL query path on desktop Node, not Android deserialization nor Expo.
  const db=new DatabaseSync(DBPath,{readOnly:true});
  const {normalizeSearch}=from('src/data/normalize.ts');
  const sqlTimes=[], dbHits=[];
  for(const item of querySet.filter(q=>q.family!=='year'&&q.family!=='bce')){
    const {sql,params}=nativeApi.chapterLookup(normalizeSearch(item.q));
    const values=db.prepare(sql).all(...params);
    dbHits.push({family:item.family,chapters:values.length});
    for(let trial=0;trial<5;trial++)sqlTimes.push(timed(()=>db.prepare(sql).all(...params)).ms);
  }
  db.close();
  console.log(JSON.stringify({
    factor,counts:{events:eventIds.length,people:initialPeople,chapters:initialChapters,questions:quiz.length,testableEvents:baseline.testable},
    cold:coldStats, warmWebResolverMs:report(warm), perQuery, hits:checks,
    longestPeriod:longPeriod, expandedRowProgressRepeatedMs:report(listRepeated),
    expandedRowProgressSharedMs:report(listShared), allEventProgressCountsMs:report(allProgress),
    readingPositionValidationMs:report(positionValidation), persistSyntheticWebAdapterMs:report(writes),
    savedStateKiB:round(Buffer.byteLength(store.get('perf-synthetic'))/1024),
    memory:{afterSearch:heapAfterSearch,beforeLoop,trend:heapTrend,afterLoop:heapEnd,heapDeltaMiB:round(heapEnd.heapMiB-beforeLoop.heapMiB)},
    readOnlySQLiteChapterQueryMs:report(sqlTimes),dbHits,
  }));
}

async function main(){
  if(process.argv[2]==='--worker')return worker(Number(process.argv[3]),process.argv[4]==='--cold');
  const repetitions=Number(process.env.GUANSHI_PERF_COLD_RUNS||5);
  const factors=[1,2,5],results=[];
  for(const factor of factors){
    const samples=[];
    const run=cold=>{
      const result=spawnSync(process.execPath,['--expose-gc',__filename,'--worker',String(factor),...(cold?['--cold']:[])],
        {encoding:'utf8',maxBuffer:20*1024*1024,cwd:root,timeout:4*60*1000});
      if(result.status!==0)throw new Error(result.stderr+'\n'+result.stdout+(result.error??''));
      return JSON.parse(result.stdout.trim().split(/\r?\n/).at(-1));
    };
    for(let i=0;i<repetitions-1;i++)samples.push(run(true));
    const sample=run(false);samples.push(sample.cold);
    sample.coldP95={processDataLoadMs:report(samples.map(s=>s.dataLoadMs)),searchModuleInitMs:report(samples.map(s=>s.searchModuleInitMs)),
      firstQueryMs:report(samples.map(s=>s.firstQueryMs)),importAndFirstMs:report(samples.map(s=>s.importAndFirstMs))};
    results.push(sample);
  }
  const output={platform:process.platform,node:process.version,units:'ms/MiB',
    notes:'Synthetic copies add only event/content metadata and associated quiz records in process, preserving actual mastery question association proportions; people/chapters and read-only SQLite remain at production size. JS search module initialization includes TS transpile. Cold runs use fresh processes. Web storage uses in-process adapter stubs; actual Web UI is separate. Not device benchmark.',
    results};
  console.log(JSON.stringify(output,null,2));
  if(process.env.GUANSHI_PERF_OUTPUT)fs.writeFileSync(process.env.GUANSHI_PERF_OUTPUT,JSON.stringify(output,null,2)+'\n');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
