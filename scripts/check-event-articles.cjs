const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');

require.extensions['.ts'] = (module, filename) => {
  const compiled = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    fileName: filename,
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  });
  module._compile(compiled.outputText, filename);
};

const { EVENTS, findLibraryItem } = require('../src/data/shiji.ts');
const { UNITS } = require('../src/data/units.ts');
const { eventYears } = require('../src/data/eventYears.ts');
const { anshiMilestones } = require('../src/data/tangReading.ts');
const { eventArticles } = require('../src/data/eventArticles.ts');
const { lateTangDeepening } = require('../src/data/lateTangDeepening.ts');
const {allEraDrafts,periodUnit}=require('../src/data/eraExpansion.ts');
const expandedIds=new Set(allEraDrafts.map(d=>'event-'+d.id));
const additionsFor=topic=>allEraDrafts.filter(d=>periodUnit[d.period]===topic).length;
const { statesEntries, hanEntries, chuEntries } = require('../src/data/ancientEntries.ts');
const { chuPeople } = require('../src/data/chuPeople.ts');
const { ancientPeople } = require('../src/data/ancientPeople.ts');
const { topicStudies } = require('../src/data/topics/studies.ts');
const { topicFrames } = require('../src/data/topics/atlas.ts');
for (const [id, entries] of [['states', statesEntries], ['han', hanEntries], ['chu', chuEntries]]) {
  const unit = UNITS.find(unit => unit.id === id);
  const legacyIds=entries.map(entry=>'event-'+entry.id);
  if(id==='states') {
    const ids=unit.eventIds.filter(key=>!key.startsWith('event-ws-')&&!expandedIds.has(key));
    assert.deepEqual([...ids].sort(),[...legacyIds].sort());
  } else assert.deepEqual(unit.eventIds.filter(id => id !== 'event-zhaojun-heqin'&&!expandedIds.has(id)), legacyIds);
  const mapped = new Set(topicFrames[id].flatMap(frame => frame.spots.map(spot => spot[1])));
  for (const entry of entries) {
    const article = eventArticles[entry.id];
    const event = findLibraryItem('event-' + entry.id);
    assert.ok(event && mapped.has(entry.id), 'Missing map or event ' + entry.id);
    assert.ok(!article.outlineOnly && article.sections.length === 6 && article.chronology.length >= 7, entry.id);
    assert.ok(article.sections.flatMap(section => section.paragraphs).join('').length >= (id === 'chu' && entry.id !== 'han-founded' ? 800 : 590), entry.id);
    assert.ok(article.sections.some(section => section.title === topicStudies[entry.id].focus), entry.id);
  }
}
for (const profile of [...ancientPeople, ...chuPeople]) {
  const person = findLibraryItem('person-' + profile.id);
  assert.equal(person?.name, profile.name);
  assert.ok(person.biography.length >= 3 && person.sourceIds.length && person.eventIds.length);
  for (const event of profile.events) {
    assert.ok(findLibraryItem('event-' + event).personIds.includes(person.id), profile.id);
    if (event !== 'chu-partition') assert.ok(Object.values(eventArticles[event].milestones).includes(person.id), profile.id);
  }
}
const { earlySuiTangEntries } = require('../src/data/suitang/earlyDetails.ts');
const { earlySuiTangPeople } = require('../src/data/suitang/earlyPeople.ts');
const { earlyTangFrames, earlyTangCoordinates } = require('../src/data/suitang/earlyAtlas.ts');
const { earlyTangSnapshots } = require('../src/data/suitang/earlySnapshots.ts');
const earlyTang = UNITS.find(unit => unit.id === 'tang').stages.slice(0, 4).flatMap(stage => stage.keys);
assert.equal(earlyTang.length, 26);
assert.equal(earlySuiTangEntries.length, 24);
for (const key of earlyTang) {
  const article = eventArticles[key];
  assert.ok(!article.outlineOnly && article.sections.length >= 6 && article.chronology.length >= 7, key);
  assert.ok(article.sections.flatMap(section => section.paragraphs).join('').length >= 600, key);
  assert.ok(article.sections.some(section => section.title === topicStudies[key].focus), key);
  assert.ok(earlyTangFrames.some(frame => frame.spots.some(spot => spot[1] === key)), key);
}
for (const frame of earlyTangFrames) {
  assert.equal(new Set(frame.spots.map(spot => spot[0])).size, frame.spots.length);
  for (const [place, slug, note] of frame.spots) {
    assert.ok(earlyTangCoordinates[place]?.every(Number.isFinite) && earlyTang.includes(slug) && note.length > 10, place);
  }
}
for (const snapshot of earlyTangSnapshots) for (const [, title, detail, slug] of snapshot.lanes) {
  assert.ok(title && detail && earlyTang.includes(slug), snapshot.year);
}
for (const profile of earlySuiTangPeople) {
  const person = findLibraryItem('person-' + profile.id);
  assert.ok(person?.biography.length >= 3 && person.sourceIds.length && person.eventIds.length, profile.id);
  for (const slug of profile.events) {
    assert.ok(findLibraryItem('event-' + slug).personIds.includes(person.id), profile.id);
    assert.ok(Object.values(eventArticles[slug].milestones).includes(person.id), profile.id);
  }
}
const { midTangEntries } = require('../src/data/suitang/midDetails.ts');
const { midTangPeople } = require('../src/data/suitang/midPeople.ts');
const { midTangFrames, midTangCoordinates } = require('../src/data/suitang/midAtlas.ts');
const { midTangSnapshots } = require('../src/data/suitang/midSnapshots.ts');
const midTang = UNITS.find(unit => unit.id === 'tang').stages.slice(4, 7).flatMap(stage => stage.keys);
assert.deepEqual(midTangEntries.map(entry => entry.id), midTang);
assert.equal(midTang.length, 18);
for (const key of midTang) {
  const article = eventArticles[key];
  assert.ok(!article.outlineOnly && article.sections.length === 6 && article.chronology.length >= 7, key);
  assert.ok(article.sections.flatMap(section => section.paragraphs).join('').length >= 600, key);
  assert.ok(article.sections.some(section => section.title === topicStudies[key].focus), key);
  assert.ok(midTangFrames.some(frame => frame.spots.some(spot => spot[1] === key)), key);
}
for (const frame of midTangFrames) {
  assert.equal(new Set(frame.spots.map(spot => spot[0])).size, frame.spots.length);
  for (const [place, slug, note] of frame.spots) {
    assert.ok(midTangCoordinates[place]?.every(Number.isFinite) && midTang.includes(slug) && note.length > 10, place);
  }
}
for (const snapshot of midTangSnapshots) for (const [, title, detail, slug] of snapshot.lanes) {
  assert.ok(title && detail && midTang.includes(slug), snapshot.year);
}
for (const profile of midTangPeople) {
  const person = findLibraryItem('person-' + profile.id);
  assert.ok(person?.biography.length >= 3 && person.sourceIds.length && person.eventIds.length, profile.id);
  assert.equal(person.name, profile.name);
  for (const slug of profile.events) {
    assert.ok(findLibraryItem('event-' + slug).personIds.includes(person.id), profile.id);
    assert.ok(Object.values(eventArticles[slug].milestones).includes(person.id), profile.id);
  }
}
const { warTangEntries } = require('../src/data/suitang/details.ts');
const { warPeople } = require('../src/data/suitang/warPeople.ts');
const { warTangFrames, warTangCoordinates } = require('../src/data/suitang/warAtlas.ts');
const { warTangSnapshots } = require('../src/data/suitang/warSnapshots.ts');
const warTang = UNITS.find(unit => unit.id === 'tang').stages.slice(7, 9).flatMap(stage => stage.keys);
assert.equal(warTang.length, 12);
assert.deepEqual(warTangEntries.map(entry => entry.id), warTang.slice(1));
for (const key of warTang) {
  const article = eventArticles[key];
  assert.ok(!article.outlineOnly && article.sections.length >= 6 && article.chronology.length >= 7, key);
  assert.ok(article.sections.flatMap(section => section.paragraphs).join('').length >= 630, key);
  assert.ok(article.sections.some(section => section.title === topicStudies[key].focus), key);
  assert.ok(warTangFrames.some(frame => frame.spots.some(spot => spot[1] === key)), key);
}
for (const frame of warTangFrames) {
  assert.equal(new Set(frame.spots.map(spot => spot[0])).size, frame.spots.length);
  for (const [place, slug, note] of frame.spots) {
    assert.ok(warTangCoordinates[place]?.every(Number.isFinite) && warTang.includes(slug) && note.length > 10, place);
  }
}
for (const snapshot of warTangSnapshots) for (const [, title, detail, slug] of snapshot.lanes) {
  assert.ok(title && detail && warTang.includes(slug), snapshot.year);
}
for (const profile of warPeople) {
  const person = findLibraryItem('person-' + profile.id);
  assert.ok(person?.biography.length >= 3 && person.sourceIds.length && person.eventIds.length, profile.id);
  assert.equal(person.name, profile.name);
  for (const slug of profile.events) {
    assert.ok(findLibraryItem('event-' + slug).personIds.includes(person.id), profile.id);
    // The Anshi overview retains its existing 13 event nodes, with people linked in its cast.
    if (slug !== 'anshi-rebellion') assert.ok(Object.values(eventArticles[slug].milestones).includes(person.id), profile.id);
  }
}
const { finalTangEntries } = require('../src/data/suitang/details.ts');
const { lateTangPeople } = require('../src/data/suitang/latePeople.ts');
const { lateTangFrames, lateTangCoordinates } = require('../src/data/suitang/lateAtlas.ts');
const { lateTangSnapshots } = require('../src/data/suitang/lateSnapshots.ts');
const tangUnit = UNITS.find(unit => unit.id === 'tang');
const finalTang = tangUnit.stages.slice(9,12).flatMap(stage => stage.keys);
assert.equal(finalTang.length, 19);
assert.deepEqual(finalTangEntries.map(entry => entry.id), finalTang.slice(0, -1));
assert.equal(tangUnit.eventIds.length, 75+additionsFor("tang"));
for (const key of tangUnit.stages.flatMap(stage => stage.keys).filter(key=>!expandedIds.has('event-'+key))) {
  const article = eventArticles[key];
  assert.ok(article && !article.outlineOnly, 'Incomplete Tang event ' + key);
  assert.ok(article.sections.some(section => section.title === topicStudies[key]?.focus), key);
  assert.ok(topicFrames.tang.some(frame => frame.spots.some(spot => spot[1] === key)), 'Missing Tang map ' + key);
}
for (const entry of finalTangEntries) {
  const article = eventArticles[entry.id];
  assert.ok(article.sections.length === 6 && article.chronology.length >= 7, entry.id);
  assert.ok(article.sections.flatMap(section => section.paragraphs).join('').length >= 630, entry.id);
}
for (const frame of lateTangFrames) {
  assert.equal(new Set(frame.spots.map(spot => spot[0])).size, frame.spots.length);
  for (const [place, slug, note] of frame.spots) {
    assert.ok(lateTangCoordinates[place]?.every(Number.isFinite) && finalTang.includes(slug) && note.length > 10, place);
  }
}
for (const snapshot of lateTangSnapshots) for (const [, title, detail, slug] of snapshot.lanes) {
  assert.ok(title && detail && finalTang.includes(slug), snapshot.year);
}
for (const profile of lateTangPeople) {
  const person = findLibraryItem('person-' + profile.id);
  assert.ok(person?.biography.length >= 3 && person.sourceIds.length && person.eventIds.length, profile.id);
  assert.equal(person.name, profile.name);
  for (const slug of profile.events) {
    assert.ok(findLibraryItem('event-' + slug).personIds.includes(person.id), profile.id);
    assert.ok(Object.values(eventArticles[slug].milestones).includes(person.id), profile.id);
  }
}

