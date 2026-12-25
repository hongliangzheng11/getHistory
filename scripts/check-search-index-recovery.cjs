/* Real production lookup + native index state with injected Expo failures.
 * The successful native path opens the shipped database read-only via Node
 * SQLite, including production schema, chapter signatures and chapter SQL.
 * No source/database/user records are modified; clock is controlled in-process.
 */
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path'), ts=require('typescript'), Module=require('node:module');
const {DatabaseSync}=require('node:sqlite');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{
  compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true},
}).outputText,f);
require.extensions['.db']=(m,f)=>{m.exports=f;};
const nativePath=require.resolve('../src/data/searchIndex.ts'), searchPath=require.resolve('../src/data/search.ts');
const web=require('../src/data/searchIndex.web.ts');
const dbPath=path.resolve(__dirname,'../assets/library.db');
let mode='ok', clock=0, stats, deferred, raceCalls=0, lateAsset, lateDb, lateQuery;
let shortenDeadlines=false;
const originalSetTimeout=global.setTimeout, observedTimeouts=[];
// Use short actual timers only for injected permanent waits, preserving the production budget assertion.
global.setTimeout=(fn,delay,...args)=>{
  if(shortenDeadlines && (delay===4000 || delay===2000)){observedTimeouts.push(delay);delay=80;}
  return originalSetTimeout(fn,delay,...args);
};
const pending=()=>new Promise(()=>{});
const handles=new Set(), originalLoad=Module._load;
const clockDescriptor=Object.getOwnPropertyDescriptor(performance,'now');
Object.defineProperty(performance,'now',{configurable:true,value:()=>clock});
const info=console.info, logs=[];
console.info=(...args)=>{logs.push(args.join(' '));};
function counters(){ return {asset:0,bytes:0,open:0,signatures:0,queries:0,close:0}; }
function openMock(){
  stats.open++;
  if(mode==='deserialize')throw new Error('synthetic local deserialization failure');
  const sqlite=new DatabaseSync(dbPath,{readOnly:true});
  let closed=false;
  const handle={sqlite,
    async execAsync(sql){assert.equal(sql,'PRAGMA query_only = ON');if(mode==='verify-pending')return pending();sqlite.exec(sql);},
    async getFirstAsync(sql){
      assert.equal(sql,'PRAGMA user_version');
      return mode==='schema'?{user_version:999}:sqlite.prepare(sql).get();
    },
    async getAllAsync(sql,params=[]){
      if(sql.includes('SELECT id, signature FROM chapters')){
        stats.signatures++;
        const rows=sqlite.prepare(sql).all();
        if(mode==='signature')rows[0]={...rows[0],signature:'wrong'};
        return rows;
      }
      stats.queries++;
      if(mode==='sql')throw new Error('synthetic query failure');
      if(mode==='sql-pending')return pending();
      if(mode==='sql-late'){const rows=sqlite.prepare(sql).all(...params);return new Promise(resolve=>{lateQuery=()=>resolve(rows);});}
      if(mode==='race'){
        raceCalls++;
        if(raceCalls===1){
          const oldRows=sqlite.prepare(sql).all(...params);
          return new Promise((resolve,reject)=>{deferred={resolve:()=>resolve(oldRows),reject};});
        }
        throw new Error('synthetic concurrent old handle failure');
      }
      return sqlite.prepare(sql).all(...params);
    },
    async closeAsync(){
      assert.equal(closed,false,'each failed handle closes only once');
      closed=true; stats.close++; sqlite.close(); handles.delete(handle);
    },
  };
  handles.add(handle); return handle;
}
const mocks={
  'expo-asset':{Asset:{async loadAsync(asset){stats.asset++;assert.equal(asset,dbPath);if(mode==='open')throw new Error('synthetic local asset unavailable');if(mode==='asset-pending')return pending();if(mode==='asset-late')return new Promise(resolve=>{lateAsset=()=>resolve([{localUri:dbPath}]);});return [{localUri:dbPath}];}}},
  'expo-file-system':{File:class {constructor(file){assert.equal(file,dbPath);}async bytes(){stats.bytes++;return new Uint8Array(fs.readFileSync(dbPath));}}},
  'expo-sqlite':{async deserializeDatabaseAsync(bytes){assert(bytes.length>0);if(mode==='db-pending'){stats.open++;return pending();}if(mode==='db-late'){const handle=openMock();return new Promise(resolve=>{lateDb=()=>resolve(handle);});}return openMock();}},
};
Module._load=function(name,parent,isMain){return Object.hasOwn(mocks,name)?mocks[name]:originalLoad.call(this,name,parent,isMain);};
function cleanup(){for(const h of handles){h.sqlite.close();handles.delete(h);}}
function reset(next='ok'){
  cleanup();mode=next;clock=0;stats=counters();deferred=undefined;raceCalls=0;lateAsset=lateDb=lateQuery=undefined;shortenDeadlines=false;observedTimeouts.length=0;logs.length=0;
  delete require.cache[searchPath];delete require.cache[nativePath];
  const native=require(nativePath),search=require(searchPath);
  assert.equal(native.searchIndexStatus(),'idle');
  return {native,search};
}
const textQueries=['\u5173\u7fbd','\u5546\u6c64','\u4e09\u56fd','\u9879\u7fbd\u672c\u7eaa','\u7834\u91dc\u6c89\u821f',
  '\u8d64\u58c1\u4e4b\u6218','\u6625\u79cb','\u5218\u90a6\u5165\u5173','\u5929\u5b50','zzq_recovery_nonexistent'];
