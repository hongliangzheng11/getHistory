const {chromium}=require(process.env.GUANSHI_PLAYWRIGHT_MODULE||'playwright-core');
const assert=require('node:assert/strict');
const base=process.env.GUANSHI_WEB_URL||'http://localhost:8081';
(async()=>{const browser=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});try{
for(const width of [320,390,480]){
const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true});
const page=await context.newPage();page.setDefaultTimeout(15000);
await page.goto(base,{timeout:90000});
await page.getByText(/初学推荐 · 从历史起点开始/).waitFor();
const first=page.getByRole('button',{name:/西汉后期.*展开/}),second=page.getByRole('button',{name:/三国.*展开/});
await second.click();await page.getByRole('button',{name:/三国.*收起/}).waitFor();
await first.click();await page.getByRole('button',{name:/西汉后期.*收起/}).waitFor();
assert.equal(await page.getByRole('button',{name:/三国.*收起/}).count(),0);
const rect=await page.getByRole('button',{name:/西汉后期.*收起/}).boundingBox();assert.ok(rect.y>=0&&rect.y<844,JSON.stringify(rect));
await page.getByRole('button',{name:/西汉后期.*收起/}).click();
assert.equal(await page.getByRole('button',{name:/西汉后期.*收起/}).count(),0);
await page.evaluate(()=>localStorage.setItem('visual-shiji.learning-state.v2',JSON.stringify({recentItems:['event-sp-wujin'],readItems:[],favorites:[],positions:{},darkMode:false,fontScale:1,quiz:{},lastRound:null})));
await page.reload();await page.getByText(/继续阅读 · 首个未读阶段/).waitFor();await page.getByRole('link',{name:'进入春秋诸侯专题'}).waitFor();
assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
await context.close();
}
console.log('Accordion, topic recommendation, new/returning users and mobile layout passed.');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