const { springDetailEntries, springDetailIds } = require('../src/data/spring/detailArticles.ts');
const springUnit = UNITS.find(unit => unit.id === 'spring');
const springSlugOrder = springUnit.stages.flatMap(stage => stage.keys);
const springIndexed = springDetailEntries.map(entry => entry.id);
assert.equal(springIndexed.length, springDetailIds.size, 'Duplicate full Spring article');
const originalSpringOutlines = new Set(Object.keys(require('../src/data/springOutlines.ts').springOutlines));
assert.equal(originalSpringOutlines.size, 101);
assert.deepEqual(springDetailIds, originalSpringOutlines, 'Spring article IDs do not exactly cover the 101 original outlines');
assert.equal(springSlugOrder.length, 107);
for (const key of springSlugOrder) {
  assert.ok(eventArticles[key] && !eventArticles[key].outlineOnly, 'Unfinished Spring article: ' + key);
}
assert.deepEqual(springIndexed, springSlugOrder.filter(key => springDetailIds.has(key)));
for (const id of springIndexed) {
  const article = eventArticles[id];
  assert.ok(!article.outlineOnly && article.sections.length === 6 && article.chronology.length >= 7, id);
  assert.ok(article.sections.flatMap(section => section.paragraphs).join('').length >= 600, id);
  assert.equal(article.sections.filter(section => section.title === topicStudies[id]?.focus).length, 1, id);
  assert.ok(Object.keys(article.milestones).length, 'Missing Spring participant anchor: ' + id);
  assert.ok(topicFrames.spring.some(frame => frame.spots.some(([, key]) => key === id)), 'Missing Spring map: ' + id);
}

