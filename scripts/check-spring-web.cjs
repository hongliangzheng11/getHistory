const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (m, f) => {
  m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  }).outputText, f);
};
const { springDetailEntries } = require('../src/data/spring/detailArticles.ts');
const { springPerson } = require('../src/data/spring/index.ts');
const { chromium } = require(process.env.GUANSHI_PLAYWRIGHT_MODULE || 'playwright-core');
const base = process.env.GUANSHI_WEB_URL || 'http://localhost:8081';
const key = 'visual-shiji.learning-state.v2';

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.GUANSHI_CHROME_PATH, headless: true });
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const errors = [];
    const pages = await Promise.all(Array.from({ length: 4 }, async () => {
      const page = await context.newPage();
      page.setDefaultTimeout(22000);
      page.on('pageerror', error => errors.push(error.message));
      return page;
    }));
    const see = (page, text) => page.getByText(text, { exact: typeof text === 'string' }).first().waitFor({ state: 'visible' });
    const goto = (page, route) => page.goto(base + '/' + route, { timeout: 90000 });
    // Each edition enters a real mobile-width reader; compare article headings and the dated-node affordance.
    await Promise.all(pages.map(async (page, i) => {
      for (let j = i; j < springDetailEntries.length; j += pages.length) {
        const { id, article } = springDetailEntries[j];
        await goto(page, 'detail/event-' + id);
        await see(page, article.sections[0].title);
        await see(page, article.sections[5].title);
        await see(page, new RegExp('查看事件顺序.*' + article.chronology.length));
        assert.ok(await page.locator('body').evaluate(el => el.scrollWidth <= innerWidth + 1), 'Overflow: ' + id);
      }
    }));
    const page = pages[0];
    // Existing reading state is imported from the same storage key; a changed old heading is not applied to a new section.
    await goto(page, 'detail/event-sp-wujin');
    await page.evaluate(({ key }) => localStorage.setItem(key, JSON.stringify({
      favorites: ['event-sp-wujin'], readItems: [], recentItems: ['event-sp-wujin'],
      positions: { 'event-sp-wujin': 2 }, darkMode: false, fontScale: 1, quiz: {}, lastRound: null,
    })), { key });
    await page.reload();
    await see(page, /内容已调整，请重新选择小节/);
    const originalState = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
    assert.ok(originalState.favorites.includes('event-sp-wujin'));
    await page.getByRole('button', { name: /内容已调整，请重新选择小节/ }).first().click();
    const nextState = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
    assert.ok(nextState.favorites.includes('event-sp-wujin'));
    await see(page, '前584年');
    const person = page.locator('a[href*="/detail/person-'+springPerson('申公巫臣')+'"]').first();
    await person.click();
    await page.waitForURL(/\/detail\/person-/);
    await page.locator('a[href*="/detail/event-sp-wujin"]').first().click();
    await page.waitForURL(/\/detail\/event-sp-wujin/);
    await goto(page, 'unit?topic=spring&view=map&anchor=sp-wujin');
    await see(page, '晋楚争衡与郑宋交涉');
    const eventLink = page.locator('a[href*="event-sp-wujin"]').first();
    await eventLink.click();
    await page.waitForURL(/\/detail\/event-sp-wujin/);
    await goto(page, 'unit?topic=spring');
    await page.getByRole('button', { name: /同年时局对读/ }).first().click();
    await page.getByRole('button', { name: /同年对读 前632年/ }).click();
    await see(page, '周与诸侯');
    await goto(page, 'search');
    await page.locator('input:visible').first().fill('申公巫臣');
    await page.locator('a[href*="event-sp-wujin"]').first().waitFor();
    assert.deepEqual(errors, [], 'Browser console/JS exceptions');
    console.log('Verified Spring readers:', springDetailEntries.length, 'at 390×844; resume migration, retained favorite, source date, person round trip, map and search.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });