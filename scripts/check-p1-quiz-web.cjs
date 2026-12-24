// P1-03 acceptance through the same detail -> review UI users open.
const assert = require('node:assert/strict'), fs = require('node:fs'), ts = require('typescript');
require.extensions['.ts'] = (m,f) => m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,esModuleInterop:true,target:9}}).outputText,f);
const { P1_FACT_QUESTIONS, P1_ORDER_QUESTIONS } = require('../src/data/p1Quiz.ts');
const { reviewEntry } = require('../src/context/learning.ts');
const { periods } = require('../src/data/timelinePeriods.ts');
const { EVENTS } = require('../src/data/shiji.ts');
const { chromium } = require(process.env.GUANSHI_PLAYWRIGHT_MODULE || 'playwright-core');
const base = process.env.GUANSHI_WEB_URL || 'http://localhost:8081';
const key='visual-shiji.learning-state.v2';
const errors=[], external=[];
async function go(page,path){await page.goto(base+'/'+path,{timeout:90000});await page.waitForSelector('[dir=auto]',{timeout:60000});}
const visible=(p,text)=>p.getByText(text,{exact:typeof text==='string'}).filter({visible:true}).first();
const clickPractice=async(page,entry)=>{
  const labels={direct:'复习相关内容',stage:'查看本阶段练习',period:'查看本历史时期练习'};
  await visible(page,new RegExp(labels[entry.scope])).click();
  await page.waitForURL(/\/review\?/);
  await page.getByRole('radio').first().waitFor();
  assert.equal(await page.getByRole('radio').count(),3);
};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});
 try {
   const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
   await context.route('**/*',route=>{
     const url=route.request().url();
     if(/^https?:/.test(url)&&!url.startsWith(base+'/')&&url!==base) {external.push(url);return route.abort();}
     return route.continue();
   });
   const p=await context.newPage();p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(String(e)));
   const id='event-zz-republic',fact=P1_FACT_QUESTIONS.find(q=>q.relatedId===id),order=P1_ORDER_QUESTIONS.find(q=>q.id==='p1-order-western-zhou');
   await go(p,'detail/'+id);
   await clickPractice(p,reviewEntry(id));
   await visible(p,fact.question).waitFor();
   const wrong=(fact.answer+1)%3;
   await p.getByRole('radio').nth(wrong).click();
   await visible(p,/正确答案是/).waitFor();
   await p.getByRole('button',{name:'下一题'}).click();
   await visible(p,/时间排序题/).waitFor();
   await visible(p,order.question).waitFor();
   await p.getByRole('radio').filter({hasText:order.options[order.answer]}).click();
   await visible(p,'答对了').waitFor();
   // Three separately clickable offline source records support the sequence.
   for(const title of ['周武王克商','共和行政与王年纪年的转折','幽王死于骊山，西周结束']){
     await p.getByRole('link',{name:new RegExp('回看事件.*'+title)}).waitFor();
   }
   await p.getByRole('button',{name:'查看结果'}).click();
   await visible(p,'1 / 2').waitFor();
   await p.waitForFunction(({key,fact,order})=>{
     const s=JSON.parse(localStorage.getItem(key)||'null');
     return s?.quiz?.[fact]?.attempts===1 && s.quiz[fact].lastCorrect===false &&
       s?.quiz?.[order]?.attempts===1 && s.quiz[order].lastCorrect===true && s.lastRound?.score===1&&s.lastRound?.total===2;
   },{key,fact:fact.id,order:order.id});
   await go(p,'me');
   await p.waitForFunction(({key,fact,order})=>{const s=JSON.parse(localStorage.getItem(key)||'null');return s?.quiz?.[fact]?.attempts===1&&s?.quiz?.[order]?.attempts===1;},{key,fact:fact.id,order:order.id});
   const scopeChecks=[];
   for (const scope of ['stage','period']){
     const event=EVENTS.find(e=>reviewEntry(e.id).scope===scope);
     assert.ok(event,scope);
     await go(p,'detail/'+event.id);await clickPractice(p,reviewEntry(event.id));
     await visible(p,scope==='stage'?/以下练习来自同一阶段/:/同一历史时期的拓展/).waitFor();
     scopeChecks.push([scope,event.id]);
   }
   const periodChecks=[];
   for (const period of periods) {
     const event=period.events.find(e=>reviewEntry(e.id).scope==='direct');
     assert.ok(event,period.id);
     await go(p,'detail/'+event.id);await clickPractice(p,reviewEntry(event.id));
     periodChecks.push(period.id);
   }
   assert.equal(external.length,0,'review attempted an external request');
   assert.equal(errors.length,0,errors.join('\n'));
   console.log(JSON.stringify({reviewedPeriods:periodChecks.length,scopeChecks,factWrongSaved:true,orderCorrectSaved:true,threeOfflineSources:true,roundScore:'1/2',external:external.length,errors:errors.length}));
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

