// Run against an already-started local Web preview, using a fresh browser context.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
require.extensions['.ts'] = (m,f) => m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,esModuleInterop:true}}).outputText,f);
const { PEOPLE } = require('../src/data/shiji.ts');
const { republicEntries } = require('../src/data/republicEntries.ts');
const { lateQingEntries } = require('../src/data/lateQingEntries.ts');
const { republicPeople } = require('../src/data/republicPeople.ts');
const { republicFrames } = require('../src/data/republicAtlas.ts');
const { chromium } = require(process.env.GUANSHI_PLAYWRIGHT_MODULE || 'playwright-core');
const base = process.env.GUANSHI_WEB_URL || 'http://localhost:8081';
const key = 'visual-shiji.learning-state.v2';
const blank = { favorites: [], readItems: [], recentItems: [], positions: {}, darkMode: false, fontScale: 1, quiz: {}, lastRound: null };

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.GUANSHI_CHROME_PATH, headless: true });
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const go = async route => {
      await page.goto(base + '/' + route, { timeout: 90000 });
      await page.waitForSelector('[dir=auto]', { timeout: 90000 });
    };
    const see = async text => page.getByText(text, { exact: typeof text === 'string' }).first().waitFor({ state: 'visible' });
    const tap = async text => page.getByText(text, { exact: typeof text === 'string' }).first().click();
    const fill = async query => page.locator('input:visible').first().fill(query);
    const button = name => page.getByRole('button', { name, exact: true }).first();

    // Exact-year searches and visible text.
    await go('search');
    await fill('1912年');
    await see('南京临时政府、清帝退位与共和制度建立');
    await fill('1567年');
    await see(/嘉靖抗倭|隆庆开海/);
    await fill('现代编年史');
    await see('暂时没有匹配内容');
    await fill('乌巢');
    await tap('官渡之战');
    await see('乌巢告急，救粮队还是攻曹营');
    assert.match(page.url(), /section=4/);
    // All search results stay accessible in batches.
    await go('search');
    await fill('王');
    await see(/找到 \d+ 条相关内容/);
    assert.equal(await page.locator('a[href*="/detail/"]').count(), 40);
    await tap(/加载更多 · 已显示 40/);
    assert.equal(await page.locator('a[href*="/detail/"]').count(), 80);
    await fill('王侯将相宁有种乎');
    await see(/找到 \d+ 条相关内容/);
    assert.ok(await page.locator('a[href*="/detail/"]').count() < 40);

    // The timeline uses start years; the topic has its own editorial sequence.
    await go('');
    await button('元明清 展开').click();
    const timeline = await page.locator('body').innerText();
    assert.ok(timeline.includes('1403—1421年') && timeline.includes('1405—1433年'));
    assert.ok(timeline.indexOf('1403—1421年') < timeline.indexOf('1405—1433年'));
    await go('people');
    await see(PEOPLE.length + ' 位');
    assert.equal(await page.getByText('读生平　→', { exact: true }).count(), 40);
    await tap(/加载更多 · 已显示 40/);
    assert.equal(await page.getByText('读生平　→', { exact: true }).count(), 80);
    await fill('孙武');
    await see('2 位');
    assert.equal(await page.getByText('读生平　→', { exact: true }).count(), 2);

    // Search to a row, clear the filter, continue, collapse and restore.
    await go('search');
    await fill('前632年');
    await tap('十二诸侯年表');
    await see(/原表第 210 行/);
    await tap('清除');
    await tap('下一行');
    await see(/原表第 211 行/);
    await tap(/收起古文/);
    await see(/上次读至原表第 211 行/);
    await tap(/接着读原表/);
    await see(/原表第 211 行/);
    assert.equal(await page.getByLabel('检索本表').inputValue(), '');
    assert.equal(await button('下一行').isDisabled(), false);
    await tap('上一行');
    await see(/原表第 210 行/);
    await page.getByLabel('检索本表').fill('前631年');
    await see(/原表第 211 行/);
    await tap(/收起古文/);
    await tap(/接着读原表/);
    assert.equal(await page.getByLabel('检索本表').inputValue(), '前631年');

    // Old Chu-Han quiz ownership and guide deep link.
    await go('unit?topic=chu');
    await see(/复习 · 15题/);
    await tap(/复习 · 15题/);
    await see('1 / 3');
    await go('unit?topic=chu');
    await tap(/巨鹿战场上的王离/);
    await see('战场胜负与秦军分裂');
    await see(/王离的围城部队在巨鹿败北/);
    // Cross-topic related reviews.
    await go('detail/person-sun-yat-sen');
    await tap(/复习相关内容/);
    await see('武昌起义直接引发了什么局面？');
    await tap('多省响应并宣布独立');
    await tap(/下一题/);
    await see('1912年初哪件事最早发生？');

    // Invalid existing section position must be explained; all other records survive.
    await page.evaluate(({ key, blank }) => localStorage.setItem(key, JSON.stringify({
      ...blank, favorites: ['person-linzexu'], recentItems: ['event-guandu'],
      positions: { 'event-guandu': 999 }, positionHeadings: { 'event-guandu': '已删除的小节' },
      readItems: ['shiji-001'],
    })), { key, blank });
    await go('');
    await see('内容已调整');
    await go('detail/event-guandu');
    await see(/内容已调整，请重新选择小节/);
    await go('me');
    await tap('清除最近浏览');
    await tap('取消');
    await see('清除最近浏览');
    await tap('清除最近浏览');
    await tap('确认清除');
    await page.waitForFunction(key => JSON.parse(localStorage.getItem(key)).recentItems.length === 0, key);
    await page.reload();
    const stored = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
    assert.deepEqual(stored.favorites, ['person-linzexu']);
    assert.deepEqual(stored.readItems, ['shiji-001']);
    assert.equal(stored.positions['event-guandu'], 999);
    assert.deepEqual(stored.recentItems, []);
    // Modern-history reading, atlas and people. Verify every new guide and map.
    const capture = async name => {
      if (process.env.GUANSHI_CAPTURE_DIR) await page.screenshot({
        path: path.join(process.env.GUANSHI_CAPTURE_DIR, name + '.jpg'), type: 'jpeg', quality: 85,
      });
    };
    const back = async () => page.getByRole('button', { name: '返回', exact: true }).last().click();
    await go('unit?topic=modern');
    await see(/5个阶段 · 16个事件 · 46位关联人物/);
    await capture('modern-home');
    await tap(/同年时局对照/);
    await button('时局年份 1937年').click();
    await see(/高校南迁/);
    await capture('modern-parallel-1937');
    await tap(/重点事件精读 16/);
    const entries = [lateQingEntries.find(e => e.id === 'republic-start'), ...republicEntries];
    for (const entry of entries) {
      await page.getByText(entry.study.question, { exact: false }).first().click();
      await see(entry.study.focus);
      assert.ok(page.url().includes('event-' + entry.id), entry.id);
      if (entry.id === 'southwest-university') await capture('modern-university-reading');
      await back();
      await see(/重点事件精读 16/);
    }
    await go('unit?topic=modern&view=map');
    for (const frame of republicFrames) {
      const year = Number.parseInt(frame.date,10);
      await button('地图分期 ' + (year < 1931 ? '民初与北伐' : year < 1945 ? '抗战时期' : '战后政局')).click();
      await button(frame.date + ' ' + frame.title).click();
      await see(frame.note);
      for (const [name,,note] of frame.spots) {
        await button('地图地点 ' + name).click();
        await see(note);
      }
      if (frame.title === '西安事变与交涉') await capture('modern-xian-map');
    }

    const seen = new Set();
    for (const entry of republicEntries) {
      const profiles = Object.values(entry.article.milestones).map(id =>
        republicPeople.find(p => 'person-' + p.id === id)).filter(p => p && !seen.has(p.id));
      if (!profiles.length) continue;
      await go('detail/event-' + entry.id);
      await tap(/查看事件顺序/);
      for (const profile of profiles) {
        await tap('读传记 · ' + profile.name + '　›');
        await page.waitForURL('**/detail/person-' + profile.id + '**');
        assert.ok(page.url().includes('person-' + profile.id), profile.id);
        await see(profile.name);
        if (profile.id === 'mei-yiqi') await capture('modern-mei-profile');
        await back();
        await page.waitForURL('**/detail/event-' + entry.id + '**');
        await see(/查看事件顺序/);
        seen.add(profile.id);
      }
    }
    assert.equal(seen.size, republicPeople.length);
    assert.deepEqual(errors, []);
    console.log('Web regression passed: core repairs, modern 16 guide entries, 17 maps, and 36 biographies.');
    await context.close();
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
