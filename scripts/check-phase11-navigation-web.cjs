const assert=require('node:assert/strict');
const {chromium}=require(process.env.GUANSHI_PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.GUANSHI_WEB_URL||'http://127.0.0.1:8221',key='visual-shiji.learning-state.v2';
(async()=>{const browser=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});try{for(const width of [320,390,480]){
const ctx=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true});
const errors=[],remote=[];await ctx.route('**/*',r=>{const u=r.request().url();if(u.startsWith(base+'/')||u===base||u.startsWith('data:')||u.startsWith('blob:'))return r.continue();remote.push(u);return r.abort()});
const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(30000);
await ctx.addInitScript(({key,width})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({favorites:[],readItems:[],recentItems:[],positions:{},positionHeadings:{},darkMode:width===320,fontScale:width===320?1.24:1,quiz:{},lastRound:null}));},{key,width});
const go=p=>page.goto(base+p,{timeout:90000}),text=t=>page.getByText(t,{exact:typeof t==='string'}).filter({visible:true}).first(),see=t=>text(t).waitFor(),click=t=>text(t).click(),route=p=>page.waitForURL(u=>u.pathname===p);
const back=()=>page.getByRole('button',{name:'返回',exact:true}).filter({visible:true}).first().click();
const layout=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
await go('/');
for(const [path,label] of [['/people','探索'],['/chapters','研读'],['/practice','温故'],['/me','我的'],['/','观史']]){
  const a=page.locator('a[href="'+path+'"]').filter({hasText:label,visible:true}).first();await a.click();await route(path);await layout();
}
await page.locator('a[href="/people"]').filter({hasText:'探索',visible:true}).first().click();await route('/people');
await click('历史地图');await see('历史地图 · 12 个专题');
for(const name of ['上古与夏商西周','春秋诸侯','战国与秦统一','秦末与楚汉','西汉与东汉','东汉末与三国','两晋与南北朝','隋唐兴亡','五代与宋辽夏金','元明与清前期','晚清变局','民国与近代转型'])await page.getByRole('button',{name,exact:true}).filter({visible:true}).first().waitFor();
await page.getByRole('button',{name:'秦末与楚汉',exact:true}).filter({visible:true}).first().click();await page.waitForURL(/\/unit\?topic=chu&view=map/);await see(/按时期、地点或事件阅读/);await layout();await back();await route('/people');
await page.locator('a[href="/practice"]').filter({hasText:'温故',visible:true}).first().click();await route('/practice');
await click('同期判断');await page.getByLabel('查找练习文章').fill('赤壁');
await page.locator('a[href*="relatedId=event-red-cliffs"][href*="practice=concurrent"]').filter({visible:true}).first().click();await route('/review');
await page.getByRole('radio').filter({visible:true}).first().click();
await click('在时间轴定位本题史事　›');await page.waitForURL(/\/history\?id=event-red-cliffs/);await see(/208年/);await layout();await back();await route('/review');await see(/答对了|正确答案是/);
assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);await ctx.close();
console.log('P11 mobile',width,'five real tab controls, 12 maps, practice→timeline→preserved feedback and layout passed');
}}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});

