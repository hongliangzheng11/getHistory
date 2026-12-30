const assert=require('node:assert/strict');
const { chromium }=require(process.env.GUANSHI_PLAYWRIGHT_MODULE || 'playwright-core');
const base=process.env.GUANSHI_WEB_URL || 'http://localhost:8215';
const key='visual-shiji.learning-state.v2';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});
 try{
 for(const [width,darkMode,fontScale] of [[320,true,1.24],[360,false,1],[390,false,1],[480,true,1.24]]){
   const ctx=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true});
   const errors=[],remote=[];
   await ctx.addInitScript(({key,darkMode,fontScale})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({favorites:[],readItems:[],recentItems:[],positions:{},positionHeadings:{},darkMode,fontScale,quiz:{},lastRound:null}));},{key,darkMode,fontScale});
   await ctx.route('**/*',r=>{if(r.request().url().startsWith(base+'/'))return r.continue();remote.push(r.request().url());return r.abort()});
   const p=await ctx.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(String(e.message)));
   const see=async s=>p.getByText(s,{exact:typeof s==='string'}).filter({visible:true}).first().waitFor();
   const click=async s=>p.getByText(s,{exact:typeof s==='string'}).filter({visible:true}).first().click();
   const panel=()=>p.getByTestId('relation-selected-panel').filter({visible:true});
   const node=id=>p.getByTestId('dynamic-relation-node-person-'+id).filter({visible:true});
   const graph=()=>p.getByTestId('dynamic-relation-graph').filter({visible:true});
   const layout=async()=>{
     assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'page overflow '+width);
     if(await graph().count())assert(await graph().evaluate(el=>{
       const a=el.getBoundingClientRect();
       return [...el.querySelectorAll('[data-testid^="dynamic-relation-node-"]')].every(n=>{let b=n.getBoundingClientRect();return b.top>=a.top-1&&b.bottom<=a.bottom+1&&b.left>=a.left-1&&b.right<=a.right+1&&b.width>=44&&b.height>=44&&n.scrollHeight<=n.clientHeight+1});
     }),'graph node overflow '+width);
   };
   try{
     await p.goto(base+'/detail/person-liubei',{timeout:90000});
     await click('查看人物关系网　›');await p.waitForURL(/\/relations\?id=person-liubei/);
     await see('刘备与孙权');
     assert.equal(await panel().getByTestId('relation-history-phase').count(),4);
     for(const s of [/联合抗曹/,/利益冲突与议和/,/联盟破裂/,/军事对抗/])await see(s);
     await see(/并不等于两人初次相识/);
     await click('本阶段史料出处');await see(/三国志/);
     await click(/共同关联的史事 ·/);await see(/同篇出现不等于相识/);
     await layout();
     // Choosing graph nodes and rapid re-selection must not add a history entry.
     const before=await p.evaluate(()=>history.length);
     await node('caocao').click();await see('刘备与曹操');
     await node('sunquan').evaluate(el=>{el.click();el.click();el.click()});await see('刘备与孙权');
     assert.equal(await p.evaluate(()=>history.length),before);
     await layout();
     // Focus on the peer's network and cycle back to the original origin.
     for(let i=0;i<3;i++){
       await click('以孙权为中心继续探索　›');
       await p.waitForURL(/\/relations\?id=person-sunquan/);
       await node('liubei').click();await see('孙权与刘备');
       await click('以刘备为中心继续探索　›');
       await p.waitForURL(/\/relations\?id=person-liubei/);
       await node('sunquan').click();await see('刘备与孙权');
     }
     assert((await p.evaluate(()=>history.length))<=before+1,'focus cycle grows history');
     await p.reload();await see('刘备与孙权');
     await p.getByRole('button',{name:'返回',exact:true}).filter({visible:true}).first().click();
     await p.waitForURL(/\/detail\/person-liubei/);
     // Disputed and contextual rows must not invent a chronological phase.
     await p.goto(base+'/relations?id=person-liubei&peer=person-zhugeliang');
     await see('刘备与诸葛亮');await panel().getByTestId('relation-caution').waitFor();
     assert.equal(await panel().getByTestId('relation-history-phase').count(),0);
     await panel().getByTestId('relation-no-dated-phase').waitFor();await layout();
     await p.goto(base+'/relations?id=person-zhang-xueliang&peer=person-puyi');
     await see('张学良与溥仪');await see(/没有足够材料确认两人直接交往/);
     assert.equal(await panel().getByTestId('relation-history-phase').count(),0);
     await layout();
     assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
     console.log('Phase5 mobile',width,darkMode,fontScale,'dynamic phases, evidence, no contact inference, no overflow, rapid click/cycle/reload/Back and offline passed');
   }catch(e){console.log(p.url(),await p.evaluate(()=>document.body.innerText.slice(0,2000)));throw e;}
   finally{await ctx.close();}
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

