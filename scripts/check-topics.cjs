const fs = require('node:fs'),
  ts = require('typescript');
require.extensions['.ts'] = (m, f) =>
  m._compile(
    ts.transpileModule(fs.readFileSync(f, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
    }).outputText,
    f,
  );
const assert = require('node:assert/strict');
const { UNITS } = require('../src/data/units.ts'),
  { findLibraryItem } = require('../src/data/shiji.ts');
const { HISTORY_SOURCES } = require('../src/data/history.ts');
const { eventArticles } = require('../src/data/eventArticles.ts');
const { republicSnapshots } = require('../src/data/republicSnapshots.ts');
const { lateQingSnapshots } = require('../src/data/lateQingSnapshots.ts');
const { empireSnapshots } = require('../src/data/empireSnapshots.ts');
const { songSnapshots } = require('../src/data/songSnapshots.ts');
const { springSnapshots } = require('../src/data/spring/snapshots.ts');
const { chuSnapshots } = require('../src/data/chuSnapshots.ts');
const { statesSnapshots, hanSnapshots } = require('../src/data/ancientSnapshots.ts');
const { divisionSnapshots } = require('../src/data/divisionSnapshots.ts');
const {allEraMapFrames}=require('../src/data/eraExpansionMaps.ts');
const { topicFrames, topicCoordinates } = require('../src/data/topics/atlas.ts');
const { topicTerms } = require('../src/data/topics/terms.ts'),
  { topicStudies } = require('../src/data/topics/studies.ts');
const { topicProfiles } = require('../src/data/topics/profiles.ts'),
  { topicVisuals } = require('../src/data/topics/visuals.ts');
const { topicCourts } = require('../src/data/topics/courts.ts');
const { mapLabels } = require('../src/data/suitang/mapLabels.ts');
const exists = (slug, type) =>
  assert.equal(findLibraryItem(type + '-' + slug)?.type, type, 'Unknown ' + type + ' ' + slug);
let frames = 0,
  locations = 0;
