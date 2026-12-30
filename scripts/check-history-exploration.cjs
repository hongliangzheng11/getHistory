const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (m, file) => m._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), {
  compilerOptions: { module: 1, target: 9, esModuleInterop: true },
}).outputText, file);

const { eventContractById } = require('../src/data/eventContract.ts');
const { topicCoordinates } = require('../src/data/topics/atlas.ts');
const { mapYears, mapsAt, mapFocus } = require('../src/data/yearAtlas.ts');
const { relationHistory } = require('../src/data/relationHistory.ts');
const { PEOPLE } = require('../src/data/shiji.ts');
const { evolutionTracks, trackReadings } = require('../src/data/evolution.ts');
const { DEFAULT_STATE, parseState } = require('../src/context/learning.ts');
const { parseLearningBackup, serializeLearningBackup, mergeLearningState } = require('../src/context/learningBackup.ts');
const { applyLearningUpdates } = require('../src/context/learningWrites.ts');

const maps = new Set();
for (const year of mapYears) {
  for (const row of mapsAt(year)) {
    assert(row.start <= year && year <= row.end);
    assert(row.frame.spots[mapFocus(row.frame, year)]);
    for (const [place, slug] of row.frame.spots) {
      assert(topicCoordinates[row.topic][place], place);
      assert(eventContractById.has('event-' + slug), slug);
    }
    maps.add(row.frame);
  }
}
for (const [year, place] of [[184,'洛阳'],[200,'官渡'],[208,'赤壁'],[220,'洛阳'],[221,'成都'],[229,'建业'],[263,'成都'],[280,'建业']]) {
  assert(mapsAt(year)[0].frame.spots.some(([name]) => name === place), String(year));
}
assert.equal(mapsAt(210).length, 0);
assert(mapsAt(756).some(row => row.frame.title.includes('肃宗')));
assert(mapsAt(763).some(row => row.frame.title.includes('吐蕃')));
const links = new Set();
for (const person of PEOPLE) {
  for (const row of relationHistory(person.id)) {
    if (!row.changes.length) continue;
    assert.equal(row.audit.disposition, 'verified');
    assert(row.audit.sources.length);
    const reverse = relationHistory(row.id).find(other => other.id === person.id);
    assert.deepEqual(reverse.changes, row.changes);
    links.add([row.id, person.id].sort().join('/'));
  }
}
assert.deepEqual(relationHistory('person-liubei').find(row => row.id === 'person-sunquan').changes.map(c => c.event.id),
  ['event-red-cliffs', 'event-xiangshui', 'event-jingzhou', 'event-yiling']);
assert(!relationHistory('person-caocao').some(row => row.id === 'person-sunquan'));
assert.equal(evolutionTracks.length, 10);
for (const track of evolutionTracks) {
  const steps = trackReadings(track);
  assert(new Set(steps.map(s => s.row.primaryPeriodId)).size > 1);
  assert(steps.every(s => s.heading && s.prompt && s.row.article.sections[s.section].paragraphs.length));
}
const a = { ...DEFAULT_STATE, notes: { 'event-red-cliffs': '本机笔记', 'year/208': '建安十三年' }, timelines: { 三国: ['event-red-cliffs'] } };
const b = { ...DEFAULT_STATE, notes: { 'event-red-cliffs': '另一份笔记', 'shiji-001#1': '第一段' }, timelines: { 三国: ['event-guandu', 'event-red-cliffs'] } };
const roundTrip = s => parseLearningBackup(serializeLearningBackup(s)).state;
assert.deepEqual(roundTrip(DEFAULT_STATE), DEFAULT_STATE);
assert.deepEqual(roundTrip(a), a);
const merged = mergeLearningState(a,b);
assert.deepEqual(roundTrip(merged), merged);
assert.deepEqual(mergeLearningState(merged,b), merged);
assert(merged.notes['event-red-cliffs'].includes('本机笔记') && merged.notes['event-red-cliffs'].includes('另一份笔记'));
assert.deepEqual(merged.timelines.三国, ['event-red-cliffs', 'event-guandu']);
assert.deepEqual(parseState(JSON.stringify(merged)), merged);
assert.throws(() => roundTrip({ ...a, notes: { 'event-red-cliffs': '' } }));
assert.throws(() => roundTrip({ ...a, timelines: { 三国: ['event-abc','event-abc'] } }));
assert.equal(applyLearningUpdates(a, [s => ({ ...s, notes: { 'event-red-cliffs': 'x'.repeat(4001) } })]).rejected, 1);
console.log('Exploration:', maps.size, 'mapped frames,', links.size, 'dated relationship pairs,', evolutionTracks.length, 'tracks. Personal backup, merge and validation passed.');
