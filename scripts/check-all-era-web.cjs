const fs=require('fs'),ts=require('typescript'),assert=require('node:assert/strict');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,esModuleInterop:true}}).outputText,f);
const {periods}=require('../src/data/timelinePeriods.ts'),{allEraDrafts,periodUnit}=require('../src/data/eraExpansion.ts'),{granularityCounts}=require('../src/data/historicalGranularity.ts');
const {allEraMapFrames}=require('../src/data/eraExpansionMaps.ts');
const {chromium}=require(process.env.GUANSHI_PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.GUANSHI_WEB_URL||'http://localhost:8081';
(async()=>{const browser=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});let errors=[],external=0;
try{
 async function context(width=390){
  const c=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true});
  await c.route('**/*',r=>{if(new URL(r.request().url()).origin===new URL(base).origin)return r.continue();external++;return r.abort()});
  const p=await c.newPage();p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(e.message));return {c,p};
 }
 const {c,p}=await context();
 for(const period of periods){
  const total=period.events.length,counts=granularityCounts(period.events.map(e=>e.id));
  await p.goto(base,{timeout:90000});
  await p.getByRole('button',{name:period.name+' 展开',exact:true}).click();
  assert.equal(await p.getByText('按历史颗粒度学习',{exact:true}).count(),0);
  await p.getByRole('button',{name:'全部 '+total,exact:true}).waitFor();
  if(counts.major){await p.getByRole('button',{name:'重大节点 '+counts.major,exact:true}).click();await p.getByText('当前筛选：重大节点',{exact:true}).waitFor();}
  await p.getByRole('button',{name:'全部 '+total,exact:true}).click();
  await p.getByText('当前筛选：全部',{exact:true}).waitFor();
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),period.id);
 }
 // Every new event comes from an independent real app route.
 const chunks=Array.from({length:3},(_,i)=>allEraDrafts.filter((_,j)=>j%3===i));
 await Promise.all(chunks.map(async (group)=>{
  const {c:ctx,p:page}=await context();
  try{for(const d of group){
    await page.goto(base+'/detail/event-'+d.id,{timeout:90000});
    await page.getByText(d.title,{exact:true}).first().waitFor();
    await page.getByText(d.date,{exact:false}).first().waitFor();
    await page.getByText(d.sections[0][0],{exact:true}).first().waitFor();
    await page.getByText(d.sections[5][0],{exact:true}).first().waitFor();
    await page.getByRole('button',{name:/本文依据/}).first().click();
    const outbound=await page.locator('a[href]').evaluateAll(links=>links.map(a=>a.href).filter(h=>!h.startsWith(location.origin+'/')));
    assert.deepEqual(outbound,[],d.id);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),d.id);
  }}finally{await ctx.close()}
 }));
 for(const m of allEraMapFrames){
  const id=m.frame.spots[0][1];
  const route='unit?topic='+m.topic+'&view='+(m.topic==='tang'?'early-map':'map')+'&anchor='+id;
  await p.goto(base+'/'+route,{timeout:90000});
  await p.locator('a[href*="/detail/event-'+id+'"]').first().waitFor({state:'visible'});
 }
 // Each topic still has a path entry and summary counts.
 for(const topic of Object.values(periodUnit).filter((v,i,a)=>a.indexOf(v)===i)){
   await p.goto(base+'/unit?topic='+topic,{timeout:90000});
   await p.getByText(/研读层级/).first().waitFor();
 }
 await c.close(); assert.deepEqual(errors,[]);
 console.log('Verified 19 mobile timeline eras,',allEraDrafts.length,'new article readers,',allEraMapFrames.length,'map anchors, 12 topic paths; all external navigation absent; external requests intercepted',external);
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
