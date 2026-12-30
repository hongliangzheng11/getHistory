/* global __dirname */
// Exercise the same TypeScript data and learning logic as the app.
// Build from the exact TypeScript exports the app consumes. No generated JS files.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');

require.extensions['.ts'] = (module, filename) => {
  const compiled = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    fileName: filename,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  });
  module._compile(compiled.outputText, filename);
};
const {
  CHAPTERS,
  PEOPLE,
  EVENTS,
  LIBRARY,
  relatedPassages,
  findLibraryItem,
  TIMELINE_IDS,
} = require('../src/data/shiji.ts');
const { HISTORY_SOURCES } = require('../src/data/history.ts');
const { lookup } = require('../src/data/search.ts');
const { personPeriods } = require('../src/data/personPeriods.ts');
const { eventYears, chronologicalEvents } = require('../src/data/eventYears.ts');
const { tableRowCount, tableMatches, tableSelection, getTable } = require('../src/data/tables.ts');
const { BASE_QUIZ_QUESTIONS, QUIZ_QUESTIONS, quizUnit, isRelatedQuestion } = require('../src/data/quiz.ts');
const { parseState, recordAnswer, planReview } = require('../src/context/learning.ts');

const { UNITS } = require('../src/data/units.ts');
const { ERAS_WITH_STORIES } = require('../src/data/encounters.ts');
const { LATER_HISTORY_ERAS } = require('../src/data/timeline.ts');

async function checkYearSearch() {
  for (const [date, range] of [
    ['9—23年', [9, 23]],
    ['约前138—前126年', [-138, -126]],
    ['1931年9月18日', [1931, 1931]],
    ['1945年8—9月', [1945, 1945]],
    ['1911年12月—1912年3月', [1911, 1912]],
    ['1540年代—1567年', [1540, 1567]],
    ['0年', undefined],
    ['宝历二年十二月（公历827年初）', [827, 827]],
    ['881年初至884年', [881, 884]],
    ['19世纪60—90年代', undefined],
    ['秦孝公时 · 前4世纪', undefined],
    ['汉元年十月 · 秦汉历岁首', undefined],
  ]) assert.deepEqual(eventYears(date), range, date);

  const idsAt = async query => (await lookup(query)).map(h => h.item.id);
  const nineteen = await idsAt('公元19年');
  assert.ok(nineteen.includes('event-xin-dynasty') && !nineteen.includes('event-self-strengthening'));
  assert.ok(!(await idsAt('9年')).includes('event-mukden'));
  assert.ok(!(await idsAt('18年')).includes('event-mukden'));
  assert.ok((await idsAt('1931年')).includes('event-mukden'));
  assert.ok((await idsAt('公历827年')).includes('event-jingzong'));
  assert.ok((await idsAt('前137年')).includes('event-western-envoy'));
  assert.ok(!(await idsAt('137年')).includes('event-western-envoy'));
  assert.ok((await lookup('前221年')).some(h => h.item.id === 'shiji-015' && h.target.table === '前221年'));
  for (const year of [1910, 1911, 1912, 1913])
    assert.equal((await idsAt(year + '年')).includes('event-republic-start'), year === 1911 || year === 1912);
  assert.ok((await idsAt('1567年')).includes('event-wokou'));
  assert.deepEqual(await idsAt('0年'), []);
  const empire = EVENTS.filter(e => e.laterEraId === 'yuan-ming-qing');
  const sorted = chronologicalEvents(empire);
  assert.ok(sorted.findIndex(e => e.id === 'event-ming-capital') < sorted.findIndex(e => e.id === 'event-treasure-voyages'));
  assert.equal(new Set(sorted.map(e => e.id)).size, empire.length);
  for (const year of [880, 881, 882, 884, 885])
    assert.equal((await idsAt(year + '年')).includes('event-huang-capital'), year >= 881 && year <= 884, String(year));
}

