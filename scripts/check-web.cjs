// Run against an already-started local Web preview, using a fresh browser context.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
require.extensions['.ts'] = (m,f) => m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,esModuleInterop:true}}).outputText,f);
const { sections: tangSections } = require('../src/data/suitang/stages.ts');
const { topicStudies } = require('../src/data/topics/studies.ts');
const { lateTangFrames } = require('../src/data/suitang/lateAtlas.ts');
const { lateTangSnapshots } = require('../src/data/suitang/lateSnapshots.ts');
const { warTangFrames } = require('../src/data/suitang/warAtlas.ts');
const { warTangSnapshots } = require('../src/data/suitang/warSnapshots.ts');
const { midTangFrames } = require('../src/data/suitang/midAtlas.ts');
const { midTangSnapshots } = require('../src/data/suitang/midSnapshots.ts');
const { earlyTangFrames } = require('../src/data/suitang/earlyAtlas.ts');
const { earlyTangSnapshots } = require('../src/data/suitang/earlySnapshots.ts');
const { chuFrames } = require('../src/data/chuAtlas.ts');
const {UNITS}=require('../src/data/units.ts');
const {QUIZ_QUESTIONS,quizUnit}=require('../src/data/quiz.ts');
const unitOf=id=>UNITS.find(u=>u.id===id);
const summaryFor=id=>unitOf(id).stages.length+'个阶段 · '+unitOf(id).eventIds.length+'个事件';
const { statesEntries, hanEntries, chuEntries } = require('../src/data/ancientEntries.ts');
const { statesFrames, hanFrames } = require('../src/data/ancientAtlas.ts');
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
    const counts = { guides: 0, maps: 0, snapshots: 0 };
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

    // New articles are discoverable in the expandable timeline.
    await go('');
    await button('战国 展开').click();
    await see('魏文侯改革、用人与魏国崛起　›');
    await tap(/中期：强国竞争与新外交秩序/);
    await tap('齐魏交锋：桂陵与马陵之战　›');
    await see('按过程阅读');
    await go('');
    await button('西汉 · 高祖至武帝 展开').click();
    await see('推恩令与西汉王国分割　›');
    await go('');
    await button('西汉后期至东汉 展开').click();
    await see('党锢之祸：士人清议与东汉政治冲突　›');
    // The timeline uses start years; the topic has its own editorial sequence.
    await go('');
    await button('元明清 展开').click();
    const timeline = await page.locator('body').innerText();
    assert.ok(timeline.includes('1403—1421年') && timeline.includes('1405—1433年'));
    assert.ok(timeline.indexOf('1403—1421年') < timeline.indexOf('1405—1433年'));
    await go('people');
    await see(PEOPLE.length + ' 位');
    await page.getByTestId('people-list-summary-40-of-' + PEOPLE.length).waitFor();
    await tap(/加载更多 · 已显示 40/);
    await page.getByTestId('people-list-summary-80-of-' + PEOPLE.length).waitFor();
    await tap('人物索引');
    await page.getByPlaceholder('姓名、别称、时代').fill('孙武');
    await see('2 位');
    await page.getByTestId('people-list-summary-2-of-2').waitFor();

    // Search to a row, clear the filter, continue, collapse and restore.
    await go('search');
    await fill('前632年');
    await tap('十二诸侯年表');
    await see(/原表第 210 行/);
    await tap('清除');
    await tap('下一行');
    await see(/原表第 211 行/);
    await page.getByRole('tab',{name:'导读选译'}).click();
    await see(/上次读至原表第 211 行/);
    await page.getByRole('tab',{name:'原文与年表'}).click();
    await see(/原表第 211 行/);
    assert.equal(await page.getByLabel('检索本表').inputValue(), '');
    assert.equal(await button('下一行').isDisabled(), false);
    await tap('上一行');
    await see(/原表第 210 行/);
    await page.getByLabel('检索本表').fill('前631年');
    await see(/原表第 211 行/);
    await page.getByRole('tab',{name:'导读选译'}).click();
    await page.getByRole('tab',{name:'原文与年表'}).click();
    assert.equal(await page.getByLabel('检索本表').inputValue(), '前631年');

    // Old Chu-Han quiz ownership and guide deep link.
    await go('unit?topic=chu');
    const chuQuizLabel = new RegExp('练习 · '+QUIZ_QUESTIONS.filter(q=>quizUnit(q)==='chu').length+'题');
    await see(chuQuizLabel);
    await tap(chuQuizLabel);
    await see('1 / 3');
    await go('unit?topic=chu');
    await tap(/重点事件精读/);
    await tap(/巨鹿战场上的王离/);
    await see('战场胜负与秦军分裂');
    await see(/王离的围城部队在巨鹿败北/);
    await go('');
    await button('楚汉相争 展开').click();
    await see('项羽分封十八王与齐地反抗　›');
    await tap('韩信攻齐、潍水之战与郦食其之死　›');
    await see('按过程阅读');
    await tap(/查看事件顺序/);
    await tap('读传记 · 郦食其　›');
    await see('郦食其');
    await page.waitForURL('**/detail/person-li-yiji**');
    await go('search');
    await fill('蒯彻');
    await see('蒯通');
    await fill('韩王信');
    await see('韩王信');
    await go('unit?topic=chu');
    await tap(/同年时局对照/);
    await button('时局年份 前206年春').click();
    await see(/九江王英布、衡山王吴芮、临江王共敖/);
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
    await tap('最近浏览 / 在读 / 已读');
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
    await see(new RegExp(summaryFor('modern')));
    await capture('modern-home');
    await tap(/同年时局对照/);
    await button('时局年份 1937年').click();
    await see(/高校南迁/);
    await capture('modern-parallel-1937');
    await tap(new RegExp('重点事件精读 '+unitOf('modern').eventIds.filter(id=>topicStudies[id.slice(6)]).length));
    const entries = [lateQingEntries.find(e => e.id === 'republic-start'), ...republicEntries];
    for (const entry of entries) {
      await page.getByText(entry.study.question, { exact: false }).first().click();
      await see(entry.study.focus);
      assert.ok(page.url().includes('event-' + entry.id), entry.id);
        counts.guides++;
      if (entry.id === 'southwest-university') await capture('modern-university-reading');
      await back();
      await see(new RegExp('重点事件精读 '+unitOf('modern').eventIds.filter(id=>topicStudies[id.slice(6)]).length));
    }
    await go('unit?topic=modern&view=map');
    for (const frame of republicFrames) {
      const year = Number.parseInt(frame.date,10);
      await button('地图分期 ' + (year < 1931 ? '民初与北伐' : year < 1945 ? '抗战时期' : '战后政局')).click();
      await button(frame.date + ' ' + frame.title).click();
      await see(frame.note);
      counts.maps++;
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
    // Open the depth questions and map from each normal ancient-history topic.
    for (const [topic, entries, frames, summary, phases, boundaries] of [
      ['chu', chuEntries, chuFrames, '6个阶段 · 16个事件 · 59位关联人物', ['反秦灭秦','分封东进','相持决胜'], [5,9]],
      ['states', statesEntries, statesFrames, '3个阶段 · 45个事件 · 90位关联人物', ['早期变法','列国外交','秦统一'], [6,12]],
      ['han', hanEntries, hanFrames, '6个阶段 · 19个事件 · 56位关联人物', ['汉初','武帝与昭宣','新朝与东汉'], [4,12]],
    ]) {
      await go('unit?topic=' + topic);
      // The topic UI may include leaders whose profile links cross stages.
      await see(new RegExp(summaryFor(topic)));
      await capture(topic + '-home');
      await tap(/重点事件精读/);
      for (const entry of entries) {
        await page.getByText(entry.study.question, { exact: false }).first().click();
        await see(entry.study.focus);
        assert.ok(page.url().includes('event-' + entry.id), entry.id);
        counts.guides++;
        assert.equal(await page.locator('body').evaluate(el => el.scrollWidth > innerWidth + 2), false);
        await back();
        await see(/重点事件精读/);
      }
      await go('unit?topic=' + topic + '&view=map');
      for (const [index, frame] of frames.entries()) {
        await button('地图分期 ' + phases[index < boundaries[0] ? 0 : index < boundaries[1] ? 1 : 2]).click();
        await button(frame.date + ' ' + frame.title).click();
        await see(frame.note);
      counts.maps++;
        for (const [name,,note] of frame.spots) {
          await button('地图地点 ' + name).click();
          await see(note);
        }
        if (index === frames.length - 1) await capture(topic + '-map-last');
      }
    }
    await go('detail/event-partisan-ban');
    await tap(/查看事件顺序/);
    await tap('读传记 · 张俭　›');
    await page.waitForURL('**/detail/person-han-zhang-jian**');
    await see('张俭');
    await back();
    await page.waitForURL('**/detail/event-partisan-ban**');
    await go('search');
    await fill('张俭');
    await see('张俭');
    await fill('张謇');
    await see('张謇');
    await go('detail/event-shang-yang');
    await tap(/查看事件顺序/);
    await tap('读传记 · 秦孝公　›');
    await see('秦孝公');
    await back();
    await page.waitForURL('**/detail/event-shang-yang**');
    await capture('states-shangyang-reading');
    for (const stage of tangSections) {
      await go('unit?topic=tang&chapter=' + stage.keys[0]);
      for (const slug of stage.keys) {
        const study = topicStudies[slug];
        await page.getByText(study.question, { exact: false }).first().click();
        await see(study.focus);
        assert.ok(page.url().includes('event-' + slug), slug);
        counts.guides++;
        assert.equal(await page.locator('body').evaluate(el => el.scrollWidth > innerWidth + 2), false);
        await back();
        await see(/查看全部阶段/);
      }
    }
    await go('unit?topic=tang');
    await button('隋唐早期同年时局').click();
    for (const snapshot of earlyTangSnapshots) {
      await button('时局年份 ' + snapshot.year).click();
      await see(snapshot.note);
      counts.snapshots++;
    }
    await button('高宗至天宝同年时局').click();
    for (const snapshot of midTangSnapshots) {
      await button('时局年份 ' + snapshot.year).click();
      await see(snapshot.note);
      counts.snapshots++;
    }
    await button('安史至中唐同年时局').click();
    for (const snapshot of warTangSnapshots) {
      await button('时局年份 ' + snapshot.year).click();
      await see(snapshot.note);
      counts.snapshots++;
    }
    await button('元和至唐末同年时局').click();
    for (const snapshot of lateTangSnapshots) {
      await button('时局年份 ' + snapshot.year).click();
      await see(snapshot.note);
      counts.snapshots++;
    }
    await go('unit?topic=tang&view=early-map');
    for (const frame of [...earlyTangFrames, ...midTangFrames, ...warTangFrames, ...lateTangFrames]) {
      const year = Number.parseInt(frame.date, 10);
      await button('地图分期 ' + (year < 604 ? '开皇' : year < 618 ? '大业' : year < 627 ? '武德' : year < 649 ? '贞观' : year < 705 ? '高宗武周' : year < 742 ? '复唐开元' : year < 755 ? '天宝' : year < 763 ? '安史之乱' : year < 805 ? '军镇财赋' : year < 820 ? '永贞元和' : year < 859 ? '晚唐朝局' : '唐末易代')).click();
      await button(frame.date + ' ' + frame.title).click();
      await see(frame.note);
      counts.maps++;
      for (const [name,,note] of frame.spots) {
        await button('地图地点 ' + name).click();
        await see(note);
      }
    }
    await go('detail/event-goguryeo');
    await tap(/查看隋唐早期地名图/);
    await see('中文事件地名图');
    await see(/隋军自北方集结出征/);
    await back();
    await tap(/查看事件顺序/);
    await tap('读传记 · 乙支文德　›');
    await page.waitForURL('**/detail/person-eulji**');
    await see('乙支文德');
    await back();
    await page.waitForURL('**/detail/event-goguryeo**');
    await go('detail/event-goguryeo-end');
    await tap(/查看高宗至天宝地名图/);
    await see('中文事件地名图');
    await see(/唐与新罗的战争由百济方向/);
    await back();
    await tap(/查看事件顺序/);
    await tap('读传记 · 薛仁贵　›');
    await page.waitForURL('**/detail/person-xue-rengui**');
    await see('薛仁贵');
    await back();
    await page.waitForURL('**/detail/event-goguryeo-end**');
    await go('detail/event-anshi-rebellion');
    await see('两京之外的抵抗与民生');
    await page.getByRole('button', { name: /查看事件顺序/ }).click();
    await tap('唐军收复长安、洛阳　›');
    await page.waitForURL('**/detail/event-capitals**');
    await page.getByRole('link', { name: /查看安史至中唐地名图/ }).click();
    await see('中文事件地名图');
    await see(/唐军从凤翔方向向京城推进/);
    await back();
    await page.getByRole('button', { name: /查看事件顺序/ }).click();
    await page.getByRole('link', { name: /读传记 · 李嗣业/ }).click();
    await page.waitForURL('**/detail/person-li-siye**');
    await see('李嗣业');
    await back();
    await page.waitForURL('**/detail/event-capitals**');
    await go('detail/event-huaixi');
    await page.getByRole('link', { name: /查看中晚唐地名图/ }).click();
    await see('中文事件地名图');
    await see(/唐军从外围牵制淮西主力/);
    await back();
    await page.getByRole('button', { name: /查看事件顺序/ }).click();
    await page.getByRole('link', { name: /读传记 · 李祐/ }).click();
    await page.waitForURL('**/detail/person-li-you-huaixi**');
    await see('李祐');
    await back();
    await page.waitForURL('**/detail/event-huaixi**');
    await go('detail/event-diamond');
    await see('实物能证明什么');
    await page.getByRole('button', { name: /查看事件顺序/ }).click();
    await page.getByRole('link', { name: /读传记 · 王玠/ }).click();
    await page.waitForURL('**/detail/person-wang-jie**');
    await go('search');
    await fill('朱邪赤心');
    await see('李国昌');
    await fill('颜鲁公');
    await see('颜真卿');
    await fill('上官婉儿');
    await see('上官婉儿');
    await fill('禄东赞');
    await see('禄东赞');
    assert.deepEqual(errors, []);

    // Check timeline resume links with restored state, and the category escape hatch.
    // The local web host stays available; do not allow external requests in this scenario.
    await context.route("**/*", route => new URL(route.request().url()).origin === new URL(base).origin ? route.continue() : route.abort());
    const eventId = 'event-eastward-move';
    const article = require('../src/data/eventArticles.ts').eventArticles['eastward-move'];
    await go('');
    await page.evaluate(({ key, blank, eventId, heading }) => {
      localStorage.setItem(key, JSON.stringify({
        ...blank, favorites: [eventId], positions: { [eventId]: 1 },
        positionHeadings: { [eventId]: heading }, readItems: ['event-qihuan'],
      }));
    }, { key, blank, eventId, heading: article.sections[1].title });
    await go('');
    await page.getByRole('button', { name: /春秋.*展开/ }).first().click();
    await see('读到第 2 节');
    await see(/已读 1\//);
    const timelineLink = page.locator('a[href*="/detail/event-eastward-move"]').first();
    assert.match(await timelineLink.getAttribute('href'), /section=1/);
    await timelineLink.click();
    await see(article.sections[1].title);
    await go('search');
    await fill('1912年');
    await see('南京临时政府、清帝退位与共和制度建立');
    await tap('人物');
    await tap(/查看全部 \d+ 条结果/);
    const restored = await page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
    assert.ok(restored.favorites.includes(eventId));
    assert.ok(restored.readItems.includes("event-qihuan"));
    await see('南京临时政府、清帝退位与共和制度建立');
    assert.deepEqual(errors, []);
    console.log('Web regression passed:', counts, 'biography return paths, timeline resume and filtered search.');
    await context.close();
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
