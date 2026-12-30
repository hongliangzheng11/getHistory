const assert=require('node:assert/strict');
const {chromium}=require(process.env.GUANSHI_PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.GUANSHI_WEB_URL||'http://127.0.0.1:8219';
const key='visual-shiji.learning-state.v2';
const fixture={favorites:['event-guandu'],readItems:['event-guandu'],recentItems:['event-guandu'],positions:{'shiji-001':1},positionHeadings:{},darkMode:false,fontScale:1,quiz:{'three-red-cliffs':{attempts:1,correct:0,lastCorrect:false,stage:0,day:20000,due:20001}},lastRound:null};
(async()=>{
const browser=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});
try{for(const width of [320,390]){
const ctx=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true});
const errors=[],remote=[];await ctx.route('**/*',r=>{const u=r.request().url();if(u.startsWith(base+'/')||u===base||u.startsWith('data:')||u.startsWith('blob:'))return r.continue();remote.push(u);return r.abort()});
const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(30000);
await ctx.addInitScript(({key,fixture,width})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({...fixture,darkMode:width===320,fontScale:width===320?1.24:1}));},{key,fixture,width});
const go=p=>page.goto(base+p,{timeout:90000});const text=t=>page.getByText(t,{exact:typeof t==='string'}).filter({visible:true}).first();
const click=t=>text(t).click();const see=t=>text(t).waitFor();
const save=async(label,v)=>{await click('写'+label+'　＋');await page.getByLabel(label,{exact:true}).fill(v);await click('保存笔记');await see(v);await page.waitForFunction(({key,v})=>Object.values(JSON.parse(localStorage.getItem(key)).notes||{}).includes(v),{key,v});};
const layout=()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
await go('/detail/event-red-cliffs');await click(/个人笔记与时间轴/);
await save('个人笔记','荆州背景是我的阅读重点');
await page.getByLabel('时间轴名称').fill('三国探究');await click('创建并加入');
await page.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).timelines?.三国探究?.includes('event-red-cliffs'),key);
await page.getByLabel('搜索关联史事').fill('官渡');await page.getByRole('button',{name:'官渡之战',exact:true}).click();await save('关联笔记','两战相隔八年，继续核对');
await go('/detail/event-guandu');await click(/个人笔记与时间轴/);await see('两战相隔八年，继续核对');
await go('/me');await see('我的历史');await click(/我的笔记 · 2 条/);await page.getByLabel('搜索我的笔记').fill('荆州背景');await see('荆州背景是我的阅读重点');assert.equal(await text('两战相隔八年，继续核对').count(),0);
await page.getByLabel('搜索我的笔记').fill('');await see('两战相隔八年，继续核对');
await click('三国探究 · 1 篇');await click('重命名');await page.getByLabel('时间轴新名称 三国探究').fill('三国自选');await click('保存名称');
await page.waitForFunction(key=>!!JSON.parse(localStorage.getItem(key)).timelines?.三国自选,key);
await click('三国自选 · 1 篇');await page.getByRole('button',{name:/移出赤壁之战/}).click();
await see(/时间轴为空/);await page.reload();await click('三国自选 · 0 篇');await see(/时间轴为空/);
await click('删除时间轴');await see(/其中的历史资料、收藏、笔记及学习进度仍保留/);await click('取消');
await click('删除时间轴');await click('确认删除时间轴');
await page.waitForFunction(key=>!Object.prototype.hasOwnProperty.call(JSON.parse(localStorage.getItem(key)).timelines||{},'三国自选'),key);
const final=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);assert.deepEqual(final.favorites,fixture.favorites);assert.deepEqual(final.readItems,fixture.readItems);assert.deepEqual(final.quiz,fixture.quiz);assert.equal(final.notes['event-red-cliffs'],'荆州背景是我的阅读重点');assert.equal(final.notes['event-guandu|event-red-cliffs'],'两战相隔八年，继续核对');assert(await layout());assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
await ctx.close();console.log('P9 mobile',width,'note search, reciprocal private connection, collection rename/empty/delete, refresh and old records passed');
}}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

