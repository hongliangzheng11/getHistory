const assert=require('node:assert/strict');
const {chromium}=require(process.env.GUANSHI_PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.GUANSHI_WEB_URL||'http://127.0.0.1:8218';
const key='visual-shiji.learning-state.v2';
const blank={favorites:[],readItems:[],recentItems:[],positions:{},positionHeadings:{},darkMode:false,fontScale:1,quiz:{},lastRound:null};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});
 try{for(const width of [320,390]){
  const ctx=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true});
  const errors=[],remote=[];
  await ctx.route('**/*',r=>{const u=r.request().url();if(u.startsWith(base+'/')||u===base||u.startsWith('data:')||u.startsWith('blob:'))return r.continue();remote.push(u);return r.abort();});
  const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(30000);
  await ctx.addInitScript(({key,blank,width})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({...blank,darkMode:width===320,fontScale:width===320?1.24:1}));},{key,blank,width});
  const go=path=>page.goto(base+path,{timeout:90000});
  const see=async t=>page.getByText(t,{exact:typeof t==='string'}).filter({visible:true}).first().waitFor();
  const click=async t=>page.getByText(t,{exact:typeof t==='string'}).filter({visible:true}).first().click();
  const layout=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await go('/');await click('第一次使用？从一段历史开始');
  await see(/不需要先设置计划/);await click('兴趣探索　›');
  await page.waitForURL(/\/plan\?topic=interest/);await see('学习计划');
  await click('7 天');await click('2 篇');await click('开始计划');
  await page.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).plan?.daily===2,key);
  await page.reload();await see(/已读 0\/14 篇/);await layout();
  const s=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
  await page.evaluate(({key,s})=>localStorage.setItem(key,JSON.stringify({...s,recentItems:['event-red-cliffs'],readItems:['event-red-cliffs'],favorites:['event-guandu']})),{key,s});
  await go('/');await see(/继续上一条线索/);await see(/魏蜀吴相继建立/);
  await page.getByLabel(/继续历史：魏蜀吴相继建立/).click();
  await page.waitForURL(/event-three-kingdoms-start/);
  await go('/search');await page.locator('input').filter({visible:true}).first().fill('赤壁');await page.locator('a[href^="/detail/event-red-cliffs"]').filter({visible:true}).first().click();await page.waitForURL(/event-red-cliffs/);
  await see('接下来想了解什么？');await see(/了解背景|追溯起因/);await see(/继续历史/);await see(/系统学习 ·/);
  await layout();await page.getByText(/继续历史 · 220/).filter({visible:true}).first().click();
  await page.waitForURL(/event-three-kingdoms-start/);
  await page.getByRole('button',{name:'返回',exact:true}).filter({visible:true}).first().click();await page.waitForURL(/\/search/);assert.equal(await page.locator('input').filter({visible:true}).first().inputValue(),'赤壁');
  assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);await ctx.close();
  console.log('P8 mobile',width,'optional learning mode, persisted plan, current event continuation, route and Back passed');
 }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

