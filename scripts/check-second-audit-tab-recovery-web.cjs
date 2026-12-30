/* Isolated Playwright browser: no existing user profile or real data. */
const assert=require('node:assert/strict');
const {chromium}=require(process.env.GUANSHI_PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.GUANSHI_WEB_URL||'http://localhost:8110';
const key='visual-shiji.learning-state.v2',prefix='visual-shiji.learning-state.quarantine.v1.';
const blank={favorites:[],readItems:[],recentItems:[],positions:{},positionHeadings:{},darkMode:false,fontScale:1,quiz:{},lastRound:null};
const valid={...blank,favorites:['event-guandu'],readItems:['event-guandu'],recentItems:['event-guandu'],positions:{'shiji-001':2},quiz:{dazexiang:{attempts:1,correct:1,lastCorrect:true,stage:1,day:20000,due:20001}}};
const broken={...valid,quiz:{...valid.quiz,invalid:{attempts:1_000_000_001,correct:0,lastCorrect:true,stage:0,day:20000,due:19999}}};
const button=(p,name)=>p.getByRole('button',{name,exact:true}).filter({visible:true}).first();
const link=(p,href)=>p.locator('a[href="'+href+'"]:visible').first();
const route=(p,path)=>p.waitForURL(url=>url.pathname===path,{timeout:20000});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});
 const errors=[],external=[];
 async function withPage(run,initial=null){
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true});
  try {await ctx.route('**/*',r=>{const u=new URL(r.request().url());if(/^https?:$/.test(u.protocol)&&u.origin!==new URL(base).origin){external.push(u.href);return r.abort();}return r.continue();});
   if(initial!==null)await ctx.addInitScript(({key,initial})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,initial)},{key,initial});
   const p=await ctx.newPage();p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.message));await run(p);
  }finally{await ctx.close();}
 }
 try {
 const load=async(p,path)=>{await p.goto(base+path,{timeout:90000});await p.locator('[dir=auto]').first().waitFor({timeout:90000});};
 await withPage(async p=>{
   await load(p,'/people');
   // Native tab controls, not synthetic route calls: all five distinct destinations.
   for(const path of ['/','/chapters','/practice','/me','/people']){
     await link(p,path).click();await route(p,path);
   }
   await p.getByText('人物索引',{exact:true}).filter({visible:true}).first().click();
   const search=p.locator('input:visible').first();await search.fill('\u821c');
   await p.getByText('\u821c',{exact:true}).filter({visible:true}).first().click();await route(p,'/detail/person-shun');
   await button(p,'\u8fd4\u56de').click();await route(p,'/people');assert.equal(await search.inputValue(),'\u821c');
   await link(p,'/chapters').click();await route(p,'/chapters');
   await p.locator('button:not([inert] *):visible').filter({hasText:/\u4e94\u5e1d\u672c\u7eaa/}).first().click();await p.waitForURL(url=>url.pathname.startsWith('/detail/shiji-'));
   await button(p,'\u8fd4\u56de').click();await route(p,'/chapters');
   await link(p,'/me').click();await route(p,'/me');
   await p.getByText('最近浏览 / 在读 / 已读',{exact:true}).filter({visible:true}).first().click();
   await p.locator('button:not([inert] *):visible').filter({hasText:/\u4e94\u5e1d\u672c\u7eaa/}).first().click();await p.waitForURL(url=>url.pathname.startsWith('/detail/shiji-'));
   await button(p,'\u8fd4\u56de').click();await route(p,'/me');
   await load(p,'/detail/invalid-synthetic-id');await link(p,'/').click();await route(p,'/');
   console.log('Five real tab controls, People filter and detail back, chapters and Me history back, explicit invalid-detail return to Timeline passed.');
 }, JSON.stringify(valid));
 await withPage(async p=>{
   await load(p,'/me');
   await p.getByRole('alert').filter({hasText:/\u9694\u79bb\u5f02\u5e38\u9879/}).first().waitFor();
   const saved=await p.evaluate(({key,prefix})=>({primary:JSON.parse(localStorage.getItem(key)),archives:Object.keys(localStorage).filter(k=>k.startsWith(prefix)).map(k=>localStorage.getItem(k))}),{key,prefix});
   assert.deepEqual(saved.primary,valid);assert.deepEqual(saved.archives,[JSON.stringify(broken)]);
   if(process.env.GUANSHI_TEST_BACKUP_UI==='1'){const exportButton=button(p,'\u5bfc\u51fa\u5b66\u4e60\u8bb0\u5f55\u5907\u4efd');await exportButton.waitFor();
   const dl=p.waitForEvent('download');await exportButton.click();const chunks=[];for await(const chunk of await (await dl).createReadStream())chunks.push(chunk);assert.deepEqual(JSON.parse(Buffer.concat(chunks).toString()).state,valid);
   const chooser=p.waitForEvent('filechooser');await button(p,'\u9009\u62e9\u5907\u4efd\u6587\u4ef6\u5bfc\u5165').click();await (await chooser).setFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'guanshi-learning-backup',version:1,exportedAt:'2026-12-25T00:00:00.000Z',state:broken}))});
   await p.getByText(/\u5907\u4efd\u683c\u5f0f\u65e0\u6548/).first().waitFor();assert.deepEqual(await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),valid);}else{assert.equal(await p.getByText('学习记录备份',{exact:true}).count(),0);}
   await button(p,'\u77e5\u9053\u4e86').click();await p.reload({waitUntil:'domcontentloaded'});await p.getByText('我的历史',{exact:true}).waitFor();assert.deepEqual(await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),valid);
   console.log('Corrupt startup state isolated, complete raw locally archived, valid reading/favorite/review retained, reload persists; '+(process.env.GUANSHI_TEST_BACKUP_UI==='1'?'export and invalid import checked.':'normal backup UI hidden.'));
 },JSON.stringify(broken));
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