const eventIds = new Set(EVENTS.map((item) => item.id));
const stages = UNITS.flatMap(unit => unit.stages);
const outlines = [
  ...Object.keys(require('../src/data/springOutlines.ts').springOutlines).filter(key => !springDetailIds.has(key)),
  ...Object.keys(require('../src/data/historyOutlines.ts').historyOutlines),
  ...Object.keys(require('../src/data/tangOutlines.ts').tangOutlines),
];
assert.equal(new Set(outlines).size, outlines.length, 'Duplicate outline across periods');
assert.deepEqual(new Set(Object.keys(eventArticles).filter(key => eventArticles[key].outlineOnly)), new Set(outlines));
assert.equal(Object.keys(eventArticles).length, EVENTS.length, 'Every event needs an article');
for (const event of EVENTS)
  assert.ok(eventArticles[event.id.slice(6)], `Missing article: ${event.id}`);

for (const [slug, article] of Object.entries(eventArticles)) {
  assert.ok(eventIds.has('event-' + slug), `Article has no matching event: ${slug}`);
  assert.ok(article.overview.length >= 40, `Overview is too short: ${slug}`);
  assert.ok(article.sections.length >= 3, `Article needs sections: ${slug}`);
  const paragraphs = article.sections.flatMap((section) => section.paragraphs);
  assert.ok(paragraphs.every((paragraph) => typeof paragraph === 'string' && paragraph.trim()), `Empty paragraph: ${slug}`);
  assert.ok(paragraphs.join('').length >= 400, `Article is too short: ${slug}`);
  assert.equal(paragraphs.length, new Set(paragraphs).size, `Repeated paragraph: ${slug}`);
  assert.ok(article.chronology.length >= 3, `Article needs a sequence: ${slug}`);
  assert.ok(article.sources.length > 0, `Article needs a source: ${slug}`);
  assert.ok(article.sources.every((url) => url.startsWith('https://')), `Invalid source URL: ${slug}`);
  if (article.outlineOnly) {
    const lines = article.chronology.map(([, line]) => line.trim());
    assert.equal(new Set(lines).size, lines.length, 'Repeated outline entry: ' + slug);
    for (const line of lines) {
      assert.ok(line, 'Empty outline entry: ' + slug);
      assert.ok(!paragraphs.some(p => p.includes(line.replace(/。$/, ''))), 'Copied body in outline: ' + slug);
    }
  }
  for (const [date, id] of Object.entries(article.milestones ?? {})) {
    const matches = article.chronology.filter(([label]) => label === date);
    assert.equal(matches.length, 1, 'Unresolved chronology label: ' + slug + ' ' + date);
    const target = findLibraryItem(id);
    assert.ok(target && ['person', 'event'].includes(target.type), 'Unknown chronology target ' + id);
    if (target.type === 'person') {
      assert.ok(matches[0][1].includes(target.name), 'Participant not named at ' + date);
      assert.ok(target.eventIds.includes('event-' + slug), 'Missing return path from ' + id);
    }
  }
  assert.equal(new Set(article.next.map(([, id]) => id)).size, article.next.length, 'Duplicate link: ' + slug);
  for (const [label, target] of article.next) {
    assert.ok(eventIds.has(target), `Broken next-event link: ${slug} -> ${target}`);
    assert.notEqual(target, 'event-' + slug, 'Article points to itself: ' + slug);
    if (label.startsWith('同节选读')) {
      assert.ok(stages.some(stage => stage.keys.includes(slug) && stage.keys.includes(target.slice(6))),
        `Unrelated same-stage link: ${slug} -> ${target}`);
    }
  }
}

