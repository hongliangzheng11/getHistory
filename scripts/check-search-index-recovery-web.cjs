/* Web intentionally uses full JS, so it must never display a false native
 * failure/retry banner. Fresh isolated context; race recent queries and verify
 * the displayed target/result count belongs to the latest query.
 */
const assert=require('node:assert/strict');
const {chromium}=require(process.env.GUANSHI_PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.GUANSHI_WEB_URL||'http://localhost:8112';
const storageKey='visual-shiji.learning-state.v2';
const blank={favorites:[],readItems:[],recentItems:[],positions:{},positionHeadings:{},darkMode:false,fontScale:1,quiz:{},lastRound:null};
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});
  try{
    const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const remote=[],errors=[];
    await context.route('**/*',route=>{
      const url=route.request().url();
      if(url===base||url.startsWith(base+'/')||url.startsWith('data:')||url.startsWith('blob:'))return route.continue();
      remote.push(url);return route.abort();
    });
    await context.addInitScript(({storageKey,blank})=>{if(localStorage.getItem(storageKey)===null)localStorage.setItem(storageKey,JSON.stringify(blank));},{storageKey,blank});
    const page=await context.newPage();page.setDefaultTimeout(30000);
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto(base+'/search',{timeout:90000});
    const input=page.getByRole('textbox').first();await input.waitFor();
    const resultCount=n=>page.getByText('\u627e\u5230 '+n+' \u6761\u76f8\u5173\u5185\u5bb9',{exact:true}).first();
    const warning=page.getByText(/\u641c\u7d22\u4ecd\u53ef\u6b63\u5e38\u4f7f\u7528\uff0c\u5df2\u5207\u6362\u81f3\u5907\u7528\u641c\u7d22\u65b9\u5f0f/);
    const retry=page.getByRole('button',{name:/\u91cd\u65b0\u52a0\u8f7d\u641c\u7d22/});
    const noWarning=async()=>{assert.equal(await warning.count(),0);assert.equal(await retry.count(),0);};
    await input.fill('\u5173\u7fbd');await resultCount(23).waitFor();
    await page.locator('a[href*="/detail/person-guanyu"]').first().waitFor();await noWarning();
    // Rapid changes before and after debounce: a later exact-year query remains
    // the current result even after old lookup promises could have finished.
    await input.fill('\u4e09\u56fd');await page.waitForTimeout(55);
    await input.fill('\u9879\u7fbd\u672c\u7eaa');await page.waitForTimeout(155);
    await input.fill('1023');await resultCount(3).waitFor();
    await page.locator('a[href*="/detail/event-me-song-jiaozi"]').first().waitFor();
    await page.locator('a[href*="/detail/event-me-song-shibo"]').first().waitFor();
    await page.locator('a[href*="/detail/event-audit-song-south-economy"]').first().waitFor();
    await page.waitForTimeout(350);assert.equal(await resultCount(3).count(),1);
    assert.equal(await page.locator('a[href*="/detail/person-guanyu"]').count(),0);
    await noWarning();
    await input.fill('zzq_recovery_nonexistent');await resultCount(0).waitFor();
    await page.getByText('\u6682\u65f6\u6ca1\u6709\u5339\u914d\u5185\u5bb9',{exact:true}).waitFor();await noWarning();
    await input.fill('\u5173\u7fbd');await resultCount(23).waitFor();
    await page.locator('a[href*="/detail/person-guanyu"]').first().waitFor();await noWarning();
    assert.deepEqual(remote,[]);assert.deepEqual(errors,[]);
    await context.close();console.log('Search recovery Web passed: intentional complete JS search without native warning; rapid query switching, exact year target, no-result and subsequent accurate search, no external requests/errors.');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
