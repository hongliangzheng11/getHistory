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
const { tableRowCount, tableMatches } = require('../src/data/tables.ts');
const { QUIZ_QUESTIONS } = require('../src/data/quiz.ts');
const { parseState, recordAnswer, planReview } = require('../src/context/learning.ts');

const { UNITS } = require('../src/data/units.ts');
const { ERAS_WITH_STORIES } = require('../src/data/encounters.ts');
const { LATER_HISTORY_ERAS } = require('../src/data/timeline.ts');
async function check() {
  assert.equal(TIMELINE_IDS.length, EVENTS.length);
  assert.equal(new Set(TIMELINE_IDS).size, EVENTS.length);
  const sources = new Set(HISTORY_SOURCES.map((s) => s.id));
  for (const item of LIBRARY)
    for (const key of item.sourceIds ?? []) {
      assert.ok(sources.has(key), item.id + ' lacks source ' + key);
    }
  for (const e of EVENTS) {
    assert.ok(e.background && e.course.length > 1 && e.outcome && e.personIds.length, e.id);
    assert.ok(TIMELINE_IDS.includes(e.id), e.id);
  }
  for (const p of PEOPLE) assert.ok(p.eventIds.length && p.era, p.id);
  assert.equal(findLibraryItem('event-red-cliffs').laterEraId, 'han-after-shiji');
  assert.equal(findLibraryItem('event-taichu-calendar-event').chapterIds[0], 'shiji-026');
  assert.ok(findLibraryItem('shiji-001').peopleIds.includes('person-huangdi'));
  assert.ok(relatedPassages('person-hanxin').some((x) => x.chapter.id === 'shiji-092'));
  assert.ok(!relatedPassages('person-hanxin').some((x) => x.passage.original.includes('子婴出降')));
  for (const c of CHAPTERS) {
    assert.ok(
      c.classicalBlocks.every((b) => !b.text.includes('==') && !b.text.includes('\n')),
      c.id,
    );
    for (const p of c.passages) {
      assert.ok(p.translation?.length && p.itemIds.length && p.anchor, c.id);
      assert.equal(c.classicalBlocks.filter((b) => b.text.includes(p.anchor)).length, 1, p.heading);
    }
  }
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
  const ids = sections.flatMap((s) => s.ids);
  const cast = new Set(ids.flatMap((id) => findLibraryItem(id).personIds));
  const deck = QUIZ_QUESTIONS.filter((q) => q.unit === 'tang');
  assert.deepEqual(
    ids,
    EVENTS.filter((e) => e.laterEraId === 'sui-tang').map((e) => e.id),
  );
  assert.deepEqual(ids, tang.eventIds);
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