// A reader should be able to follow each participant from the relevant episode and back.
const three = UNITS.find(unit => unit.id === 'three');
const hanProfiles = {
  'dongzhuo-crisis': ['he-jin', 'he-taihou', 'yuan-shu', 'wang-yun'],
  'emperor-xu': ['xun-yu', 'dong-cheng', 'dong-zhao'],
  'xu-tuntian': ['zao-zhi', 'ren-jun', 'han-hao'],
  guandu: ['xun-you', 'xu-you', 'ju-shou', 'tian-feng'],
  'red-cliffs': ['zhang-fei', 'zhao-yun', 'huang-gai', 'lu-su'],
  xuzhou: ['tao-qian', 'lv-bu', 'chen-gong'],
  'sun-jiangdong': ['sun-jian', 'sun-ce', 'zhang-zhao'],
  'yuan-hebei': ['yuan-tan', 'yuan-shang', 'guo-jia'],
  'jingzhou-succession': ['liu-biao', 'liu-qi', 'liu-cong'],
  yizhou: ['liu-zhang', 'pang-tong', 'zhang-song'],
  xiangshui: ['zhuge-jin'],
  jingzhou: ['cao-ren', 'xu-huang', 'mi-fang'],
};
for (const [slug, people] of Object.entries(hanProfiles)) {
  const event = findLibraryItem('event-' + slug);
  const article = eventArticles[slug];
  assert.ok(three.eventIds.includes(event.id) && three.stages.some(stage => stage.keys.includes(slug)), slug);
  assert.ok(!article.outlineOnly && article.sections.length >= 5 && article.chronology.length >= 4, slug);
  assert.ok(article.sections.flatMap(s => s.paragraphs).join('').length >= 1000, slug);
  for (const key of people) {
    const person = findLibraryItem('person-' + key);
    assert.ok(person?.type === 'person' && person.biography.length >= 4 && person.sourceIds?.length, key);
    assert.ok(event.personIds.includes(person.id) && person.eventIds.includes(event.id), key);
    assert.ok(Object.values(article.milestones).includes(person.id), 'Missing chronology link to ' + key);
    assert.ok(three.ties.some(([from, to]) => from === key || to === key), 'Missing relationship for ' + key);
  }
}

