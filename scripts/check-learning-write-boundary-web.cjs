// Isolated actual browser import, rejected normal mutation, valid subsequent
// mutation, reload and export at the exact supported record limit.
const assert=require('node:assert/strict');
const {chromium}=require(process.env.GUANSHI_PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.GUANSHI_WEB_URL||'http://localhost:8113';
const key='visual-shiji.learning-state.v2',prefix='visual-shiji.learning-state.quarantine.v1.';
const favorites=Array.from({length:20000},(_,i)=>'legacy-'+i);
const state={favorites,readItems:[],recentItems:[],positions:{},positionHeadings:{},darkMode:false,fontScale:1,quiz:{},lastRound:null};
const showBackup=process.env.GUANSHI_TEST_BACKUP_UI==='1';
const raw=JSON.stringify({format:'guanshi-learning-backup',version:1,exportedAt:'2026-12-25T00:00:00.000Z',state});
const button=(p,name)=>p.getByRole('button',{name,exact:true}).filter({visible:true}).first();
(async()=>{const browser=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});
try {const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true});const errors=[],external=[];
await ctx.route('**/*',r=>{const u=new URL(r.request().url());if(/^https?:$/.test(u.protocol)&&u.origin!==new URL(base).origin){external.push(u.href);return r.abort();}return r.continue();});
if(!showBackup)await ctx.addInitScript(({key,state})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(state));},{key,state});
const p=await ctx.newPage();p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(e.message));
const load=async(path)=>{await p.goto(base+path,{timeout:90000});await p.locator('[dir=auto]').first().waitFor({timeout:90000});};
const read=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
await load('/me');if(showBackup){const pending=p.waitForEvent('filechooser');await button(p,'\u9009\u62e9\u5907\u4efd\u6587\u4ef6\u5bfc\u5165').click();await(await pending).setFiles({name:'limit.json',mimeType:'application/json',buffer:Buffer.from(raw)});
await p.getByText(/\u5bfc\u5165\u9884\u89c8/).first().waitFor();await button(p,'\u786e\u8ba4\u5408\u5e76\u5b66\u4e60\u8bb0\u5f55').click();await p.getByText(/\u5b66\u4e60\u8bb0\u5f55\u5df2\u5408\u5e76/).first().waitFor();assert.deepEqual((await read()).favorites,favorites);}else{await p.getByText('我的书笺',{exact:true}).waitFor();assert.equal(await p.getByText('学习记录备份',{exact:true}).count(),0);assert.deepEqual((await read()).favorites,favorites);}
await load('/detail/event-guandu');await button(p,'\u6536\u85cf').waitFor();await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).recentItems.includes('event-guandu'),key);
await button(p,'\u6536\u85cf').click();await p.getByRole('alert').filter({hasText:/\u5b66\u4e60\u8bb0\u5f55\u5bb9\u91cf/}).waitFor();assert.deepEqual((await read()).favorites,favorites);assert.ok(await button(p,'\u6536\u85cf').isVisible());
await button(p,'\u5173\u95ed\u63d0\u793a').click();await load('/me');await p.getByRole('button',{name:/\u5b98\u6e21\u4e4b\u6218.*\u6807\u4e3a\u5df2\u8bfb/}).filter({visible:true}).first().click();await p.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).readItems.includes('event-guandu'),key);
await load('/me');if(showBackup){const dlPromise=p.waitForEvent('download');await button(p,'\u5bfc\u51fa\u5b66\u4e60\u8bb0\u5f55\u5907\u4efd').click();const chunks=[];for await(const chunk of await(await dlPromise).createReadStream())chunks.push(chunk);const exported=JSON.parse(Buffer.concat(chunks).toString());assert.deepEqual(exported.state.favorites,favorites);assert.deepEqual(exported.state.readItems,['event-guandu']);}else{await p.getByText('我的书笺',{exact:true}).waitFor();assert.deepEqual((await read()).favorites,favorites);assert.deepEqual((await read()).readItems,['event-guandu']);}assert.equal(await p.evaluate(prefix=>Object.keys(localStorage).filter(k=>k.startsWith(prefix)).length,prefix),0);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
console.log('20,000-ID '+(showBackup?'backup import':'synthetic persisted state')+'; 20,001st favorite rejected visibly, legitimate mark-read saved, reload '+(showBackup?'and export ':'')+'preserves all IDs.');await ctx.close();
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
