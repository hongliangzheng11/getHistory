const assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require(process.env.GUANSHI_PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.GUANSHI_WEB_URL||'http://localhost:8150';
const screenshotDir=process.env.GUANSHI_PORTRAIT_UI_SCREENSHOT_DIR;
(async()=>{const browser=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});try{
 for(const [width,dark,fontScale] of [[390,false,1],[320,true,1.24]]){
 const ctx=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true});const errors=[],remote=[];
 await ctx.addInitScript(({dark,fontScale})=>{if(!localStorage.getItem('visual-shiji.learning-state.v2'))localStorage.setItem('visual-shiji.learning-state.v2',JSON.stringify({favorites:[],readItems:[],recentItems:[],positions:{},positionHeadings:{},darkMode:dark,fontScale,quiz:{},lastRound:null}));},{dark,fontScale});
 await ctx.route('**/*',r=>{const u=new URL(r.request().url());if(/^https?:$/.test(u.protocol)&&u.origin!==new URL(base).origin){remote.push(u.href);return r.abort();}return r.continue();});
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(String(e)));
 const go=async route=>{await page.goto(base+route,{timeout:90000});await page.waitForSelector('[dir=auto]',{timeout:90000});};
 await go('/detail/person-bi-sheng');const header=page.getByTestId('person-compact-header');await header.waitFor();await header.getByTestId('person-seal-person-bi-sheng').waitFor();await header.getByTestId('person-seal-person-bi-sheng').getByText('\u6bd5',{exact:true}).waitFor();
 assert.equal(await page.getByTestId('person-portrait-panel').count(),0);await header.getByText('\u6bd5\u6607',{exact:true}).waitFor();await header.getByTestId('portrait-label-person-bi-sheng').waitFor();
 const rect=await header.boundingBox();assert(rect&&rect.height<=170,JSON.stringify(rect));assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));if(screenshotDir&&width===390)await page.screenshot({path:path.join(screenshotDir,'guanshi-016-no-image-detail.png')});
 await go('/detail/person-confucius');await page.getByTestId('person-portrait-panel').waitFor();assert.equal(await page.getByTestId('person-compact-header').count(),0);await page.getByTestId('person-image-person-confucius').waitFor();await page.getByRole('button',{name:/\u56fe\u50cf\u51fa\u5904\u4e0e\u7248\u6743/}).click();await page.getByText(/\u540e\u4e16|\u4f20\u7edf/).filter({visible:true}).first().waitFor();
 await go('/search');const input=page.locator('input:visible').first();
 await input.fill('\u5b54\u5b50');const image=page.getByTestId('person-image-person-confucius-search');await image.waitFor();await page.waitForFunction(()=>{const n=document.querySelector('[data-testid="person-image-person-confucius-search"]');return !!n&&[...(n.tagName==='IMG'?[n]:n.querySelectorAll('img'))].some(i=>i.complete&&i.naturalWidth>0)});
 await page.getByTestId('portrait-label-person-confucius-search').waitFor();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));if(screenshotDir&&width===390)await page.screenshot({path:path.join(screenshotDir,'guanshi-016-search-avatar.png')});
 await input.fill('\u5173\u7fbd');await page.getByTestId('person-seal-person-guanyu-search').waitFor();assert.equal(await page.getByTestId('person-image-person-guanyu-search').count(),0);assert.equal(await page.getByTestId('person-image-person-confucius-search').count(),0);
 await input.fill('\u5b59\u6b66');await page.getByTestId('person-avatar-person-sunwu-search').waitFor();await page.getByTestId('person-avatar-person-sun-wu-revolution-search').waitFor();
 await input.fill('\u5b59\u4e2d\u5c71');await page.getByTestId('person-image-person-sun-yat-sen-search').waitFor();await page.getByTestId('portrait-label-person-sun-yat-sen-search').getByText('\u5386\u53f2\u7167\u7247',{exact:true}).waitFor();
 assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);await ctx.close();console.log('P3 portrait layout',width,dark,fontScale,'compact header height',rect.height);}
 const blocked=await browser.newContext({viewport:{width:390,height:844}});
 await blocked.route('**/*',r=>{const u=r.request().url();if(/\/person-confucius(?:\.[a-f0-9]+)?\.jpg(?:[?#]|$)/i.test(u))return r.abort();return u.startsWith(base+'/')||u.startsWith('data:')?r.continue():r.abort();});
 const fallback=await blocked.newPage();await fallback.goto(base+'/search');await fallback.locator('input:visible').first().fill('\u5b54\u5b50');
 await fallback.getByTestId('person-seal-person-confucius-search').waitFor();assert.equal(await fallback.getByTestId('person-image-person-confucius-search').count(),0);await blocked.close();console.log('Search blocked image gracefully returns to name seal.');
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