// Each contested transfer of territory should have a chronological route forward.
for (const [from, to] of [
  ['guandu', 'yuan-hebei'], ['yuan-hebei', 'jingzhou-succession'], ['jingzhou-succession', 'red-cliffs'],
  ['red-cliffs', 'yizhou'], ['yizhou', 'xiangshui'], ['xiangshui', 'jingzhou'], ['jingzhou', 'yiling'],
]) {
  assert.ok(eventArticles[from].next.some(([, id]) => id === 'event-' + to), from + ' -> ' + to);
}

// All of the new Three Kingdoms events must be connected to their biographies,
// guide questions and at least one related event on the city map.
const { threeLaterEntries } = require('../src/data/threeLater.ts');
const { threeLaterPeople } = require('../src/data/threeLaterPeople.ts');

for (const entry of threeLaterEntries) {
  const e = findLibraryItem('event-' + entry.id);
  const a = eventArticles[entry.id];
  assert.ok(three.eventIds.includes(e.id) && three.stages.some(stage => stage.keys.includes(entry.id)), entry.id);
  assert.ok(a.sections.length >= 5 && a.chronology.length >= 8, entry.id);
  assert.ok(a.sections.flatMap(s => s.paragraphs).join('').length >= 900, entry.id);
  assert.equal(a.sections.filter(s => s.title === entry.study.focus).length, 1, entry.id);
  assert.ok(topicFrames.three.some(f => f.spots.some(([, id]) => id === entry.id)), entry.id);
}
for (const profile of threeLaterPeople) {
  const p = findLibraryItem('person-' + profile.id);
  assert.equal(p.name, profile.name);
  assert.deepEqual(p.biography, profile.biography, 'Wrong person for ' + profile.id);
  assert.ok(p.biography.length >= 4 && p.sourceIds.length);
  assert.ok(profile.events.some(id => Object.values(eventArticles[id]?.milestones ?? {}).includes(p.id)), 'No dated link to ' + profile.id);
  assert.ok(profile.events.every(id => findLibraryItem('event-' + id).personIds.includes(p.id)), profile.id);
  assert.ok(three.ties.some(([a, b]) => a === profile.id || b === profile.id), profile.id);
}
assert.equal(findLibraryItem('person-shu-li-yan').name, '李严');
assert.equal(findLibraryItem('person-li-yan').era, '唐');

