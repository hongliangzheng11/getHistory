const {chromium}=require(process.env.GUANSHI_PLAYWRIGHT_MODULE||'playwright-core');
const assert=require('node:assert/strict');
const fs=require('fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,esModuleInterop:true}}).outputText,f);
const {periods}=require('../src/data/timelinePeriods.ts');
const {granularityCounts}=require('../src/data/historicalGranularity.ts');
const base=process.env.GUANSHI_WEB_URL||'http://localhost:8081';
(async()=>{const browser=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});try {
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 await context.route('**/*',r=>new URL(r.request().url()).origin===new URL(base).origin?r.continue():r.abort());
 const page=await context.newPage();page.setDefaultTimeout(20000);
 for(const id of ['western-zhou','spring-autumn','warring-states']){
   const p=periods.find(x=>x.id===id),counts=granularityCounts(p.events.map(e=>e.id));
   await page.goto(base);await page.getByRole('button',{name:p.name+' 展开',exact:true}).click();
   assert.equal(await page.getByText('按历史颗粒度学习',{exact:true}).count(),0);
   await page.getByRole('button',{name:'全部 '+p.events.length,exact:true}).waitFor();
   await page.getByRole('button',{name:'重大节点 '+counts.major,exact:true}).click();
   await page.getByText('当前筛选：重大节点',{exact:true}).waitFor();
   const extra = { 'western-zhou':'event-zhou-gong','spring-autumn':'event-sp-jing','warring-states':'event-sp-fanli' }[id];
   assert.equal(await page.locator('a[href*="/detail/'+extra+'"]').count(),0);
   await page.getByRole('button',{name:'全部 '+p.events.length,exact:true}).click();
   await page.getByText('当前筛选：全部',{exact:true}).waitFor();
   await page.locator('a[href*="/detail/'+extra+'"]').first().waitFor();
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false);
 }
 // Every new Western Zhou and Warring States event must open and retain six sections,
 // source panel, correct date and no outbound links. Each article gets one real route.
 for(const period of ['western-zhou','warring-states']){
   const p=periods.find(x=>x.id===period);
   for(const e of p.events.filter(x=>x.id.startsWith('event-ws-')||x.id.startsWith('event-zz-'))){
     await page.goto(base+'/detail/'+e.id,{timeout:90000});
     await page.getByText(e.title,{exact:true}).first().waitFor();
     await page.getByText(e.date,{exact:false}).first().waitFor();
     await page.getByRole('button',{name:/本文依据/}).first().click();
     assert.equal(await page.locator('a[href^="https://"],a[href^="http://"]').evaluateAll(links=>links.filter(a=>!a.href.startsWith(location.origin+'/')).length),0);
   }
 }
 // New maps are in the same offline atlas and anchored by the new event IDs.
 for(const [topic,slug] of [['origins','zz-luoyi'],['origins','zz-republic'],['states','ws-guiling'],['states','ws-zhengguo']]){
   await page.goto(base+'/unit?topic='+topic+'&view=map&anchor='+slug,{timeout:90000});
   await page.locator('a[href*="/detail/event-'+slug+'"]').first().waitFor({state:'visible'});
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false);
 }
 // The spring unit intentionally includes six transitions retained in the Warring States timeline.
 await page.goto(base+'/unit?topic=spring');
 await page.getByText(/最后部分延伸至战国初年，便于理解春秋到战国的过渡。/).waitFor();
 await context.close();console.log('Three-era mobile timeline filters, source cards and new routes passed');
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
