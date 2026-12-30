const assert=require('node:assert/strict');
const {chromium}=require(process.env.GUANSHI_PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.GUANSHI_WEB_URL||'http://127.0.0.1:8216';
const key='visual-shiji.learning-state.v2';
const tracks=['选官制度','中央官制','土地制度','财政制度','货币发展','经济重心','科技发展','思想发展','贸易发展','都城变迁'];
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});
  try {
    for (const width of [320,390,430,768]) {
      const context=await browser.newContext({viewport:{width,height:844},isMobile:width<768,hasTouch:width<768});
      const page=await context.newPage();
      const errors=[]; const network=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('request',req=>{if(!req.url().startsWith(base)&& /^https?:/.test(req.url()))network.push(req.url());});
      page.setDefaultTimeout(15000);
      await context.addInitScript(({key})=>{
        if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
          favorites:[],readItems:['event-me-nine-ranks'],recentItems:[],positions:{},
          positionHeadings:{},darkMode:innerWidth===320,fontScale:innerWidth===320?1.24:1,quiz:{},lastRound:null
        }));
      },{key});
      const see=async name=>page.getByText(name,{exact:typeof name==='string'}).filter({visible:true}).first().waitFor();
      const click=async name=>page.getByText(name,{exact:typeof name==='string'}).filter({visible:true}).first().click();
      const layout=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),width+' horizontal overflow');
      await page.goto(base+'/chapters');
      await click(/文明演进/);
      await see('跨朝代阅读');
      await see('已读 1/5 篇');
      await layout();
      await click(/选官制度.*›/);
      await see('谁能成为国家官员，怎样取得资格？');
      await see('科举考试的制度发展');
      await see('对照要点');
      await layout();
      // Existing progress and exact article subsection link remain intact.
      await click(/读原文解读：陈群与曹丕/);
      await page.waitForURL(/event-me-nine-ranks.*section=1/);
      await see('陈群与曹丕');
      await page.goBack();
      await see('演进脉络');
      await layout();
      // Fold source material; source references must remain plain text.
      const sourceButton=page.getByRole('button',{name:/史料依据/}).filter({visible:true}).first();
      await sourceButton.click();
      await see(/《汉书·武帝纪》/);
      await sourceButton.click();
      assert.equal(await page.getByText(/《汉书·武帝纪》/).filter({visible:true}).count(),0);
      await layout();
      assert.equal(await page.locator('a[href^="http"]').count(),0);
      // Verify all ten routes actually render, even if article or supplemental data is absent.
      for(const topic of tracks) {
        await page.goto(base+'/evolution?topic='+encodeURIComponent(topic));
        await see('演进脉络');
        await see('对照要点');
        assert(await page.getByText('理解边界',{exact:true}).filter({visible:true}).count()>=5,topic);
        await layout();
      }
      await page.goto(base+'/evolution?topic='+encodeURIComponent('货币发展'));
      await see('货贝'); await see('秦半两'); await see('汉五铢');
      await see('已读 0/5 篇 · 8 个代表节点');
      await page.getByRole('button',{name:/史料依据/}).filter({visible:true}).first().click();
      await see(/中国国家博物馆《货贝》/);
      assert.equal(await page.locator('a[href^="http"]').count(),0);
      await layout();
      // A refresh preserves the topic and the full set of nodes.
      await page.reload();
      await see('汉五铢');
      await see('已读 0/5 篇 · 8 个代表节点');
      await layout();
      assert.deepEqual(errors,[]);
      assert.deepEqual(network,[]);
      await context.close();
      console.log('Evolution mobile routes, evidence folds, article subsection, browser back/reload, progress and offline links passed:',width);
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});

