const assert = require('node:assert/strict');
const { chromium } = require(process.env.GUANSHI_PLAYWRIGHT_MODULE || 'playwright-core');
const base = process.env.GUANSHI_WEB_URL || 'http://localhost:8081';
const key = 'visual-shiji.learning-state.v2';
(async () => {
  const browser = await chromium.launch({ executablePath:process.env.GUANSHI_CHROME_PATH,headless:true });
  try {
    for(const width of [320,360,390,768]){
      const ctx=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true});
      const page=await ctx.newPage(); page.setDefaultTimeout(15000);
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      const go=path=>page.goto(base+path,{timeout:90000});
      const text=name=>page.getByText(name,{exact:typeof name==='string'}).filter({visible:true}).first();
      const click=name=>text(name).click();
      const see=name=>text(name).waitFor();
      const check=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      const state=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
      try {
        await go('/practice');
        await click(/按题型与时期查找练习/);
        await page.getByTestId('practice-library').getByText('同期判断',{exact:true}).click();
        await page.getByLabel('查找练习文章').fill('赤壁');
        await page.getByTestId('practice-library').getByText(/赤壁之战\s*›/).click();
        await see(/赤壁之战发生时/);
        await see('汉献帝仍在位，孙权与刘备联合抗曹');
        await click('汉献帝仍在位，孙权与刘备联合抗曹');
        await see('答对了');
        await check();
        // Cover the newly added evidence-linked tasks as actual routes,
        // not merely metadata counted by the static coverage tests.
        await go('/review?relatedId=event-red-cliffs&practice=date');
        await see(/赤壁之战.*从哪一年开始/);
        await click('208年');await see('答对了');
        await go('/review?relatedId=event-sp-fengqin&practice=concurrent');
        await see(/发生于同一年/);await click('平王东迁，列国护送');await see('答对了');
        await go('/review?relatedId=event-sp-fengqin&practice=cause');
        await see(/秦襄公.*直接有关/);
        await click('出兵护送平王东迁');await see('答对了');
        await click(/查看题目依据/);await see(/秦本纪/);
        await check();
        const seqId='connections-red-cliffs-时间排序';
        await go('/review?relatedId=event-red-cliffs&practice=sequence');
        await see('按起始年份排列史事');
        await click('赤壁之战');await click('官渡之战');await click('夷陵之战');
        await click('提交顺序');
        await see('再看看各篇纪年');
        await see(/你的顺序.*赤壁之战/);
        await see(/正确顺序.*官渡之战/);
        await page.waitForFunction(({k,id})=>JSON.parse(localStorage.getItem(k)).quiz[id]?.lastCorrect===false,{k:key,id:seqId});
        const before=(await state()).quiz[seqId].attempts;
        // Global mistake/due routes must preserve the same active-action task,
        // not fall back to recognizing a fixed option.
        await go('/review?mode=mistakes');
        await see('按起始年份排列史事');
        await click('官渡之战');await click('赤壁之战');await click('夷陵之战');
        await click('提交顺序');await see('答对了');
        await page.waitForFunction(({k,id,b})=>JSON.parse(localStorage.getItem(k)).quiz[id]?.attempts===b+1,{k:key,id:seqId,b:before});
        await check();
        await go('/review?relatedId=event-red-cliffs&practice=map');
        await see(/赤壁之战的传统地望/);
        await page.getByRole('button',{name:/地图地点/}).first().click();
        await see(/答对了|正确答案/);
        await check();
        await go('/review?relatedId=event-gaoyang&practice=map');
        await see('暂无相关练习');assert.equal(await page.getByRole('radio').count(),0);
        await go('/practice');
        // The existing examples remain keyboard/touch accessible.
        await click('主动回忆');
        await page.getByLabel('回忆内容').first().fill('我记得东汉末年孙刘联合抗曹。');
        await click('对照已核证结论');
        await see(/已对照.*不计入掌握度/);
        await page.getByRole('checkbox').first().click();
        await see(/已对照 1\//);
        await check();assert.deepEqual(errors,[]);
        console.log('Phase7 practice mobile route and preserved wrong-answer flow:',width);
      } catch(e){console.log(page.url(), await page.evaluate(()=>document.body.innerText.slice(0,1600)));throw e}
      finally{await ctx.close()}
    }
  } finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