const { divisionEntries } = require('../src/data/divisionEntries.ts');
const { divisionPeople } = require('../src/data/divisionPeople.ts');
const division = UNITS.find(unit => unit.id === 'division');
for (const entry of divisionEntries) {
  const e = findLibraryItem('event-' + entry.id);
  const a = eventArticles[entry.id];
  assert.ok(division.eventIds.includes(e.id) && division.stages.some(stage => stage.keys.includes(entry.id)), entry.id);
  assert.ok(!a.outlineOnly && a.sections.length >= 6 && a.chronology.length >= 8, entry.id);
  assert.ok(a.sections.flatMap(s => s.paragraphs).join('').length >= 900, entry.id);
  assert.equal(a.sections.filter(s => s.title === entry.study.focus).length, 1, entry.id);
}
for (const profile of divisionPeople) {
  const p = findLibraryItem('person-' + profile.id);
  assert.equal(p?.name, profile.name, profile.id);
  assert.deepEqual(p.biography, profile.biography, 'Wrong person for ' + profile.id);
  assert.ok(p.biography.length >= 4 && p.sourceIds.length, profile.id);
  assert.ok(profile.events.some(id => Object.values(eventArticles[id]?.milestones ?? {}).includes(p.id)), profile.id);
  assert.ok(profile.events.every(id => findLibraryItem('event-' + id).personIds.includes(p.id)), profile.id);
}
assert.notEqual(findLibraryItem('person-liu-cong-zhao').id, findLibraryItem('person-liu-cong').id);
assert.equal(findLibraryItem('person-fu-jian-founder').name, '苻健');
assert.equal(findLibraryItem('person-fujian').name, '苻坚');

const { songEntries } = require('../src/data/songEntries.ts');
const { songPeople } = require('../src/data/songPeople.ts');
const song = UNITS.find(unit => unit.id === 'song');
for (const entry of songEntries) {
  const event = findLibraryItem('event-' + entry.id);
  const article = eventArticles[entry.id];
  assert.ok(song.eventIds.includes(event.id) && song.stages.some(stage => stage.keys.includes(entry.id)), entry.id);
  assert.ok(!article.outlineOnly && article.sections.length >= 6 && article.chronology.length >= 8, entry.id);
  assert.ok(article.sections.flatMap(section => section.paragraphs).join('').length >= 900, entry.id);
  assert.equal(article.sections.filter(section => section.title === entry.study.focus).length, 1, entry.id);
  assert.ok(topicFrames.song.some(frame => frame.spots.some(([, id]) => id === entry.id)), entry.id);
}
for (const profile of songPeople) {
  const p = findLibraryItem('person-' + profile.id);
  assert.equal(p?.name, profile.name, profile.id);
  if (['meng-chang','yeli-renrong'].includes(profile.id)) assert.deepEqual(p.biography.slice(0,profile.biography.length),profile.biography,profile.id);
  else assert.deepEqual(p.biography, profile.biography, profile.id);
  assert.ok(p.biography.length >= 4 && p.sourceIds.length, profile.id);
  assert.ok(profile.events.some(id => Object.values(eventArticles[id]?.milestones ?? {}).includes(p.id)), profile.id);
  assert.ok(profile.events.every(id => findLibraryItem('event-' + id).personIds.includes(p.id)), profile.id);
  assert.ok(song.ties.some(([a,b]) => a === profile.id || b === profile.id), profile.id);
}
assert.equal(findLibraryItem('person-li-yu-nantang').name, '李煜');
assert.notEqual(findLibraryItem('person-li-yu-nantang').id, findLibraryItem('person-li-yu').id);

const { empireEntries } = require('../src/data/empireEntries.ts');
const { empirePeople } = require('../src/data/empirePeople.ts');
const empire = UNITS.find(unit => unit.id === 'empire');
for (const entry of empireEntries) {
  const event = findLibraryItem('event-' + entry.id);
  const article = eventArticles[entry.id];
  assert.ok(empire.eventIds.includes(event.id) && empire.stages.some(stage => stage.keys.includes(entry.id)), entry.id);
  assert.ok(!article.outlineOnly && article.sections.length >= 6 && article.chronology.length >= 8, entry.id);
  assert.ok(article.sections.flatMap(section => section.paragraphs).join('').length >= 900, entry.id);
  assert.equal(article.sections.filter(section => section.title === entry.study.focus).length, 1, entry.id);
  assert.ok(topicFrames.empire.some(frame => frame.spots.some(([, id]) => id === entry.id)), entry.id);
}
for (const profile of empirePeople) {
  const p = findLibraryItem('person-' + profile.id);
  assert.equal(p?.name, profile.name, profile.id);
  assert.deepEqual(p.biography, profile.biography, profile.id);
  assert.ok(p.biography.length >= 4 && p.sourceIds.length, profile.id);
  assert.ok(profile.events.some(id => Object.values(eventArticles[id]?.milestones ?? {}).includes(p.id)), profile.id);
  assert.ok(profile.events.every(id => findLibraryItem('event-' + id).personIds.includes(p.id)), profile.id);
  assert.ok(empire.ties.some(([a,b]) => a === profile.id || b === profile.id), profile.id);
}
assert.equal(findLibraryItem('person-ming-yang-hao').name, '杨镐');
assert.equal(findLibraryItem('person-yang-hao').name, '秦王杨浩');

