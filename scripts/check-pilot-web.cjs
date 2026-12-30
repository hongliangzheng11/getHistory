const assert = require('node:assert/strict');
const { chromium } = require(process.env.GUANSHI_PLAYWRIGHT_MODULE || 'playwright-core');
const base = process.env.GUANSHI_WEB_URL || 'http://localhost:8081';
const key = 'visual-shiji.learning-state.v2';
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.GUANSHI_CHROME_PATH, headless: true });
  try {
    for (const width of [320,390]) {
      const ctx = await browser.newContext({ viewport: { width, height: 844 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      page.setDefaultTimeout(12000);
      const initial = {favorites:['event-guandu'],readItems:[],recentItems:[],positions:{},positionHeadings:{},
        darkMode:width === 320,fontScale:width === 320 ? 1.24 : 1,quiz:{},lastRound:null};
      await ctx.addInitScript(({key,initial}) => { if (!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify(initial)); },{key,initial});
      const clock = Date.parse('2026-01-01T12:00:00+08:00');
      await page.clock.setFixedTime(new Date(clock));
      const text = name => page.getByText(name,{exact:typeof name === 'string'}).filter({visible:true}).first();
      const click = name => text(name).click();
      const see = name => text(name).waitFor();
      const layout = async () => assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      const answer = async (choice, last = false) => {
        await page.getByRole('radio').filter({hasText:choice}).click();
        await click(last ? '提交本轮' : '确认并继续');
      };
      const saved = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)),key);
      const shift = async days => {
        await page.clock.setFixedTime(new Date(clock + days * 86400000));
        await page.reload();
        await see('学习前后对照');
      };
      try {
        await page.goto(base+'/practice');
        await click('学习测评　›');
        await click('东汉末与三国　›');
        await page.getByRole('button',{ name: '开始前测', exact: true }).click();
        await answer('西汉末年');
        await see(/先后顺序 · 2\/3/);
        await page.waitForFunction(key => JSON.parse(localStorage.getItem(key)).pilot?.['three-v1']?.[0]?.answers.length === 1,key);
        await page.reload();
        await click('继续前测');
        await answer('官渡之战 → 赤壁之战 → 夷陵之战');
        await answer('刘表去世，刘琮降曹',true);
        await see('建议先回看');
        await click('学习前 · 查看答案');
        await see('你的选择 · 西汉末年');
        await click('回看史事　›');
        await see(/事件推演 ·/);
        await page.goBack();
        await click('开始后测');
        await answer('200年');
        await answer('赤壁之战 → 魏蜀吴相继建立 → 孙吴称帝与迁都建业');
        await answer('周瑜、程普',true);
        await see(/后测比前测多答对 1 题/);
        await layout();
        await shift(6);
        assert.equal(await text('开始七天回测').count(),0);
        await shift(7);
        await click('开始七天回测');
        await answer('229年');
        await answer('官渡之战 → 魏蜀吴相继建立 → 夷陵之战');
        await answer('汉献帝',true);
        await see(/时间定位 · 答错 → 答对 → 答对/);
        await shift(29);
        assert.equal(await text('开始三十天回测').count(),0);
        await shift(30);
        await click('开始三十天回测');
        await answer('尚未代汉');
        await answer('官渡之战 → 夷陵之战 → 孙吴称帝与迁都建业');
        await answer('任陆逊督军迎战',true);
        await see('本专题四轮测评已完成。');
        await layout();
        await page.waitForFunction(key => JSON.parse(localStorage.getItem(key)).pilot['three-v1'][3]?.answers.length===3,key);
        const state = await saved();
        assert.deepEqual(state.pilot['three-v1'].map(r=>r.answers),[[1,0,0],[0,0,0],[0,0,0],[0,0,0]]);
        assert.deepEqual(state.quiz,{});
        assert.deepEqual(state.favorites,initial.favorites);
        assert.deepEqual(errors,[]);
        console.log('Pilot mobile: four rounds, resume, source return, delayed gates and progress passed',width);
      } catch (error) {
        console.log(page.url(),await page.evaluate(()=>document.body.innerText.slice(0,500)));
        throw error;
      } finally { await ctx.close(); }
    }
  } finally { await browser.close(); }
})().catch(e=>{ console.error(e); process.exitCode=1; });
