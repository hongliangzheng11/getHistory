const assert=require('node:assert/strict'),path=require('node:path');
const{chromium}=require(process.env.GUANSHI_PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.GUANSHI_WEB_URL||'http://localhost:8204';
(async()=>{const browser=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});let profiles=0;try{
 for(const [width,dark,fontScale] of [[320,true,1.24],[360,false,1],[390,false,1],[480,true,1.24]]){
  const ctx=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true});const errors=[],remote=[];
  await ctx.addInitScript(({dark,fontScale})=>localStorage.setItem('visual-shiji.learning-state.v2',JSON.stringify({favorites:[],readItems:[],recentItems:[],positions:{},positionHeadings:{},darkMode:dark,fontScale,quiz:{},lastRound:null})),{dark,fontScale});
  await ctx.route('**/*',r=>{const u=new URL(r.request().url());if(/^https?:$/.test(u.protocol)&&u.origin!==new URL(base).origin){remote.push(u.href);return r.abort();}return r.continue();});
  const p=await ctx.newPage();p.on('pageerror',e=>errors.push(String(e)));
  const go=async route=>{await p.goto(base+route,{timeout:90000});await p.waitForSelector('[dir=auto]');};
  const layout=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),p.url()+' '+width+' overflows');
  const noExternal=async()=>assert.deepEqual(await p.locator('a[href]').evaluateAll(xs=>xs.map(x=>x.href).filter(h=>!h.startsWith(location.origin+'/'))),[]);
  await go('/');
  const spring=p.getByTestId('timeline-period-spring-autumn');await spring.getByRole('button',{name:/展开/}).first().click();
  const sp=spring.getByTestId('period-comparison-spring-autumn');await sp.getByRole('button',{name:'同期局势',exact:true}).waitFor();
  assert.equal(await sp.getByTestId('comparison-lane').count(),0);
  await sp.getByRole('button',{name:'同期局势',exact:true}).click();
  await sp.getByRole('button',{name:'局势年份 前632年',exact:true}).click();await sp.getByTestId('comparison-selected-year').getByText(/前632年/).waitFor();
  assert.ok(await sp.getByTestId('comparison-lane').count()>=2);await layout();
  const states=p.getByTestId('timeline-period-warring-states');await states.getByRole('button',{name:/展开/}).first().click();
  assert.equal(await sp.count(),0);const ws=states.getByTestId('period-comparison-warring-states');
  await ws.getByRole('button',{name:'同期局势',exact:true}).click();await ws.getByRole('button',{name:'局势年份 前403年',exact:true}).click();
  await ws.getByTestId('comparison-selected-year').getByText(/前403年/).waitFor();await layout();await noExternal();
  await go('/detail/event-jingkang');const comparison=p.getByTestId('event-comparison');await comparison.getByRole('button',{name:'同期局势',exact:true}).click();
  await comparison.getByRole('button',{name:'局势年份 1127年',exact:true}).click();await comparison.getByTestId('comparison-selected-year').getByText(/1127年.*交叠/).waitFor();
  const current=comparison.getByTestId('comparison-current-lane');await current.first().waitFor();assert.equal(await current.first().locator('a[href]').count(),0);
  assert.ok(await comparison.getByRole('button',{name:'局势年份 1125年',exact:true}).count());assert.ok(await comparison.getByRole('button',{name:'局势年份 1142年',exact:true}).count());
  await layout();await noExternal();
  const history=p.getByTestId('knowledge-path-event-jingkang');await history.getByRole('button',{name:/事件脉络/}).click();
  await history.getByTestId('knowledge-path-current').waitFor();assert.equal(await history.getByTestId('knowledge-causal-arrow').count(),0);assert.ok(await history.getByTestId('knowledge-path-link').count()>=2);await layout();
  if(width===390&&process.env.GUANSHI_KNOWLEDGE_SCREENSHOT_DIR){await comparison.screenshot({path:path.join(process.env.GUANSHI_KNOWLEDGE_SCREENSHOT_DIR,'p2-jingkang-comparison.png')});await history.screenshot({path:path.join(process.env.GUANSHI_KNOWLEDGE_SCREENSHOT_DIR,'p2-jingkang-path.png')});}
  await go('/detail/event-wuchang-xinhai');const cause=p.getByTestId('knowledge-path-event-wuchang-xinhai');await cause.getByRole('button',{name:/事件脉络/}).click();await cause.getByTestId('knowledge-causal-arrow').first().waitFor();
  const target=cause.getByTestId('knowledge-path-link').first();await target.waitFor();const targetHref=await target.evaluate(el=>el.closest('a')?.getAttribute('href'));assert.ok(targetHref&&targetHref.includes('/detail/event-'));await target.click();await p.waitForURL(url=>url.pathname===new URL(targetHref,base).pathname);await layout();
  await go('/detail/event-audit-daoguang-silver');const near=p.getByTestId('event-comparison');await near.getByRole('button',{name:'前后时期对照',exact:true}).click();await near.getByText(/无事件当年截面/).first().waitFor();await near.getByTestId('comparison-selected-year').getByText(/事件之前|事件之后/).waitFor();await layout();
  await go('/detail/event-five-emperors');await p.getByTestId('knowledge-path-event-five-emperors').waitFor();assert.equal(await p.getByTestId('event-comparison').count(),0);
  await go('/detail/event-sp-xiqi');const ordinary=p.getByTestId('knowledge-path-event-sp-xiqi');await ordinary.getByRole('button',{name:/相关重大节点/}).click();await ordinary.getByTestId('knowledge-path-link').first().waitFor();assert.equal(await ordinary.getByTestId('knowledge-path-link').count(),1);await layout();await noExternal();
  assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);await ctx.close();profiles++;console.log('Knowledge context',width,dark,fontScale,'period accordion, actual years, causal/not causal, related link, undated guard and no external passed');
 }
 console.log('P2 context: '+profiles+' mobile profiles passed.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