const { lateQingEntries } = require('../src/data/lateQingEntries.ts');
const { lateQingPeople } = require('../src/data/lateQingPeople.ts');
const qing = UNITS.find(unit => unit.id === 'qing');
assert.equal(qing.eventIds.length, 16+additionsFor("qing"));
for (const entry of lateQingEntries) {
  const event = findLibraryItem('event-' + entry.id);
  const article = eventArticles[entry.id];
  assert.ok(qing.eventIds.includes(event.id) && qing.stages.some(stage => stage.keys.includes(entry.id)), entry.id);
  assert.ok(!article.outlineOnly && article.sections.length >= 6 && article.chronology.length >= 8, entry.id);
  assert.ok(article.sections.flatMap(section => section.paragraphs).join('').length >= 900, entry.id);
  assert.equal(article.sections.filter(section => section.title === entry.study.focus).length, 1, entry.id);
  assert.ok(topicFrames.qing.some(frame => frame.spots.some(([, id]) => id === entry.id)), entry.id);
  const years = article.chronology.map(([date]) => Number.parseInt(date, 10));
  assert.ok(years.every(Number.isFinite), entry.id);
  assert.deepEqual(years, [...years].sort((a,b) => a-b), entry.id + ' chronological order');
}
for (const profile of lateQingPeople) {
  const p = findLibraryItem('person-' + profile.id);
  assert.equal(p?.name, profile.name, profile.id);
  assert.deepEqual(p.biography, profile.biography, profile.id);
  assert.ok(p.biography.length >= 4 && p.sourceIds.length, profile.id);
  assert.ok(profile.events.some(id => Object.values(eventArticles[id]?.milestones ?? {}).includes(p.id)), profile.id);
  assert.ok(profile.events.every(id => findLibraryItem('event-' + id).personIds.includes(p.id)), profile.id);
  assert.ok(qing.ties.some(([a,b]) => a === profile.id || b === profile.id), profile.id);
}
assert.equal(findLibraryItem('person-sun-wu-revolution').name, '孙武');
assert.equal(findLibraryItem('person-sunwu').name, '孙武');

const { republicEntries } = require('../src/data/republicEntries.ts');
const { republicPeople } = require('../src/data/republicPeople.ts');
const modernUnit = UNITS.find(u => u.id === 'modern');
assert.equal(modernUnit.eventIds.length, 17+additionsFor("modern"));
for (const entry of republicEntries) {
  const article = eventArticles[entry.id];
  assert.ok(modernUnit.eventIds.includes('event-' + entry.id), entry.id);
  assert.equal(article.sections.length, 6, entry.id);
  assert.ok(article.chronology.length >= 8 && article.sections.flatMap(s => s.paragraphs).join('').length >= 900, entry.id);
  assert.equal(article.sections.filter(section => section.title === entry.study.focus).length, 1, entry.id);
  assert.ok(topicFrames.modern.some(frame => frame.spots.some(([, id]) => id === entry.id)), entry.id);
  const years = article.chronology.map(([date]) => Number.parseInt(date,10));
  assert.deepEqual(years, [...years].sort((a,b)=>a-b), entry.id);
}
for (const profile of republicPeople) {
  const p = findLibraryItem('person-' + profile.id);
  assert.equal(p?.name,profile.name,profile.id);
  assert.deepEqual(p.biography,profile.biography,profile.id);
  assert.ok(p.sourceIds.length && p.biography.length === 4, profile.id);
  assert.ok(profile.events.some(id => Object.values(eventArticles[id]?.milestones ?? {}).includes(p.id)), profile.id);
  assert.ok(profile.events.every(id => findLibraryItem('event-' + id).personIds.includes(p.id)), profile.id);
  assert.ok(modernUnit.ties.some(([a,b]) => a === profile.id || b === profile.id), profile.id);
}