async function checkHanSearch() {
  const { eventArticles } = require('../src/data/eventArticles.ts');
  for (const [date, slug] of [
    ['198', 'xuzhou'], ['199', 'xuzhou'], ['200', 'sun-jiangdong'], ['204', 'yuan-hebei'],
    ['208', 'jingzhou-succession'], ['214', 'yizhou'], ['215', 'xiangshui'], ['219', 'jingzhou'], ['220', 'jingzhou'],
  ]) assert.ok((await lookup(date + '年')).some(h => h.item.id === 'event-' + slug), date + ' ' + slug);
  for (const [q, slug] of [
    ['玉玺借兵', 'sun-jiangdong'], ['辕门射戟', 'xuzhou'], ['郭嘉遗计定辽东', 'yuan-hebei'],
    ['傅巽', 'jingzhou-succession'], ['落凤坡', 'yizhou'], ['单刀赴会', 'xiangshui'], ['麦城', 'jingzhou'],
  ]) {
    const hit = (await lookup(q)).find(h => h.item.id === 'event-' + slug);
    const section = eventArticles[slug].sections[hit?.target.section];
    assert.ok(section && [section.title, ...section.paragraphs].some(t => t.includes(q)), q + ' needs a reading destination');
  }
  for (const [date, slug] of [
    [219, 'hanzhong'], [222, 'baidi-reunion'], [244, 'shu-late-rule'], [255, 'huainan-rebellions'],
    [260, 'cao-mao'], [265, 'jin-founded'], [266, 'jin-founded'], [272, 'xiling'], [279, 'jin-unification'], [280, 'jin-unification'],
  ]) assert.ok((await lookup(date + '年')).some(hit => hit.item.id === 'event-' + slug), slug + ' ' + date);
  for (const [keyword, slug] of [
    ['定军山', 'hanzhong'], ['九品中正制', 'three-kingdoms-start'], ['段谷', 'shu-late-rule'],
    ['街亭', 'northern-expeditions'], ['成济', 'cao-mao'], ['阴平', 'shu-fall'], ['铁锁', 'jin-unification'],
  ]) {
    const hit = (await lookup(keyword)).find(h => h.item.id === 'event-' + slug);
    assert.ok(hit?.target.section !== undefined, keyword + ' missing content link');
  }
  for (const [year, slug] of [
    [291,'eight-princes'], [307,'eight-princes'], [304,'sixteen-beginnings'], [316,'yongjia'], [318,'eastern-jin'],
    [376,'former-qin-unified'], [383,'fei-river'], [439,'north-unified'], [502,'southern-succession'],
    [535,'six-towns'], [552,'houjing'], [577,'north-qi-zhou'], [581,'sui-start'], [589,'sui-unification'],
  ]) assert.ok((await lookup(year+'年')).some(h=>h.item.id==='event-'+slug), slug);
  for (const [word, slug] of [
    ['五胡十六国','sixteen-beginnings'],['草木皆兵','fei-river'],['河阴之变','six-towns'],
    ['台城','houjing'],['平阳','north-qi-zhou'],['京口','sui-unification'],
  ]) {
    const hit = (await lookup(word)).find(h=>h.item.id==='event-'+slug);
    assert.ok(hit?.target.section !== undefined, word);
  }
  const year = (await lookup('196年')).map(h => h.item.id);
  assert.ok(year.includes('event-emperor-xu') && year.includes('event-xu-tuntian'));
  const { topicStudies } = require('../src/data/topics/studies.ts');
  for (const [slug, guide] of Object.entries(topicStudies)) {
    assert.ok(guide.focus, slug + ' needs reading destination');
    const hit = (await lookup(guide.question)).find(h => h.item.id === 'event-' + slug);
    assert.equal(eventArticles[slug].sections[hit?.target.section]?.title, guide.focus, slug);
  }
  const julu = (await lookup(topicStudies.julu.question)).find(h => h.item.id === 'event-julu');
  const answer = eventArticles.julu.sections[julu.target.section].paragraphs.join('');
  assert.ok(answer.includes('王离') && answer.includes('章邯') && answer.includes('被俘') && answer.includes('投降'));
  assert.ok(!(await lookup('现代编年史')).some(h => h.item.id === 'event-five-emperors'));
  const [wuchao] = await lookup('乌巢');
  assert.equal(wuchao.item.id, 'event-guandu');
  assert.ok(eventArticles.guandu.sections[wuchao.target.section].title.includes('乌巢'));
  for (const q of ['长坂坡', '苦肉计', '草船借箭']) {
    const [{ item, target }] = await lookup(q);
    assert.equal(item.id, 'event-red-cliffs', q);
    const section = eventArticles['red-cliffs'].sections[target.section];
    assert.ok(section.paragraphs[target.paragraph]?.includes(q), q);
    assert.equal(target.q, q);
  }
  for (const [q, id] of Object.entries({
    司马衷: 'jin-hui', 刘元海: 'liu-yuan', 陈武帝: 'chen-baxian', 宋文帝: 'liu-yi-long', 梁武帝: 'xiao-yan', 高贺六浑: 'gao-huan',
    张公祺: 'zhang-lu', 黄汉升: 'huang-zhong', 李平: 'shu-li-yan', 姜伯约: 'jiang-wei',
    毋丘俭: 'guanqiu-jian', 王士治: 'wang-jun', 曹璜: 'cao-huan',
    孙伯符: 'sun-ce', 吕奉先: 'lv-bu', 郭奉孝: 'guo-jia', 刘景升: 'liu-biao',
    凤雏: 'pang-tong', 张子乔: 'zhang-song', 诸葛子瑜: 'zhuge-jin', 麋芳: 'mi-fang',
    张翼德: 'zhang-fei', 荀文若: 'xun-yu', 荀公达: 'xun-you', 许子远: 'xu-you',
  })) assert.equal((await lookup(q))[0].item.id, 'person-' + id, q);
}

