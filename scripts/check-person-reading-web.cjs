const assert=require('node:assert/strict');const {chromium}=require(process.env.GUANSHI_PLAYWRIGHT_MODULE||'playwright-core');const base=process.env.GUANSHI_WEB_URL||'http://localhost:8081';
(async()=>{const browser=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});try{
 for(const [width,dark,fontScale] of [[390,false,1],[320,true,1.24]]){
 const ctx=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true});
 const errors=[],external=[];await ctx.route('**/*',r=>{const u=new URL(r.request().url());if(/^https?:$/.test(u.protocol)&&u.origin!==new URL(base).origin){external.push(u.href);return r.abort();}return r.continue();});
 await ctx.addInitScript(({dark,fontScale})=>{localStorage.setItem('visual-shiji.learning-state.v2',JSON.stringify({favorites:[],readItems:[],recentItems:[],positions:{},positionHeadings:{},darkMode:dark,fontScale,quiz:{},lastRound:null}));},{dark,fontScale});
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(String(e)));const go=async id=>{await page.goto(base+'/detail/'+id,{timeout:90000});await page.getByTestId('person-life-timeline').waitFor({timeout:90000});};
 await go('person-yao');await page.getByTestId('person-life-timeline').getByText(/传说史事/).first().waitFor();
 await page.getByTestId('person-reading-sources').getByRole('button').first().click();await page.getByTestId('person-reading-sources').getByText(/离线查看原典/).first().waitFor();
 await page.getByTestId('person-reading-sources').getByText(/离线查看原典/).first().click();await page.waitForURL(url=>url.pathname.startsWith("/detail/shiji-"));
 await go('person-sp-664b-6587-4faf');
 await page.getByTestId('person-reading-sources').getByRole('button').first().click();const exact=page.getByTestId('person-biography-evidence');assert.equal(await page.getByTestId('person-dossier-source').count(),0,'duplicate embedded card');await exact.getByText(/穆侯太子仇/).waitFor();await exact.getByRole('link').click();
 await page.waitForURL(url=>url.pathname==='/detail/shiji-039'&&url.searchParams.get('block')==='10');await page.getByText(/穆侯太子仇/).filter({visible:true}).first().waitFor();
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('visual-shiji.learning-state.v2')).positions['shiji-039']===10);
 await go('person-sp-5171-53d4-6bb5');await page.getByTestId('person-reading-sources').getByRole('button').first().click();const externalClassic=page.getByTestId('person-biography-evidence');await externalClassic.getByText(/左氏传/).waitFor();assert.equal(await externalClassic.getByRole('link').count(),0);assert.equal(await page.getByTestId('person-dossier-source').count(),0,'duplicate external card');
 await go('person-bi-sheng');await page.getByTestId('person-life-event-event-song-movable-type').waitFor();
 await page.getByTestId('person-reading-sources').getByRole('button').first().click();
 await page.getByTestId('person-reading-sources').getByText(/梦溪笔谈/).first().waitFor();assert.equal(await page.getByTestId('person-reading-sources').locator('a[href]').count(),0);
 await go('person-meng-chang');assert.equal(await page.getByTestId('person-life-timeline').locator('[data-testid^="person-life-event-"]').count(),2);
 await page.getByTestId('person-life-event-event-me-latershu').click();await page.waitForURL(/event-me-latershu/);
 await go('person-jinwen');await page.getByTestId('person-life-timeline').locator('a[href*="node="],a[href*="section="]').first().waitFor();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);await ctx.close();}
 console.log('Person reading: 390 light and 320 dark/large, real event/source links, ancient uncertainty, non-bundled text-only source, Spring anchors and offline navigation passed.');
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
