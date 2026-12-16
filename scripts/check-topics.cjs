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
  assert.equal(topicFrames[u.id].length, 3, u.id + ' has incomplete map periods');
  assert.ok(topicTerms[u.id].length >= 3);
  assert.ok(u.eventIds.filter((id) => topicStudies[id.slice(6)]).length >= 3, u.id + ' lacks event studies');
  for (const f of topicFrames[u.id]) {
    frames++;
    assert.equal(new Set(f.spots.map(([p]) => p)).size, f.spots.length, 'Repeated place in ' + u.id);
    for (const [place, slug] of f.spots) {
      locations++;
      assert.ok(owned.has(slug), u.id + ' map links to an event outside its syllabus ' + slug);
      assert.ok(
        u.places.some(([n]) => n === place),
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
for (const [slug, study] of Object.entries(topicStudies)) {
  exists(slug, 'event');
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
