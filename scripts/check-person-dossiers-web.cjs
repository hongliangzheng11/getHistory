const assert=require('node:assert/strict');const {chromium}=require(process.env.GUANSHI_PLAYWRIGHT_MODULE||'playwright-core');const base=process.env.GUANSHI_WEB_URL||'http://localhost:8081';
(async()=>{const browser=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});try{
for(const [width,dark,fontScale] of [[390,false,1],[320,true,1.24],[480,false,1.24]]){
 const ctx=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true});
 const remote=[],errors=[];await ctx.route('**/*',r=>{const u=new URL(r.request().url());if(/^https?:$/.test(u.protocol)&&u.origin!==new URL(base).origin){remote.push(u.href);return r.abort();}return r.continue();});
 await ctx.addInitScript(({dark,fontScale})=>{localStorage.setItem('visual-shiji.learning-state.v2',JSON.stringify({favorites:[],readItems:[],recentItems:[],positions:{},positionHeadings:{},darkMode:dark,fontScale,quiz:{},lastRound:null}));},{dark,fontScale});
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(String(e)));
 const go=async id=>{await page.goto(base+'/detail/'+id,{timeout:90000});await page.getByTestId('person-life-timeline').waitFor({timeout:90000});};
 await go('person-huangdi');await page.getByTestId('person-dossier-overview').getByText(/\u6587\u5316\u7956\u5148/).waitFor();await page.getByTestId('person-reading-sources').getByRole('button').first().click();
 const source=page.getByTestId('person-dossier-source').first();await source.getByRole('link').click();await page.waitForURL(u=>u.pathname==='/detail/shiji-001'&&u.searchParams.get('block')==='1');
 await go('person-ae-li-shizhen');await page.getByTestId('person-dossier-overview').getByText(/\u672c\u8349\u7eb2\u76ee/).waitFor();await page.getByTestId('person-reading-sources').getByRole('button').first().click();assert.equal(await page.getByTestId('person-dossier-source').getByRole('link').count(),0);
 await go('person-linzexu');await page.getByTestId('person-dossier-overview').getByText(/\u864e\u95e8/).waitFor();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 if(process.env.GUANSHI_DOSSIER_SCREENSHOT_DIR&&width===390) await page.screenshot({path:process.env.GUANSHI_DOSSIER_SCREENSHOT_DIR+'/guanshi-dossier-linzexu.png'});
 assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);await ctx.close();console.log('Dossier',width,dark,fontScale,'offline and source anchor passed');}
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
