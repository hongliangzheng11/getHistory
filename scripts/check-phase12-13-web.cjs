const assert = require('node:assert/strict');
const { chromium } = require(process.env.GUANSHI_PLAYWRIGHT_MODULE || 'playwright-core');
const base = process.env.GUANSHI_WEB_URL || 'http://localhost:8081';
const key = 'visual-shiji.learning-state.v2';
const choicesByTopic=[
  ['jin-v1','前403年','晋阳之围，三家灭智氏 → 周王命韩赵魏为诸侯 → 晋君失位，晋国最终退出','智氏'],
  ['tang-v1','755年','安禄山兼领三镇 → 李亨在灵武即位 → 唐军收复长安、洛阳','可调动多个边镇的兵力'],
  ['three-v1','东汉末年','官渡之战 → 赤壁之战 → 夷陵之战','刘表去世，刘琮降曹'],
];
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});
  try {
    for (const [index,width] of [320,390,480].entries()) {
      const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true});
      const page=await context.newPage(), errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.setDefaultTimeout(15000);
      const go=route=>page.goto(base+route,{timeout:90000});
      const text=value=>page.getByText(value,{exact:typeof value==='string'}).filter({visible:true}).first();
      const see=value=>text(value).waitFor(), click=value=>text(value).click();
      const layout=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      const input=page.getByLabel('历史问题');
      const search=async q=>{await input.fill(q);await click('查找依据');};
      try{
        await go('/history?year=1868');
        await click(/中外同期对照/);
        await see(/20 条海外精选资料/);
        await see(/同期不等于相互影响/);
        await see('德川幕府时期');await see('明治维新');
        assert.equal(await text('出处网址').count(),0);
        await layout();
        await go('/ask');
        await see(/不是生成式 AI/);
        await search('三家分晋');
        await see(/赵韩魏三家共同杀知伯/);
        await see(/周威烈王册命/);
        await see(/魏韩赵瓜分晋剩余土地/);
        await layout();
        await search('秦始皇是明朝皇帝吗');
        await see(/不表示该史实不存在/);
        await search('唐玄宗何时即位');await see(/没有找到足够匹配/);
        await search('三家列侯是谁册命的');await click('查阅原文　›');
        await page.waitForURL(/detail\/.*block=/);await layout();
        await go('/detail/event-red-cliffs');
        await click(/事件推演 ·/);await see(/不表示相邻节点必然存在因果关系/);
        await click('夏口至柴桑');await click('查看史料记载');await see(/孙权遣周瑜、程普/);
        await click('下一步');assert.equal(await text('收起依据').count(),0);
        await layout();
        await go('/detail/shiji-048');await click('原典辅助解读');await see(/不是全文逐句解读/);
        await click('选段原文与白话对照');await see('原文选段');await see('白话选译');await layout();
        const [topic,first,orderPrefix,third]=choicesByTopic[index];
        await go('/pilot?topic='+topic);
        await see(/不等于教学效果研究/);await click('开始前测');
        await page.getByRole('radio').filter({hasText:first}).click();await click('确认并继续');
        await page.getByRole('radio').filter({hasText:orderPrefix}).click();await click('确认并继续');
        await page.getByRole('radio').filter({hasText:third}).click();await click('提交本轮');
        await see('3/3');await see(/建议先按路线完成阅读/);
        await click('学习前 · 查看答案');await see(/正确答案 ·/);
        await see(/相关依据 ·/);await layout();
        await page.waitForFunction(({key,topic})=>JSON.parse(localStorage.getItem(key)).pilot?.[topic]?.[0]?.answers.length===3,{key,topic});
        const state=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
        assert.deepEqual(state.pilot[topic][0].answers,[0,0,0]);
        await page.reload();await see('3/3');await layout();
        assert.deepEqual(errors,[]);
        console.log('Phase 12–13 mobile:',width,topic,'world scope, question boundaries, original/sequence guide and evidence-based pilot persistence passed.');
      }catch(e){console.log(page.url(),await page.evaluate(()=>document.body.innerText.slice(0,700)));throw e;}
      finally{await context.close();}
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