const years=['1023','452','1773','\u524d207','\u516c\u5143\u524d221\u5e74'];
const simplify=hits=>hits.map(h=>({id:h.item.id,rank:h.rank,target:h.target,preview:h.preview}));
const expectSame=async(search,expected,query)=>assert.deepEqual(simplify(await search.lookup(query)),expected.get(query),query);
const yieldTurn=()=>new Promise(resolve=>setImmediate(resolve));
(async()=>{
  // Independent JS reference uses the production web resolver. Keep it isolated
  // from the native memo so normal SQLite results cannot be masked by a prior fallback.
  let {native,search}=reset();
  require.cache[nativePath].exports=web;
  delete require.cache[searchPath];
  const js=require(searchPath), expected=new Map();
  for(const q of [...textQueries,...years])expected.set(q,simplify(await js.lookup(q)));
  assert.equal(web.searchIndexStatus(),'web');web.requestSearchIndexRetry();assert.equal(web.searchIndexStatus(),'web');
  assert.equal(await web.candidateChapters('anything'),null);
  assert(expected.get('1023').some(h=>h.id==='event-me-song-jiaozi'));
  assert.equal(expected.get(textQueries.at(-1)).length,0);

  // Healthy native SQL path from a fresh memo: real SQLite and signature checks
  // agree with JS lookup and never show an artificial fallback warning.
  ({native,search}=reset());
  for(const q of [...textQueries,...years])await expectSame(search,expected,q);
  assert.deepEqual(stats,{asset:1,bytes:1,open:1,signatures:1,queries:textQueries.length,close:0});
  assert.equal(native.searchIndexStatus(),'sqlite');
  assert.deepEqual(logs,['[GuanshiSearch] sqlite']);
  assert.deepEqual(await native.candidateChapters(textQueries.at(-1)),[]);
  assert.equal(stats.asset,1);

  // Ten successive distinct non-year queries: one failed asset open and full,
  // exact JS results. Year path bypasses native initialization even in fallback.
  ({native,search}=reset('open'));
  for(const q of textQueries)await expectSame(search,expected,q);
  assert.equal(stats.asset,1);assert.equal(stats.open,0);assert.equal(native.searchIndexStatus(),'fallback');
  for(const q of years){assert.equal(search.usesChapterIndex(q),false);await expectSame(search,expected,q);}
  assert.equal(search.usesChapterIndex('  '),false);assert.equal(search.usesChapterIndex(textQueries[0]),true);
  assert.equal(stats.asset,1);assert.deepEqual(logs,['[GuanshiSearch] js-fallback']);
  // Exact backoff bound: 30,60,120,240,300,300 seconds. No background timers,
  // no attempts until a user query, and no retries within the cooldown.
  for(const delay of [30000,60000,120000,240000,300000,300000]){
    const n=stats.asset;clock+=delay-1;
    assert.equal(await native.candidateChapters(textQueries[0]),null);assert.equal(stats.asset,n);
    clock++;
    assert.equal(await native.candidateChapters(textQueries[0]),null);assert.equal(stats.asset,n+1);
  }
  assert.equal(stats.asset,7);assert.deepEqual(logs,['[GuanshiSearch] js-fallback']);
  // Explicit retry during cooldown recovers the healthy index, with concurrent
  // requests sharing only one new open. Result contents/IDs remain identical.
  mode='ok';native.requestSearchIndexRetry();native.requestSearchIndexRetry();
  await Promise.all(textQueries.slice(0,3).map(q=>expectSame(search,expected,q)));
  assert.equal(stats.asset,8);assert.equal(stats.open,1);assert.equal(stats.signatures,1);
  assert.equal(native.searchIndexStatus(),'sqlite');
  assert.deepEqual(logs,['[GuanshiSearch] js-fallback','[GuanshiSearch] sqlite']);
  const before=stats.asset;await expectSame(search,expected,textQueries[4]);assert.equal(stats.asset,before);

  // A new SQL failure after a successful open invalidates and closes the handle,
  // continues to return the full JS results, and resets the backoff to 30s.
  mode='sql';await expectSame(search,expected,textQueries[0]);await yieldTurn();
  assert.equal(stats.close,1);assert.equal(native.searchIndexStatus(),'fallback');
  for(const q of textQueries)await expectSame(search,expected,q);
  assert.equal(stats.asset,8);
  clock+=29999;assert.equal(await native.candidateChapters(textQueries[0]),null);assert.equal(stats.asset,8);
  clock++;mode='ok';await expectSame(search,expected,textQueries[1]);
  assert.equal(stats.asset,9);assert.equal(stats.open,2);assert.equal(native.searchIndexStatus(),'sqlite');

  // Concurrent opening rejection, not merely sequential retries.
  ({native,search}=reset('open'));
  await Promise.all(textQueries.map(q=>expectSame(search,expected,q)));
  assert.equal(stats.asset,1);assert.equal(native.searchIndexStatus(),'fallback');

  // Deserialization and actual schema/signature verification errors participate
  // in the same session cooldown; verification failures close exactly once.
  for(const failure of ['deserialize','schema','signature']){
    ({native,search}=reset(failure));
    for(const q of textQueries.slice(0,3))await expectSame(search,expected,q);
    assert.equal(stats.asset,1);assert.equal(stats.open,1);
    assert.equal(stats.close,failure==='deserialize'?0:1);
    assert.equal(native.searchIndexStatus(),'fallback');
    mode='ok';native.requestSearchIndexRetry();
    await expectSame(search,expected,textQueries[3]);
    assert.equal(stats.asset,2);assert.equal(stats.open,2);
    assert.equal(native.searchIndexStatus(),'sqlite');
  }

  // A delayed old-handle failure cannot tear down a successful new handle.
  ({native,search}=reset());await expectSame(search,expected,textQueries[0]);
  mode='race';raceCalls=0;
  const old=native.candidateChapters(textQueries[0]);
  for(let i=0;!deferred && i<100;i++)await yieldTurn();assert(deferred,'old SQL query reached the injected wait');
  assert.equal(await native.candidateChapters(textQueries[1]),null);
  assert.equal(native.searchIndexStatus(),'fallback');await yieldTurn();assert.equal(stats.close,1);
  const stale=deferred;mode='ok';native.requestSearchIndexRetry();
  await expectSame(search,expected,textQueries[2]);assert.equal(native.searchIndexStatus(),'sqlite');
  stale.reject(new Error('late stale query failure'));assert.equal(await old,null);
  assert.equal(native.searchIndexStatus(),'sqlite');assert.equal(stats.close,1);assert.equal(stats.asset,2);
  await expectSame(search,expected,textQueries[4]);assert.equal(stats.asset,2);

  // Likewise a late successful old query does not clear a real newer failure.
  mode='race';raceCalls=0;deferred=undefined;
  const oldSuccess=native.candidateChapters(textQueries[0]);
  for(let i=0;!deferred && i<100;i++)await yieldTurn();assert(deferred,'old SQL query reached the injected wait');
  const staleSuccess=deferred;
  assert.equal(await native.candidateChapters(textQueries[1]),null);
  staleSuccess.resolve();assert(Array.isArray(await oldSuccess));
  assert.equal(native.searchIndexStatus(),'fallback');await yieldTurn();assert.equal(stats.close,2);
  assert.equal(stats.asset,2);

  // Open timer must cover asset loading, deserialization, and verification,
  // even when the native promise never resolves or rejects. Concurrent text
  // queries wait on one attempt; year lookup bypasses it and remains correct.
  for(const failure of ['asset-pending','db-pending','verify-pending']){
    ({native,search}=reset(failure));shortenDeadlines=true;
    assert.equal(native.SEARCH_INDEX_OPEN_TIMEOUT_MS,4000);
    assert.equal(native.SEARCH_INDEX_QUERY_TIMEOUT_MS,2000);
    const waits=textQueries.slice(0,3).map(q=>expectSame(search,expected,q));
    await expectSame(search,expected,'1023');
    await Promise.all(waits);
    await yieldTurn();
    assert.deepEqual(observedTimeouts,[4000]);
    assert.equal(stats.asset,1);assert.equal(native.searchIndexStatus(),'fallback');
    assert.equal(stats.close,failure==='verify-pending'?1:0);
    assert.equal(handles.size,0);
    for(const q of textQueries)await expectSame(search,expected,q);
    assert.equal(stats.asset,1);
    shortenDeadlines=false;mode='ok';native.requestSearchIndexRetry();
    await Promise.all(textQueries.slice(0,3).map(q=>expectSame(search,expected,q)));
    assert.equal(native.searchIndexStatus(),'sqlite');assert.equal(stats.asset,2);
    assert.equal(handles.size,1);
  }

  // An expired asset that eventually resolves must not start bytes or a DB.
  ({native,search}=reset('asset-late'));shortenDeadlines=true;
  await expectSame(search,expected,textQueries[0]);assert(lateAsset);
  assert.equal(stats.bytes,0);assert.equal(stats.open,0);
  shortenDeadlines=false;mode='ok';native.requestSearchIndexRetry();
  await expectSame(search,expected,textQueries[1]);
  lateAsset();await yieldTurn();assert.equal(stats.bytes,1);assert.equal(stats.open,1);
  assert.equal(native.searchIndexStatus(),'sqlite');assert.equal(handles.size,1);

  // A timed-out deserialize that eventually supplies a DB still belongs to
  // the expired attempt. Close precisely that handle, never the new one.
  ({native,search}=reset('db-late'));shortenDeadlines=true;
  await expectSame(search,expected,textQueries[0]);assert(lateDb);
  assert.equal(stats.open,1);assert.equal(stats.signatures,0);assert.equal(stats.close,0);
  shortenDeadlines=false;mode='ok';native.requestSearchIndexRetry();
  await expectSame(search,expected,textQueries[1]);
  assert.equal(handles.size,2);lateDb();await yieldTurn();
  assert.equal(stats.close,1);assert.equal(handles.size,1);assert.equal(stats.signatures,1);
  assert.equal(native.searchIndexStatus(),'sqlite');

  // A hung SQL query is bounded independently of the healthy open and close
  // runs once, then retry can recover. A late old SQL completion cannot change
  // the newer attempt or its results.
  for(const failure of ['sql-pending','sql-late']){
    ({native,search}=reset());await expectSame(search,expected,textQueries[0]);
    mode=failure;shortenDeadlines=true;
    await expectSame(search,expected,textQueries[1]);await yieldTurn();
    assert.deepEqual(observedTimeouts,[2000]);
    assert.equal(native.searchIndexStatus(),'fallback');assert.equal(stats.close,1);
    assert.equal(handles.size,0);
    shortenDeadlines=false;mode='ok';native.requestSearchIndexRetry();
    await expectSame(search,expected,textQueries[2]);
    if(failure==='sql-late'){assert(lateQuery);lateQuery();await yieldTurn();}
    assert.equal(native.searchIndexStatus(),'sqlite');assert.equal(handles.size,1);
    assert.equal(stats.close,1);
  }

  info('Search recovery passed: real read-only SQLite and chapter signature/SQL parity with JS; 10 sequential + 10 concurrent failed queries each opened once; 30–300s bounded retry; explicit recovery single-flight; schema/signature/deserialization/SQL faults; stale-handle races and unchanged year search. Permanent native asset/deserialize/verification/SQL waits bounded; late handle closed exactly once; retry and year results verified. Web resolver intentional JS/no failure status.');
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{
  cleanup();Module._load=originalLoad;console.info=info;global.setTimeout=originalSetTimeout;
  if(clockDescriptor)Object.defineProperty(performance,'now',clockDescriptor);else delete performance.now;
});