// The two recoveries of Luoyang must not collapse into a single endpoint.
assert.deepEqual(eventArticles['anshi-rebellion'].milestones, anshiMilestones);
assert.equal(eventArticles['yellow-turban'].milestones['三月'], 'person-han-lu-zhi');
assert.equal(eventArticles['yellow-turban'].milestones['五月'], 'person-huangfu-song');
assert.equal(eventArticles['yellow-turban'].milestones['十一月'], 'person-zhu-jun');
const timeline = eventArticles['anshi-rebellion'].chronology;
const years = timeline.map(([date]) => Number.parseInt(date, 10));
assert.deepEqual([...new Set(years)], [755, 756, 757, 758, 759, 760, 761, 762, 763]);
assert.deepEqual(years, [...years].sort((a, b) => a - b), 'Anshi sequence must be chronological');
assert.ok(timeline.length >= 13);
const milestoneTargets = new Set(Object.values(anshiMilestones));
assert.equal(milestoneTargets.size, Object.keys(anshiMilestones).length);
for (const key of ['mawei', 'lingwu', 'capitals', 'shi-return', 'end-rebellion', 'hebei'])
  assert.ok(milestoneTargets.has('event-' + key), 'Missing Anshi event: ' + key);
for (const [date, target] of Object.entries(anshiMilestones)) {
  assert.equal(timeline.filter(([label]) => label === date).length, 1, 'Unresolved milestone: ' + date);
  assert.ok(eventIds.has(target), 'Missing milestone target: ' + target);
  const [first, last] = eventYears(findLibraryItem(target).date);
  const year = Number.parseInt(date, 10);
  assert.ok(year >= first && year <= last, 'Milestone date does not match event: ' + target);
}
for (const id of ['person-li-bai', 'person-du-fu']) {
  assert.ok(findLibraryItem('event-anshi-rebellion').personIds.includes(id));
  assert.ok(findLibraryItem(id).eventIds.includes('event-anshi-rebellion'));
}
for (const key of ['poets', 'frontier'])
  assert.ok(eventArticles[key].next.some(([, id]) => id === 'event-anshi-rebellion'), key);
console.log('Verified outlines:', outlines.length, 'Anshi timeline:', timeline.length, 'links:', milestoneTargets.size);
assert.equal(Object.keys(lateTangDeepening).length, 15, 'Late Tang deepening should cover the full sequence');
for (const [slug, note] of Object.entries(lateTangDeepening)) {
  assert.ok(eventArticles[slug], `Deepening has no matching article: ${slug}`);
  assert.ok(Object.values(note).every((text) => typeof text === 'string' && text.length >= 50), `Deepening is too brief: ${slug}`);
  const length = eventArticles[slug].sections.flatMap((section) => section.paragraphs).join('').length;
  assert.ok(length >= 500, `Late Tang article needs more depth: ${slug}`);
}
console.log('Verified event articles:', Object.keys(eventArticles).length);

const {supplementalEvents,supplementalSources,supplementalPeople}=require('../src/data/supplementalEvents.ts');
assert.equal(supplementalEvents.length,4);
for(const e of supplementalEvents) {
 const article=eventArticles[e.id.slice(6)];
 assert.ok(article.sections.length===6 && article.chronology.length>=6,e.id);
 assert.ok(e.sourceIds.every(id=>supplementalSources.some(s=>s.id===id && article.sources.includes(s.url))),e.id);
 assert.ok(UNITS.some(u=>u.eventIds.includes(e.id)),e.id);
 assert.ok(e.personIds.every(id=>findLibraryItem(id)?.eventIds.includes(e.id)),e.id);
}
assert.equal(supplementalPeople.length,2);
console.log('Verified supplementary historical events:',supplementalEvents.length);

const {warringStatesEntries}=require('../src/data/warringStatesDeepening.ts');
assert.equal(warringStatesEntries.length,23);
for(const entry of warringStatesEntries){
  const a=eventArticles[entry.id];
  assert.ok(a.sections.length===6 && a.chronology.length>=7,entry.id);
  assert.ok(a.sections.flatMap(section=>section.paragraphs).join('').length>=590,entry.id);
  assert.ok(a.sources.length&&topicStudies[entry.id]&&a.sections.some(s=>s.title===topicStudies[entry.id].focus),entry.id);
  assert.ok(UNITS.find(u=>u.id==='states').eventIds.includes('event-'+entry.id),entry.id);
}
console.log('Verified deepened Warring States event articles:',warringStatesEntries.length);
