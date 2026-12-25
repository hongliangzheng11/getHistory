/* Actual local mobile-width Web baseline. Fresh synthetic context only.
 * Run against an already-started local preview. No actual user profile/records.
 * Measurements are descriptive, not flaky CI time thresholds.
 */
const assert=require('node:assert/strict'),fs=require('node:fs');
const {performance}=require('node:perf_hooks'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,esModuleInterop:true}}).outputText,f);
const {chromium}=require(process.env.GUANSHI_PLAYWRIGHT_MODULE||'playwright-core');
const {EVENTS}=require('../src/data/shiji.ts');
const {eventArticles}=require('../src/data/eventArticles.ts');
const {QUIZ_QUESTIONS}=require('../src/data/quiz.ts');
const {localDay,DEFAULT_STATE}=require('../src/context/learning.ts');
const base=process.env.GUANSHI_WEB_URL||'http://localhost:8108';
const key='visual-shiji.learning-state.v2';
const eventId='event-julu',event=EVENTS.find(e=>e.id===eventId),today=localDay();
assert(event);
const ids=EVENTS.map(e=>e.id);
const fixture={...DEFAULT_STATE,
  recentItems:[eventId,...ids.filter(id=>id!==eventId)],
  readItems:ids.filter((id,i)=>id!==eventId&&i%2===0),
  favorites:ids.filter((id,i)=>i%5===0),
  positions:Object.fromEntries(ids.map(id=>[id,0])),
  positionHeadings:Object.fromEntries(ids.map(id=>[id,eventArticles[id.slice(6)].sections[0].title])),
  quiz:Object.fromEntries(QUIZ_QUESTIONS.map(q=>[q.id,{attempts:2,correct:2,lastCorrect:true,stage:2,day:today-1,due:today+2}]))
};
const queries=[
  {q:'\u5173\u7fbd',family:'person'},
  {q:'\u5546\u6c64',family:'event'},
  {q:'1023',family:'year'},
  {q:'\u524d207',family:'bce'},
  {q:'\u4e09\u56fd',family:'broad'},
  {q:'\u9879\u7fbd\u672c\u7eaa',family:'chapter'},
  {q:'\u7834\u91dc\u6c89\u821f',family:'text'},
  {q:'zzq_perf_nonexistent_9214',family:'miss'},
];
const round=n=>Math.round(n*100)/100;
const stats=a=>{const s=[...a].sort((x,y)=>x-y);
 return {n:s.length,p50:round(s[Math.ceil(s.length*.5)-1]),p95:round(s[Math.ceil(s.length*.95)-1]),max:round(s.at(-1))};};