async function checkZhaoStories() {
  // A guide can mention all three stories. A search must also locate the relevant text.
  for (const [query, subject] of [
    ['完璧归赵', '璧'], ['渑池之会', '缶'], ['负荆请罪', '荆条'],
  ]) {
    const hit = (await lookup(query)).find(h => h.item.id === 'shiji-081');
    assert.ok(hit, 'Missing story in 卷八十一: ' + query);
    const { item, target } = hit;
    const passage = target.translation !== undefined
      ? item.passages[Number(target.translation)]
      : item.passages.find(p => item.classicalBlocks[Number(target.block)]?.text.includes(p.anchor));
    assert.ok(passage?.translation.join('').includes(subject), 'Wrong passage for ' + query);
    assert.ok(passage.itemIds.includes('person-linxiangru'), query);
  }
}

async function check() {
  assert.equal(TIMELINE_IDS.length, EVENTS.length);
  assert.equal(new Set(TIMELINE_IDS).size, EVENTS.length);
  const sources = new Set(HISTORY_SOURCES.map((s) => s.id));
  for (const item of LIBRARY)
    for (const key of item.sourceIds ?? []) {
      assert.ok(sources.has(key), item.id + ' lacks source ' + key);
    }
  for (const e of EVENTS) {
    assert.ok(e.background && e.course.length > 1 && e.outcome && (e.personIds.length || ["event-audit-liangzhu","event-audit-taosi-shimao","event-audit-erlitou","event-audit-sanxingdui"].includes(e.id)), e.id);
    assert.ok(TIMELINE_IDS.includes(e.id), e.id);
  }
  for (const p of PEOPLE) {
    assert.ok(p.eventIds.length && p.era, p.id);
    assert.ok(personPeriods(p).length, 'No selectable period for ' + p.id);
  }
  const periodsFor = id => personPeriods(findLibraryItem(id));
  assert.ok(periodsFor('person-zhouwang').includes('先秦'));
  assert.ok(periodsFor('person-fujian').includes('三国两晋'));
  assert.ok(!periodsFor('person-fujian').includes('秦汉'));
  for (const period of ['秦汉', '三国两晋']) assert.ok(periodsFor('person-liubei').includes(period));
  assert.equal(findLibraryItem('event-red-cliffs').laterEraId, 'han-after-shiji');
  assert.equal(findLibraryItem('event-taichu-calendar-event').chapterIds[0], 'shiji-026');
  assert.ok(findLibraryItem('shiji-001').peopleIds.includes('person-huangdi'));
  assert.ok(relatedPassages('person-hanxin').some((x) => x.chapter.id === 'shiji-092'));
  assert.ok(!relatedPassages('person-hanxin').some((x) => x.passage.original.includes('子婴出降')));
  const { guides } = require('../src/data/readingGuides.ts');
  assert.equal(new Set(CHAPTERS.map(c=>c.summary)).size,130);
  for (const c of CHAPTERS) {
    const related = CHAPTERS[guides[Number(c.number)][2]-1];
    assert.ok(related && related.id !== c.id && c.passages.length && c.summary.length >= 30, c.id);
    assert.ok(
      c.classicalBlocks.every((b) => !b.text.includes('==') && !b.text.includes('\n')),
      c.id,
    );
    const sourceText = c.classicalBlocks.map(b => b.text).join('\n');
    for (const p of c.passages) {
      const label = c.id + ' · ' + p.heading;
      assert.ok(p.translation?.length && p.translation.every(line => line.trim()), 'Missing translation: ' + label);
      assert.ok(p.anchor.trim() && p.original.trim(), 'Missing original or anchor: ' + label);
      assert.equal(c.classicalBlocks.filter((b) => b.text.includes(p.anchor)).length, 1, p.heading);
      assert.equal(sourceText.split(p.anchor).length - 1, 1, 'Ambiguous anchor: ' + label);
      // Institutional passages may have no direct person or event. Require the literal source and its exact anchor.
      if (!p.itemIds.length) {
        assert.ok(p.original.includes(p.anchor), 'Anchor outside excerpt: ' + label);
        assert.ok(sourceText.includes(p.original), 'Excerpt differs from source: ' + label);
      }
    }
  }
  for (const chapter of CHAPTERS.slice(22, 30)) {
    const readings = chapter.passages.filter(p => p.heading !== '篇首选句' && p.heading !== '索隐注节选');
    assert.ok(readings.length >= 2, 'Missing treatise selections in ' + chapter.id);
    for (const p of readings) assert.ok(chapter.classicalBlocks.some(b => b.text === p.original), p.heading);
  }
  assert.equal((await lookup('渑池之会'))[0].item.id, 'shiji-081');
  const { tableExamples } = require('../src/data/tableExamples.ts');
  const rowMarkers = ['黃帝生昌意', '踐土會朝', '初并天下', '周文兵至戲', '反，誅', '給軍食', '侯章爲城陽王', '絕域大夏', '哀侯黨薨', '皆破之'];
  assert.equal(Object.keys(tableExamples).length, rowMarkers.length);
  for (const [index, marker] of rowMarkers.entries()) {
    const n = 13 + index;
    const example = tableExamples[n];
    const fields = tableMatches(n, '')[example.row].fields;
    assert.ok(fields.some(([, text]) => text.includes(marker)), 'Wrong table row ' + n);
    assert.ok(example.heading && example.explanation.length > 40);
    for (const id of example.itemIds) assert.ok(findLibraryItem(id).chapterIds.includes(CHAPTERS[n-1].id), id);
  }
  assert.ok((await lookup('从城濮到践土')).some(h => h.item.id === 'shiji-014'));
  const counts = [61, 365, 270, 90, 106, 143, 93, 119, 162, 187];
  counts.forEach((n, i) => assert.equal(tableRowCount(i + 13), n));
  assert.match(JSON.stringify(tableMatches(22, '前104年')), /改曆/);
  assert.match(JSON.stringify(tableMatches(15, '前221年')), /初并天下/);
  for (const q of ['王侯将相宁有种乎', '王侯將相寧有種乎']) {
    const hits = await lookup(q);
    assert.equal(hits[0].item.id, 'shiji-048');
    assert.equal(hits[0].target.block, '2');
  }
  assert.equal((await lookup('公元前221年'))[0].item.id, 'event-qin-unification');
  for (const [name, id] of [['朱俊', 'person-zhu-jun'], ['卢植', 'person-han-lu-zhi'],
    ['陆贽', 'person-lu-zhi'], ['皇甫义真', 'person-huangfu-song']]) {
    assert.equal((await lookup(name))[0].item.id, id, name);
    const person = findLibraryItem(id);
    if (name === '陆贽') {
      assert.ok(!person.eventIds.includes('event-yellow-turban'));
    } else {
      assert.ok(person.biography.length >= 4 && person.eventIds.includes('event-yellow-turban'), name);
      assert.ok(person.eventIds.includes('event-dongzhuo-crisis'), name);
    }
  }
  await checkYearSearch();
  await checkHanSearch();
  await checkZhaoStories();
  assert.equal((await lookup('重耳'))[0].item.id, 'person-jinwen');
  assert.equal((await lookup('退避三舍'))[0].item.id, 'event-jinwen');
  assert.equal((await lookup('汉高祖'))[0].item.id, 'person-liubang');
  assert.equal(new Set(QUIZ_QUESTIONS.map((q) => q.id)).size, QUIZ_QUESTIONS.length);
  for (const q of QUIZ_QUESTIONS) {
    const c = findLibraryItem(q.relatedId);
    assert.equal(new Set(q.options).size, 3, q.id);
    if (q.unit) {
      assert.equal(c.type, 'event');
      assert.ok(UNITS.find((u) => u.id === q.unit)?.eventIds.includes(c.id), q.id);
    } else assert.equal(c.classicalBlocks.filter((b) => b.text.includes(q.anchor)).length, 1, q.id);
    assert.ok(q.options[q.answer] && q.topics.every((t) => findLibraryItem(t)));
  }
  assert.throws(() => parseState('{'));
  const migrated = parseState(
    JSON.stringify({
      readItems: ['shiji-048'],
      favorites: ['person-hanxin'],
      recentItems: [],
      darkMode: true,
      fontScale: 1,
    }),
    true,
  );
  assert.deepEqual(migrated.readItems, []);
  assert.deepEqual(migrated.favorites, ['person-hanxin']);
  assert.ok(migrated.recentItems.includes('shiji-048'));
  assert.equal(new Set(UNITS.map((u) => u.id)).size, UNITS.length);
  assert.deepEqual(new Set(UNITS.flatMap((u) => u.eventIds)), new Set(TIMELINE_IDS));
  for (const era of [...ERAS_WITH_STORIES, ...LATER_HISTORY_ERAS]) {
    const entries = UNITS.filter((u) => u.eras.includes(era.id));
    assert.ok(entries.length, era.id);
    const keys =
      era.milestones?.map((m) => m.eventId ?? 'event-' + m.id) ??
      EVENTS.filter((e) => e.laterEraId === era.id).map((e) => e.id);
    for (const key of keys)
      assert.ok(
        entries.some((u) => u.eventIds.includes(key)),
        era.id + ' lacks ' + key,
      );
  }
  for (const unit of UNITS) {
    const ids = unit.eventIds;
    assert.equal(ids.length, new Set(ids).size, unit.id);
    assert.ok(unit.stages.length >= 3 && unit.places.length >= 4 && unit.leaders.length >= 3);
    for (const id of unit.chapters) assert.equal(findLibraryItem(id)?.type, 'chapter', id);
    for (const [label, x, y, slug, note] of unit.places) {
      assert.ok(ids.includes('event-' + slug) && note && x >= 12 && x <= 88 && y >= 11 && y <= 89, label);
    }
    for (const leader of unit.leaders)
      assert.ok(
        unit.ties.some(([a, b]) => a === leader || b === leader),
        leader,
      );
    const people = new Set(ids.flatMap((id) => findLibraryItem(id).personIds));
    for (const [a, b, f, r] of unit.ties) {
      assert.ok(
        people.has('person-' + a) && people.has('person-' + b) && a !== b && f && r,
        [unit.id, a, b].join(' '),
      );
    }
    for (const [i, [label, x, y]] of unit.places.entries()) {
      for (const [other, a, b] of unit.places.slice(0, i)) {
        // 320px viewport less 36px padding and 15px web scrollbar.
        assert.ok(
          Math.abs(x - a) * 2.69 >= 62 || Math.abs(y - b) * 2.36 >= 46,
          unit.id + ' overlaps ' + label + ' ' + other,
        );
      }
    }
    const deck = planReview(migrated, 100, 'recommended', undefined, unit.id);
    assert.ok(deck.length >= 6 && deck.every((q) => (q.unit ?? 'chu') === unit.id), unit.id);
    const miss = recordAnswer(migrated, deck[0].id, false, 100);
    assert.equal(planReview(miss, 100, 'mistakes', undefined, unit.id)[0].id, deck[0].id);
    assert.equal(planReview(miss, 101, 'due', undefined, unit.id === 'chu' ? 'three' : 'chu').length, 0);
  }
  // Check the same chapter boundaries used by the timeline, topic and review.
  const { sections } = require('../src/data/suitang/stages.ts');
  const { terms } = require('../src/data/suitang/terms.ts');
  const { storyLinks } = require('../src/data/suitang/links.ts');
  const { reigns } = require('../src/data/suitang/cast.ts');
  const tang = UNITS.find((u) => u.id === 'tang');
  const {allEraDrafts}=require('../src/data/eraExpansion.ts');
  const expandedIds=new Set(allEraDrafts.map(d=>'event-'+d.id));
  const ids = sections.flatMap((s) => s.ids);
  const cast = new Set(ids.flatMap((id) => findLibraryItem(id).personIds));
  const deck = BASE_QUIZ_QUESTIONS.filter((q) => q.unit === 'tang');
  assert.deepEqual(
    ids,
    EVENTS.filter((e) => e.laterEraId === 'sui-tang'&&!expandedIds.has(e.id)).map((e) => e.id),
  );
  assert.deepEqual(ids, tang.eventIds.filter(id=>!expandedIds.has(id)));
  assert.equal(sources.size, HISTORY_SOURCES.length);
  assert.ok(
    ids.length >= 75 && sections.length >= 12 && cast.size >= 137 && terms.length >= 20 && deck.length >= 100,
  );
  assert.deepEqual(new Set(deck.map((q) => q.relatedId)), new Set(ids));
  for (const id of ids) {
    const e = findLibraryItem(id);
    assert.match(e.date, /\d{3}年/, id);
    assert.ok(e.sourceIds.length && e.personIds.every((p) => findLibraryItem(p)?.eventIds.includes(id)), id);
  }
  assert.equal(new Set(tang.ties.map(([a, b]) => [a, b].sort().join('/'))).size, tang.ties.length);
  for (const r of reigns) {
    assert.ok(findLibraryItem('event-' + r.event)?.personIds.includes('person-' + r.id), r.name);
  }
  for (const term of terms) {
    assert.ok(sources.has(term.source) && term.keys.every((k) => ids.includes('event-' + k)), term.name);
  }
  const connected = new Set();
  for (const { from, to, reason, compare } of storyLinks) {
    assert.ok(from !== to && reason && typeof compare === 'boolean', from);
    connected.add('event-' + from);
    connected.add('event-' + to);
  }
  assert.deepEqual(connected, new Set(ids));
  for (const section of sections) {
    const plan = (state, day, mode) => planReview(state, day, mode, undefined, 'tang', section.ids);
    const questions = plan(migrated, 100, 'recommended');
    assert.ok(
      questions.length >= 3 && questions.every((q) => section.ids.includes(q.relatedId)),
      section.title,
    );
    const outside = deck.find((q) => !section.ids.includes(q.relatedId));
    const first = questions[0].id;
    const missed = recordAnswer(recordAnswer(migrated, outside.id, false, 100), first, false, 100);
    assert.deepEqual(
      plan(missed, 100, 'mistakes').map((q) => q.id),
      [first],
    );
    const fixed = recordAnswer(missed, first, true, 100);
    assert.equal(plan(fixed, 100, 'mistakes').length, 0);
    assert.deepEqual(
      plan(fixed, 101, 'due').map((q) => q.id),
      [first],
    );
  }
  // Coverage for the historical plates and the fixed-scale comparison.
  const { plates, territoryLinks, plateUrl, plateLicense } = require('../src/data/suitang/territories.ts');
  const { areas, eras, commandLinks, categories } = require('../src/data/suitang/commands.ts');
  const atlasPage = fs.readFileSync(__dirname + '/../src/components/TangTerritory.tsx', 'utf8');
  for (const plate of plates) {
    assert.ok(
      plate.author &&
        plateUrl(plate).startsWith('https://commons.wikimedia.org/') &&
        plateLicense(plate).startsWith('https://creativecommons.org/'),
    );
    const binding = atlasPage.match(
      new RegExp('[\'"]?' + plate.id + '[\'"]?\\s*:\\s*require\\([\'"](.+?)[\'"]\\)'),
    );
    assert.ok(binding, plate.id);
    const image = fs.readFileSync(__dirname + '/../src/components/' + binding[1]);
    assert.ok(image.length > 10000, plate.id);
    if (binding[1].endsWith('.png')) {
      assert.equal(image.readUInt32BE(16), plate.width);
      assert.equal(image.readUInt32BE(20), plate.height);
    }
    for (const [place, x, y, detail, event] of plate.points)
      assert.ok(x > 0 && x < 100 && y > 0 && y < 100 && detail && ids.includes('event-' + event), place);
  }
  for (const [slug, key] of Object.entries(territoryLinks))
    assert.ok(ids.includes('event-' + slug) && plates.some((p) => p.id === key), slug);
  for (const [slug, year] of Object.entries(commandLinks))
    assert.ok(ids.includes('event-' + slug) && eras.some((e) => e.year === year), slug);
  assert.deepEqual(
    eras.map((e) => e.year),
    [763, 812, 817, 820, 822, 904],
  );
  for (const e of eras) {
    assert.equal(e.entries.length, areas.length);
    assert.ok(e.volumes.length && e.entries[e.focus][0] !== 3);
    for (const [status, mark, detail, event] of e.entries)
      assert.ok(
        categories[status] && (mark || status === 3) && detail && ids.includes('event-' + event),
        event,
      );
  }
  for (const [i, a] of areas.entries())
    for (const b of areas.slice(0, i))
      assert.ok(
        (Math.abs(a.x - b.x) * 270) / 344 >= 60 || (Math.abs(a.y - b.y) * 270) / 344 >= 44,
        a.name + ' overlaps ' + b.name,
      );
  const governor = (year, region) =>
    eras.find((e) => e.year === year).entries[areas.findIndex((a) => a.name === region)][1];
  assert.equal(governor(820, '成德'), '田弘正');
  assert.equal(governor(822, '成德'), '王廷凑');
  assert.equal(governor(904, '河东'), '李克用');
  console.log(
    'Verified historical map plates:',
    plates.length,
    'reading locations:',
    plates.flatMap((p) => p.points).length,
    'regional comparisons:',
    areas.length * eras.length,
  );
  const { frames, project, mapForEvent, powers } = require('../src/data/suitang/atlas.ts');
  const { familyOf, names, succession } = require('../src/data/suitang/family.ts');
  const { essays } = require('../src/data/suitang/depth.ts');
  const { lives } = require('../src/data/suitang/lives.ts');
  const years = frames.map((f) => f.year);
  assert.deepEqual(years, [589, 618, 626, 690, 741, 756, 757, 878, 881, 904]);
  for (const [slug, year] of Object.entries(mapForEvent))
    assert.ok(ids.includes('event-' + slug) && years.includes(year), slug);
  for (const frame of frames) {
    assert.ok(sources.has(frame.source));
    const anchors = frame.pins.map(([name, dx, dy, event]) => {
      assert.ok(ids.includes('event-' + event), event);
      assert.ok(powers[frame.year][name], name);
      const [x, y] = project(name);
      return [name, (x + dx) * 0.8, (y + dy) * 0.8];
    });
    // A 272px canvas allows for 320px handsets, margins and scrollbar.
    for (const [i, [name, x, y]] of anchors.entries()) {
      assert.ok(x >= 23 && x <= 249 && y >= 20 && y <= 206, frame.year + ' ' + name);
      for (const [other, u, v] of anchors.slice(i + 1))
        assert.ok(Math.abs(x - u) >= 54 || Math.abs(y - v) >= 44, frame.year + ' ' + name + ' ' + other);
    }
    for (const stop of frame.routes.flat())
      assert.ok(
        anchors.some((p) => p[0] === stop),
        stop,
      );
  }
  for (const id of Object.keys(names)) {
    assert.ok(cast.has('person-' + id), id);
    const family = familyOf(id);
    if (family.spouse) assert.equal(familyOf(family.spouse).spouse, id);
    for (const child of family.offspring)
      assert.ok([familyOf(child).father, familyOf(child).mother].includes(id), child);
    for (const sibling of family.siblings) assert.ok(familyOf(sibling).siblings.includes(id));
  }
  for (const { id } of succession) assert.ok(names[id]);
  for (const id of ['li-dan', 'tang-zhong'])
    assert.deepEqual(
      familyOf(id).turns.map((t) => t.restored),
      [false, true],
    );
  assert.equal(familyOf('li-chen').father, 'li-chun');
  assert.equal(familyOf('li-chen').turns[0].before.id, 'li-yan');
  assert.equal(familyOf('li-heng').mother, undefined);
  for (const [key, content] of Object.entries(essays)) {
    const e = findLibraryItem('event-' + key);
    assert.ok(content.turn && e.course.length >= 5 && e.course === content.course, key);
  }
  for (const [key, life] of Object.entries(lives)) {
    const p = findLibraryItem('person-' + key);
    assert.ok(p.biography.length >= 4 && p.biography === life.chapters, key);
    assert.ok(
      life.refs.every((ref) => p.sourceIds.includes('st-' + ref)),
      key,
    );
  }
  assert.ok((await lookup('黄梅')).some((hit) => hit.item.id === 'event-huang-rise'));
  assert.ok((await lookup('浣花溪')).some((hit) => hit.item.id === 'person-du-fu'));
  console.log(
    'Verified atlas, family, event studies and biographies:',
    years.length,
    Object.keys(names).length,
    Object.keys(essays).length,
    Object.keys(lives).length,
  );
  assert.equal((await lookup('玄武门之变'))[0].item.id, 'event-xuanwu');
  assert.equal((await lookup('李隆基'))[0].item.id, 'person-li-longji');
  assert.ok((await lookup('乌巢粮屯')).some((hit) => hit.item.id === 'event-guandu'));
  assert.ok((await lookup('谶纬')).some((hit) => hit.item.id === 'event-eastern-han'));
  assert.ok((await lookup('1925年去世')).some((hit) => hit.item.id === 'person-sun-yat-sen'));
  console.log(
    'Sui-Tang:',
    sections.length,
    'stages,',
    ids.length,
    'events,',
    cast.size,
    'people,',
    tang.ties.length,
    'ties,',
    terms.length,
    'terms,',
    deck.length,
    'questions',
  );
  console.log(
    'Verified',
    UNITS.length,
    'units,',
    EVENTS.length,
    'events,',
    PEOPLE.length,
    'people,',
    QUIZ_QUESTIONS.length,
    'questions',
  );
  // The original 190-question deck is preserved, and the expanded deck is checked in check-p1-quiz.cjs.
  assert.equal(BASE_QUIZ_QUESTIONS.length, 190);
  assert.equal(require('node:crypto').createHash('sha256').update(JSON.stringify(BASE_QUIZ_QUESTIONS.map(q=>({...q,topics:q.topics.filter(t=>!t.startsWith('person-audit-'))})))).digest('hex'), '5e6ffeee4db6930b2491b40eccf42f2171a4048d1f9dd8c2de21ae61ebd261b1');
  assert.equal(BASE_QUIZ_QUESTIONS.filter(q => quizUnit(q) === 'chu').length, 15);
  for (const u of UNITS) assert.equal(QUIZ_QUESTIONS.filter(q => quizUnit(q) === u.id).length, planReview(migrated, 100, 'recommended', undefined, u.id).length);
  for (const id of ['person-sun-yat-sen','person-kublai','person-yuan-shikai','person-li-yuanhong']) {
    const direct = QUIZ_QUESTIONS.filter(q => isRelatedQuestion(q,id));
    const chosen = planReview(migrated,100,'recommended',id);
    assert.deepEqual(new Set(chosen.slice(0,direct.length).map(q=>q.id)), new Set(direct.map(q=>q.id)));
  }
  const initialRow = tableSelection(14,'前632年');
  assert.equal(initialRow.row,209);
  const cleared = tableSelection(14,'',initialRow.row);
  assert.equal(cleared.row,209);
  assert.deepEqual(tableSelection(14,'',210), {query:'',row:210});
  assert.equal(getTable(14).rows[210].fields[0][1],'631');
  assert.equal(tableSelection(14,'查无此词').row,undefined);
  const { resolveEventPosition, migrateEventHeadings, readingPositions } = require('../src/data/readingPositions.ts');
  assert.equal(resolveEventPosition([{title:'新节'},{title:'旧节'}],0,'旧节'),1);
  assert.equal(resolveEventPosition([{title:'新节'}],0,'旧节'),undefined);
  assert.equal(resolveEventPosition([{title:'旧节'}],9),undefined);
  assert.equal(migrateEventHeadings({'event-guandu':4},{})['event-guandu'],'乌巢告急，救粮队还是攻曹营');
  const oldAncient = migrateEventHeadings({'event-wudi':1,'event-han-founded':2},{});
  assert.equal(oldAncient['event-wudi'],'过程与关键选择');
  assert.equal(oldAncient['event-han-founded'],'战争后的社会恢复');
  const oldChu = migrateEventHeadings({'event-julu':2,'event-hongmen':1},{});
  assert.equal(oldChu['event-julu'],'战场胜负与秦军分裂');
  const chuProgress = readingPositions({'event-julu':2,'event-hongmen':1},oldChu);
  assert.equal(chuProgress.positions['event-julu'],3);
  assert.ok(chuProgress.adjustedPositions.includes('event-hongmen'));
  const ancientProgress = readingPositions({'event-wudi':1,'event-han-founded':2},oldAncient);
  assert.ok(ancientProgress.adjustedPositions.includes('event-wudi'));
  assert.equal(ancientProgress.positions['event-han-founded'],3);
  assert.deepEqual(readingPositions({'event-guandu':999},{}).adjustedPositions,['event-guandu']);
  const oldSpring = migrateEventHeadings({'event-sp-wujin': 2, 'event-jinwen': 1}, {});
  assert.equal(oldSpring['event-sp-wujin'], '结果与后续影响');
  assert.equal(oldSpring['event-jinwen'], '过程与关键选择');
  assert.deepEqual(readingPositions({'event-sp-wujin': 2, 'event-jinwen': 1}, oldSpring).adjustedPositions, ['event-sp-wujin', 'event-jinwen']);
  const q = QUIZ_QUESTIONS[0];
  const wrong = recordAnswer(migrated, q.id, false, 100);
  assert.equal(planReview(wrong, 100, 'mistakes')[0].id, q.id);
  const fixed = recordAnswer(wrong, q.id, true, 100);
  assert.equal(planReview(fixed, 100, 'mistakes').length, 0);
  assert.equal(planReview(fixed, 101, 'due')[0].id, q.id);
  console.log(
    'OK: sources, chronology, tables, bilingual anchors, search, quiz, saved progress and migration',
  );
}
check().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
