const assert=require('node:assert/strict');
const {chromium}=require(process.env.GUANSHI_PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.GUANSHI_WEB_URL||'http://localhost:8081';
const key='visual-shiji.learning-state.v2',prefix='visual-shiji.learning-state.person-alias-archive.v1.';
const alias='person-me-meng-chang',id='person-meng-chang',a2='person-me-yeli-renrong',id2='person-yeli-renrong';
const initial={favorites:[alias,id,a2],readItems:[id,alias,a2],recentItems:[alias,id,a2],positions:{[alias]:5,[id]:1,[a2]:2},positionHeadings:{[alias]:'old heading',[id]:'new heading'},darkMode:false,fontScale:1,quiz:{dazexiang:{attempts:1,correct:1,lastCorrect:true,stage:1,day:20000,due:20001}},lastRound:{day:20000,score:1,total:1}};
(async()=>{const browser=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});try{
const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}); const errors=[],remote=[];
await ctx.route('**/*',r=>{const u=new URL(r.request().url());if(/^https?:$/.test(u.protocol)&&u.origin!==new URL(base).origin){remote.push(u.href);return r.abort();}return r.continue();});
await ctx.addInitScript(({key,initial})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(initial));},{key,initial});
const page=await ctx.newPage();page.on('pageerror',e=>errors.push(String(e)));await page.goto(base+'/detail/'+alias,{timeout:90000});await page.getByText('\u5b5f\u6636',{exact:true}).first().waitFor({timeout:90000});
await page.waitForFunction(({key,id})=>JSON.parse(localStorage.getItem(key)).favorites[0]===id,{key,id});
let data=await page.evaluate(({key,prefix})=>({state:JSON.parse(localStorage.getItem(key)),archive:Object.keys(localStorage).filter(k=>k.startsWith(prefix)).map(k=>JSON.parse(localStorage.getItem(k)))}),{key,prefix});
assert.deepEqual(data.state.favorites,[id,id2]);assert.deepEqual(data.state.readItems,[id,id2]);assert.equal(data.state.positions[id],5);assert.equal(data.state.positionHeadings[id],'old heading');assert.deepEqual(data.state.quiz,initial.quiz);assert.deepEqual(data.archive,[initial]);
await page.reload();await page.getByText('\u5b5f\u6636',{exact:true}).first().waitFor();await page.goto(base+'/detail/'+a2);await page.getByText('\u91ce\u5229\u4ec1\u8363',{exact:true}).first().waitFor();
await page.goto(base+'/search');await page.locator('input:visible').first().fill('\u5b5f\u6636');await page.locator('a[href="/detail/'+id+'"]').first().waitFor();assert.equal(await page.locator('a[href="/detail/'+alias+'"]').count(),0);
assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);await ctx.close();console.log('Browser person migration: old deep links, raw archive, preserved quiz, reload and canonical search passed.');}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});