const local=base.replace(/\/$/,'');
const expandPattern=/\u6625\u79cb.*\u5c55\u5f00/;
const closePattern=/\u6625\u79cb.*\u6536\u8d77/;
const metaPattern=/\u627e\u5230\s+\d+\s+\u6761\u76f8\u5173\u5185\u5bb9/;
const contextSetup=async browser=>{
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors=[],remote=[];
  await ctx.route('**/*',route=>{
    const url=route.request().url();
    if(url.startsWith(local+'/')||url===local||url.startsWith('data:')||url.startsWith('blob:'))return route.continue();
    remote.push(url);return route.abort();
  });
  await ctx.addInitScript(({key,fixture})=>{
    if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(fixture));
    window.__perfWrites=[];
    const old=Storage.prototype.setItem;
    Storage.prototype.setItem=function(k,v){
      const result=old.call(this,k,v);
      if(this===localStorage&&k===key)window.__perfWrites.push({time:performance.now(),read:JSON.parse(v).readItems.includes('event-julu')});
      return result;
    };
  },{key,fixture});
  const page=await ctx.newPage();page.setDefaultTimeout(30000);
  page.on('pageerror',error=>errors.push(error.message));
  const finish=async()=>{assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);await ctx.close();};
  return {ctx,page,finish};
};
const paint=page=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(performance.now())))));
const clock=page=>page.evaluate(()=>performance.now());
const go=async(page,route)=>page.goto(local+route,{timeout:90000});
const fillQuery=async(page,query)=>{
  // Clear previous result so a stable old count cannot satisfy this measurement.
  const input=page.getByRole('textbox').first();
  await input.fill('');
  await page.getByText(metaPattern).first().waitFor({state:'hidden'});
  // Browser-side instrumentation excludes Playwright polling latency. Record the
  // actual input event, search-result DOM mutation and two animation frames.
  await input.evaluate((element,source)=>{
    window.__perfQuery={start:null,dom:null,paint:null,count:null};
    const observer=new MutationObserver(()=>{
      const m=window.__perfQuery;
      if(m.start===null||m.dom!==null)return;
      const result=document.body.innerText.match(new RegExp(source));
      if(!result)return;
      m.dom=performance.now();
      m.count=Number(result[0].match(/\d+/)[0]);
      observer.disconnect();
      requestAnimationFrame(()=>requestAnimationFrame(()=>{m.paint=performance.now();}));
    });
    observer.observe(document.body,{childList:true,subtree:true,characterData:true});
    element.addEventListener('input',()=>{window.__perfQuery.start=performance.now();},{once:true,capture:true});
  },metaPattern.source);
  await input.fill(query);
  await page.waitForFunction(()=>window.__perfQuery?.paint!==null&&window.__perfQuery?.paint!==undefined);
  const measured=await page.evaluate(()=>window.__perfQuery);
  assert(measured.start!==null&&measured.dom!==null&&measured.paint!==null);
  return {ms:measured.paint-measured.start,domMs:measured.dom-measured.start,count:measured.count};
};
const springButton=(page,closed)=>page.getByRole('button',{name:closed?expandPattern:closePattern}).first();
const timeline=async page=>{
  await go(page,'/');await springButton(page,true).waitFor();
};
const closeSpring=async page=>{
  const button=springButton(page,false);
  if(await button.count()) { await button.click();await springButton(page,true).waitFor(); }
};
const expandSpring=async page=>{
  const start=await clock(page);await springButton(page,true).click();
  await page.getByTestId('timeline-stage').first().waitFor();
  return (await paint(page))-start;
};
const largestStage=async page=>{
  const stages=page.getByTestId('timeline-stage');const list=await stages.allTextContents();
  const count=s=>Number(s.match(/(\d+)\s*(?:\u7bc7|\u4ef6)/)?.[1]||0);
  let index=0;for(let i=1;i<list.length;i++)if(count(list[i])>count(list[index]))index=i;
  assert(count(list[index])>0,'stage count available');
  return {locator:stages.nth(index),declaredRows:count(list[index])};
};
const stageRows=locator=>locator.evaluate(el=>el.parentElement.querySelectorAll('[data-testid="timeline-event"]').length);
const expandStage=async page=>{
  const stage=await largestStage(page);
  if(await stageRows(stage.locator)>0){
    await stage.locator.click();await page.waitForFunction(()=>[...document.querySelectorAll('[data-testid="timeline-stage"]')].every(el=>!el.parentElement.querySelector('[data-testid="timeline-event"]')));
  }
  const start=await clock(page);await stage.locator.click();
  await page.waitForFunction(expected=>[...document.querySelectorAll('[data-testid="timeline-stage"]')].some(el=>el.parentElement.querySelectorAll('[data-testid="timeline-event"]').length===expected),stage.declaredRows);
  return {ms:(await paint(page))-start,rows:await stageRows(stage.locator)};
};
async function memory(cdp){
  await cdp.send('HeapProfiler.collectGarbage');
  const m=await cdp.send('Runtime.getHeapUsage');
  return {heapMiB:round(m.usedSize/1048576),heapCapacityMiB:round(m.totalSize/1048576)};
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});
  try{
    const cold=[],coldDom=[],coldNavigation=[];
    for(let trial=0;trial<5;trial++){
      const {page,finish}=await contextSetup(browser);
      const start=performance.now();await go(page,'/search');await page.getByRole('textbox').first().waitFor();
      coldNavigation.push(performance.now()-start);
      const found=await fillQuery(page,queries[0].q);assert(found.count>0);cold.push(found.ms);coldDom.push(found.domMs);
      await finish();
    }
    const {ctx,page,finish}=await contextSetup(browser);
    const cdp=await ctx.newCDPSession(page);
    const warm=[],warmDom=[],resultCounts={},period=[],stage=[],writeCall=[],writeUi=[],memoryTrend=[];
    await go(page,'/search');
    for(const q of queries){
      const measured=await fillQuery(page,q.q);resultCounts[q.family]=measured.count;
      if(q.family==='miss')assert.equal(measured.count,0);else assert(measured.count>0);
    }
    for(let trial=0;trial<5;trial++)for(const q of queries){
      const measured=await fillQuery(page,q.q);assert.equal(measured.count,resultCounts[q.family]);warm.push(measured.ms);warmDom.push(measured.domMs);
    }
    let rows=0,fullPeriodRows=0;
    await timeline(page);
    for(let i=0;i<16;i++){
      await closeSpring(page);period.push(await expandSpring(page));
      const expanded=await expandStage(page);stage.push(expanded.ms);rows=expanded.rows;
      assert(rows>0);fullPeriodRows=await page.getByTestId('timeline-event').count();
    }
    await go(page,'/me');
    const buttonFor=read=>page.getByRole('button',{name:event.title+'\uff0c'+(read?'\u53d6\u6d88\u5df2\u8bfb':'\u6807\u4e3a\u5df2\u8bfb'),exact:true});
    let wasRead=false;
    await buttonFor(wasRead).waitFor();memoryTrend.push(await memory(cdp));
    for(let trial=0;trial<20;trial++){
      const desired=!wasRead;
      const start=await page.evaluate(()=>{window.__perfWrites=[];return performance.now();});
      await buttonFor(wasRead).click();
      await page.waitForFunction(({key,desired})=>JSON.parse(localStorage.getItem(key)).readItems.includes('event-julu')===desired,{key,desired});
      await buttonFor(desired).waitFor();writeUi.push((await paint(page))-start);
      const write=await page.evaluate(desired=>window.__perfWrites.find(w=>w.read===desired)?.time,desired);
      assert.equal(typeof write,'number','production localStorage write recorded');writeCall.push(write-start);
      wasRead=desired;
      if((trial+1)%5===0)memoryTrend.push(await memory(cdp));
    }
    // Reopen fresh page with the same isolated context. Verify read-state and
    // every original bookmark, resume position and quiz result survives.
    await buttonFor(false).click();
    await page.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).readItems.includes('event-julu'),key);
    await page.reload();await buttonFor(true).waitFor();
    const persisted=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
    assert.equal(persisted.readItems.length,fixture.readItems.length+1);
    assert.deepEqual(persisted.positions,fixture.positions);assert.deepEqual(persisted.positionHeadings,fixture.positionHeadings);
    assert.deepEqual(persisted.favorites,fixture.favorites);assert.deepEqual(persisted.quiz,fixture.quiz);
    const output={platform:process.platform,engine:'Headless Chromium desktop host at 390x844 touch viewport',
      events:ids.length,stateBytes:Buffer.byteLength(JSON.stringify(fixture)),
      coldPageDevNavigationMs:stats(coldNavigation),coldFirstQueryDomMs:stats(coldDom),coldFirstQueryVisibleMs:stats(cold),
      warmQueryDomMs:stats(warmDom),warmQueryVisibleMs:stats(warm),resultCounts,
      springPeriodExpandToPaintMs:stats(period),largestSpringStageExpandToPaintMs:stats(stage),
      largestSpringStageRows:rows,renderedTimelineRowsAfterStage:fullPeriodRows,
      markReadToLocalStorageMs:stats(writeCall),markReadToVisibleAndPaintMs:stats(writeUi),
      rendererHeapAfterGC:memoryTrend,heapDeltaMiB:round(memoryTrend.at(-1).heapMiB-memoryTrend[0].heapMiB),
      notes:'Cold includes search debounce and fresh isolated contexts; page load uses dev Metro, not Android startup. Query timings originate at input event and actual result DOM mutation/second animation frame; expansion and update timings include Playwright command/wait and double animation frame. Production localStorage written only to synthetic profile. Heap excludes GPU/system/native memory. No network requests or page errors.'};
    await finish();console.log(JSON.stringify(output,null,2));
    if(process.env.GUANSHI_PERF_WEB_OUTPUT)fs.writeFileSync(process.env.GUANSHI_PERF_WEB_OUTPUT,JSON.stringify(output,null,2)+'\n');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