for (const u of UNITS.filter((u) => u.id !== 'tang')) {
  const owned = new Set(u.eventIds.map((id) => id.slice(6)));
  if (u.id === 'spring') assert.ok(topicFrames.spring.length >= 3, 'Spring overview maps must remain available');
  else assert.equal(topicFrames[u.id].length, allEraMapFrames.filter(m=>m.topic===u.id).length+(u.id === 'chu' ? 15 : u.id === 'states' ? 24 : u.id === 'han' ? 18 : u.id === 'three' ? 13 : u.id === 'division' ? 11 : u.id === 'song' ? 17 : u.id === 'empire' ? 22 : u.id === 'qing' ? 20 : u.id === 'modern' ? 17 : 6), u.id + ' has incomplete map periods');
  assert.ok(topicTerms[u.id].length >= 3);
  assert.ok(u.eventIds.filter((id) => topicStudies[id.slice(6)]).length >= 3, u.id + ' lacks event studies');
  for (const f of topicFrames[u.id]) {
    frames++;
    assert.equal(new Set(f.spots.map(([p]) => p)).size, f.spots.length, 'Repeated place in ' + u.id);
    for (const [place, slug, context] of f.spots) {
      locations++;
      assert.ok(owned.has(slug), u.id + ' map links to an event outside its syllabus ' + slug);
      assert.ok(
        u.places.some(([n]) => n === place) || (context && context.length > 10),
        'Missing contemporary-name explanation',
      );
      assert.ok(topicCoordinates[u.id][place]?.every(Number.isFinite), 'Missing coordinates ' + place);
      exists(slug, 'event');
    }
  }
  for (const [, text, event] of topicTerms[u.id]) {
    assert.ok(text.length > 35);
    assert.ok(owned.has(event));
    exists(event, 'event');
  }
  for (const [person, , description, event] of topicCourts[u.id]) {
    exists(person, 'person');
    exists(event, 'event');
    assert.ok(owned.has(event));
    assert.ok(description);
  }
  const v = topicVisuals[u.id];
  exists(v.event, 'event');
  assert.ok(owned.has(v.event));
  assert.ok(v.caption.length > 25);
  assert.ok(v.url.startsWith('https://'));
}
const jiangling = topicFrames.three.flatMap(frame => frame.spots.filter(([place]) => place === '江陵'));
assert.deepEqual(jiangling.map(([, slug]) => slug), ['red-cliffs', 'xiangshui', 'jingzhou', 'jin-unification']);
assert.equal(new Set(jiangling.map(([, , note]) => note)).size, 4);
const springUnit = UNITS.find(unit => unit.id === 'spring');
assert.equal(springSnapshots.length, 12);
for (const {year, note, lanes} of springSnapshots) {
  assert.ok(/^前\d+年(前后)?$/.test(year) && note.length > 12 && lanes.length >= 2);
  assert.equal(new Set(lanes.map(([region]) => region)).size, lanes.length);
  for (const [region, title, context, slug] of lanes) {
    assert.ok(region && title && context.length >= 10);
    assert.ok(springUnit.eventIds.includes('event-' + slug), slug);
  }
}
for (const [unitId, snapshots, years] of [
  ['chu', chuSnapshots, ['前209年','前208年','约前207年','前206年春','前206年秋','前205年','约前204年','前203年','前202年']],
  ['states', statesSnapshots, ['前453年','前403年','前356年','前316年','前284年','前260年','前257年','前221年']],
  ['han', hanSnapshots, ['前180年','前154年','前127年','前81年','前60年','23年','91年','159年','184年']],
]) {
  const unit = UNITS.find(item => item.id === unitId);
  assert.deepEqual(snapshots.map(snapshot => snapshot.year), years);
  for (const snapshot of snapshots) {
    assert.ok(snapshot.note.length > 10 && snapshot.lanes.length >= 2);
    assert.equal(new Set(snapshot.lanes.map(lane => lane[0])).size, snapshot.lanes.length);
    for (const [region, title, detail, slug] of snapshot.lanes) {
      assert.ok(region && title && detail && unit.eventIds.includes('event-' + slug));
      exists(slug, 'event');
    }
  }
}
const divisionUnit = UNITS.find(u => u.id === 'division');
assert.deepEqual(divisionSnapshots.map(s => Number.parseInt(s.year)), [304,318,376,383,439,535,557,577,589]);
for (const s of divisionSnapshots) {
  assert.ok(s.note.length > 10 && s.lanes.length >= 2);
  assert.equal(new Set(s.lanes.map(lane => lane[0])).size, s.lanes.length);
  for (const [region, title, detail, target] of s.lanes) {
    assert.ok(region && title && detail && divisionUnit.eventIds.includes('event-' + target));
    exists(target, 'event');
  }
}
const songUnit = UNITS.find(u => u.id === 'song');
assert.deepEqual(songSnapshots.map(s => Number.parseInt(s.year)), [907,923,938,958,979,1005,1044,1125,1127,1142,1164,1234,1271,1276,1279]);
for (const snapshot of songSnapshots) {
  assert.ok(snapshot.note.length > 10 && snapshot.lanes.length >= 2);
  assert.equal(new Set(snapshot.lanes.map(lane => lane[0])).size, snapshot.lanes.length);
  for (const [region, title, detail, target] of snapshot.lanes) {
    assert.ok(region && title && detail && songUnit.eventIds.includes('event-' + target));
    exists(target, 'event');
  }
}
const empireUnit = UNITS.find(u => u.id === 'empire');
assert.deepEqual(empireSnapshots.map(s => Number.parseInt(s.year)), [1271,1355,1363,1368,1449,1616,1636,1644,1646,1662,1674,1683,1755]);
for (const snapshot of empireSnapshots) {
  assert.ok(snapshot.note.length > 10 && snapshot.lanes.length >= 2);
  assert.equal(new Set(snapshot.lanes.map(lane => lane[0])).size, snapshot.lanes.length);
  for (const [region, title, detail, target] of snapshot.lanes) {
    assert.ok(region && title && detail && empireUnit.eventIds.includes('event-' + target));
    exists(target, 'event');
  }
}
const qingUnit = UNITS.find(u => u.id === 'qing');
assert.deepEqual(lateQingSnapshots.map(s => Number.parseInt(s.year)), [1842,1858,1861,1877,1885,1895,1900,1905,1911,1912]);
for (const snapshot of lateQingSnapshots) {
  assert.ok(snapshot.note.length > 10 && snapshot.lanes.length >= 2);
  assert.equal(new Set(snapshot.lanes.map(lane => lane[0])).size, snapshot.lanes.length);
  for (const [region, title, detail, target] of snapshot.lanes) {
    assert.ok(region && title && detail && qingUnit.eventIds.includes('event-' + target));
    exists(target, 'event');
  }
}
const modernUnit = UNITS.find(u => u.id === 'modern');
assert.deepEqual(republicSnapshots.map(s => Number.parseInt(s.year)), [1913,1919,1924,1927,1931,1937,1938,1945,1949]);
for (const snapshot of republicSnapshots) {
  assert.ok(snapshot.note.length > 10 && snapshot.lanes.length >= 2);
  assert.equal(new Set(snapshot.lanes.map(lane => lane[0])).size, snapshot.lanes.length);
  for (const [region,title,detail,target] of snapshot.lanes) {
    assert.ok(region && title && detail && modernUnit.eventIds.includes('event-' + target));
    exists(target,'event');
  }
}
for (const [slug, study] of Object.entries(topicStudies)) {
  exists(slug, 'event');
  assert.ok(study.focus, slug + ' missing reading destination');
  {
    const answers = eventArticles[slug].sections.filter(s => s.title === study.focus);
    assert.equal(answers.length, 1, 'Reading question must point to one answer in ' + slug);
  }
  assert.ok(study.turn.length > 45 && study.impact.length > 45);
  const e = findLibraryItem('event-' + slug);
  assert.ok(e.background && e.course.length >= 2 && e.outcome, 'Incomplete event ' + slug);
  assert.ok((e.sourceIds.length || e.chapterIds.length) > 0, 'No reference ' + slug);
}
for (const [slug, biography] of Object.entries(topicProfiles)) {
  exists(slug, 'person');
  assert.equal(biography.length, 3);
  assert.deepEqual(
    findLibraryItem('person-' + slug).biography,
    biography,
    'Expanded biography not connected to reader',
  );
}
for (const item of [
  ...Object.keys(topicStudies).map((x) => findLibraryItem('event-' + x)),
  ...Object.keys(topicProfiles).map((x) => findLibraryItem('person-' + x)),
]) {
  for (const id of item.sourceIds ?? [])
    assert.ok(
      HISTORY_SOURCES.some((s) => s.id === id),
      'Unknown reference ' + id,
    );
}
for (const [id, rows] of Object.entries(mapLabels)) {
  assert.equal(new Set(rows.map((r) => r[0])).size, rows.length);
  for (const [zh, en, x, y] of rows) {
    assert.ok(zh && en);
    assert.ok(x >= 0 && x <= 100 && y >= 0 && y <= 100, id + ' has off-image label');
  }
}
assert.ok(topicCoordinates.origins['骊山'][0] > topicCoordinates.origins['镐京'][0]);
assert.ok(topicCoordinates.three['官渡'][0] > topicCoordinates.three['许县'][0]);
assert.ok(mapLabels['660'].some(([s]) => s.includes('北庭') && s.includes('702')));
assert.ok(mapLabels['660'].some(([s]) => s.includes('安东') && s.includes('668')));
console.log(
  'Verified 11 topics, ' +
    frames +
    ' map periods, ' +
    locations +
    ' event-place links, ' +
    Object.keys(topicStudies).length +
    ' studies, ' +
    Object.keys(topicProfiles).length +
    ' expanded biographies, ' +
    Object.values(topicTerms).flat().length +
    ' terms, ' +
    Object.values(mapLabels).flat().length +
    ' Chinese map labels',
);
const { springEntries, byYear, springPerson, springSlug, volumeId } = require('../src/data/spring/index.ts');
const { portraits } = require('../src/data/spring/portraits.ts');
const states = require('../src/data/spring/states.json');
const stories = require('../src/data/spring/stories.json');
const spring = UNITS.find((u) => u.id === 'spring');
const codes = new Set(states.map((s) => s.code));
const people = new Set(springEntries.flatMap((e) => e.cast));
const keys = new Set(springEntries.map((e) => e.key));
assert.equal(spring.stages.length, 15);
assert.deepEqual(
  spring.eventIds,
  springEntries.map((e) => e.id),
);
assert.equal(keys.size, springEntries.length);
assert.equal(codes.size, states.length);
assert.equal(stories.length, new Set(stories.map((s) => s.title)).size);
for (const s of stories) assert.ok(keys.has(s.key) && s.source && s.body.length > 35, s.title);
for (const s of states) {
  assert.ok(
    byYear.some((e) => e.countries.includes(s.code)),
    s.code,
  );
  assert.ok(
    [...s.neighbors].every((code) => codes.has(code)),
    s.code,
  );
  assert.ok(
    s.cast.every((n) => people.has(n)),
    s.code,
  );
  assert.equal(findLibraryItem(volumeId(s.volume)).type, 'chapter');
}
assert.equal(portraits.晋文公.length, 10);
assert.ok(portraits.晋文公.every((part) => part.includes('｜') && part.length > 200));
for (const [name, bio] of Object.entries(portraits)) {
  assert.ok(people.has(name), name);
  assert.deepEqual(findLibraryItem('person-' + springPerson(name)).biography, bio, name);
}
for (const e of springEntries) {
  assert.ok(e.reference && e.steps.length === 2 && e.steps.join('').length > 30, e.key);
  assert.ok(
    [...e.countries].every((code) => codes.has(code)),
    e.key,
  );
  if (/^前\d+年$/.test(e.date)) assert.equal(e.date, '前' + e.year + '年');
  for (const n of e.cast) {
    const p = findLibraryItem('person-' + springPerson(n));
    assert.ok(p.name === n && p.eventIds.includes(e.id), n);
  }
  assert.ok(e.citation || (e.zuo && e.excerpt?.length === 2), e.key + ' lacks original text');
  if (e.reference.startsWith('左传')) assert.match(e.zuo, /春秋左氏傳\/.公#.公.*年$/);
  if (e.citation) {
    const volume = findLibraryItem(volumeId(e.citation.volume));
    assert.equal(volume.classicalBlocks.filter((b) => b.text.includes(e.citation.phrase)).length, 1, e.key);
    assert.ok(findLibraryItem(e.id).chapterIds.includes(volume.id));
  }
}
for (const [k, y] of Object.entries({
  jinwen: 632,
  bi: 597,
  mibing: 546,
  'wu-yue': 473,
  'three-jins': 403,
  tian: 386,
  jinf: 376,
}))
  assert.equal(springEntries.find((e) => e.id === 'event-' + springSlug(k)).year, y);
const { ERAS_WITH_STORIES } = require('../src/data/encounters.ts');
assert.deepEqual(
  ERAS_WITH_STORIES.flatMap((era) => era.milestones.map((m) => m.eventId)).filter((id) =>
    spring.eventIds.includes(id),
  ),
  byYear.map((e) => e.id),
);
console.log(
  'Spring and Autumn:',
  springEntries.length,
  'events,',
  people.size,
  'people,',
  Object.keys(portraits).length,
  'portraits,',
  states.length,
  'archives,',
  stories.length,
  'stories,',
  springEntries.filter((e) => e.citation).length,
  'source links.',
);
