const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (m, file) => m._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), {
  compilerOptions: { module: 1, target: 9, esModuleInterop: true },
}).outputText, file);
const { historyAt, coordinate, calendarYear, parseYear, axisWindow, datedEvents, undatedEvents, periodBands } = require('../src/data/historyAxis.ts');
const { eventContracts, eventContractById } = require('../src/data/eventContract.ts');
const { articleAuditFor } = require('../src/data/contentAudit.ts');
const { readingLinks, readingRoutes, recentContinuation } = require('../src/data/readingRoutes.ts');
const { connectionQuestions, practiceFor } = require('../src/data/connectionPractice.ts');
const { DEFAULT_STATE, recordAnswer, parseState, planReview } = require('../src/context/learning.ts');
const { progressIndex, masteryQuestionIds } = require('../src/context/progress.ts');
const { QUIZ_QUESTIONS } = require('../src/data/quiz.ts');

assert.equal(coordinate(1) - coordinate(-1), 1);
assert.equal(calendarYear(0), 1);
assert.equal(parseYear('公元前403年'), -403);
assert.equal(parseYear('0'), undefined);
assert.equal(parseYear('前3301'), undefined);
assert.equal(parseYear('1950'), undefined);
assert.equal(periodBands.length, 19);
assert.equal(datedEvents.length + undatedEvents.length, eventContracts.length);
for (const { row } of datedEvents) {
  for (const year of row.time.range) assert(historyAt(year).events.includes(row));
}
for (const row of undatedEvents) assert.equal(row.time.range, undefined);
const { timelineReadings } = require('../src/data/timelineReadings.ts');
const { ancientChapterId } = require('../src/data/ancientEntry.ts');
const { findLibraryItem } = require('../src/data/shiji.ts');
for (const year of [-207, -206]) {
  assert.deepEqual(historyAt(year).readings.map(reading => reading.id), ['qin-surrender', 'xinan', 'hongmen']);
  assert(!historyAt(year).events.some(row => ['event-entry', 'event-hongmen'].includes(row.id)));
}
assert.deepEqual(historyAt(-256).readings.map(reading => reading.id), ['zhou-256']);
assert.deepEqual(historyAt(-249).readings.map(reading => reading.id), ['zhou-249']);
assert(!historyAt(-252).readings.some(reading => reading.eventId === 'event-ws-zhou-ends'));
assert(historyAt(-91).periods.some(period => period.name.includes('高祖至武帝')));
assert(!historyAt(-91).periods.some(period => period.name === '西汉后期至东汉'));
assert(historyAt(-87).periods.some(period => period.name === '西汉后期至东汉'));
for (const reading of timelineReadings) {
  const event = eventContractById.get(reading.eventId);
  assert(event, reading.id);
  if (reading.section !== undefined) assert(event.article.sections[reading.section], reading.id);
  if (reading.source) {
    const [volume, anchor] = reading.source;
    const chapter = findLibraryItem(ancientChapterId(volume));
    assert.equal(chapter.classicalBlocks.filter(block => block.text.includes(anchor)).length, 1, reading.id);
    assert(chapter.eventIds.includes(reading.eventId), reading.id);
  }
  assert(reading.people?.every(id => findLibraryItem(id)?.type === 'person') ?? true, reading.id);
}
assert.deepEqual(historyAt(208).snapshots.map(s => s.year), ['208年']);
assert(historyAt(208).events.some(r => r.id === 'event-red-cliffs'));
assert(historyAt(229).regimes.filter(b => ['曹魏', '蜀汉', '孙吴'].includes(b.name)).length === 3);
assert(historyAt(763).events.some(r => r.id === 'event-anshi-rebellion'));
assert.equal(historyAt(764).events.some(r => r.id === 'event-anshi-rebellion'), false);
assert(axisWindow(208, 1).visible.every(d => d.row.level === 'major'));
assert(axisWindow(208, 2).visible.some(d => d.row.id === 'event-guandu'));
for (const row of eventContracts) {
  const links = readingLinks(row.id);
  assert.equal(new Set(links.map(l => l.eventId)).size, links.length);
  for (const link of links) {
    assert(eventContractById.has(link.eventId));
    for (const ref of link.claimRefs) assert(articleAuditFor(ref.eventId).claims.some(c => c.id === ref.claimId));
  }
  assert(practiceFor(row.id).length);
}
for (const [slug, before, next] of [
  ['red-cliffs', 'jingzhou-succession', 'three-kingdoms-start'],
  ['anshi-rebellion', 'frontier', 'salt'],
  ['three-jins', 'sp-jinyang', 'sp-jinf'],
  ['jingkang', 'jin-liao', 'southern-song'],
]) {
  const id = 'event-' + slug;
  const route = readingRoutes(id, [id]);
  assert.equal(route.before, 'event-' + before);
  assert.equal(route.nextId, 'event-' + next);
  assert.equal(recentContinuation([id], [id]).id, route.nextId);
  const continued = recentContinuation([id], [id, route.nextId]);
  assert(!continued || (continued.id !== id && continued.id !== route.nextId));
  assert.equal(recentContinuation([id], eventContracts.map(row=>row.id)),undefined);
}
const all = [...QUIZ_QUESTIONS, ...connectionQuestions];
assert.equal(new Set(all.map(q => q.id)).size, all.length);
for (const q of connectionQuestions) {
  assert.equal(new Set(q.options).size, 3);
  assert(q.options[q.answer] && q.explanation);
  assert(q.sourceEventIds.every(id => eventContractById.has(id)));
}
const id = 'event-red-cliffs';
const [direct] = masteryQuestionIds(id);
const [extra] = practiceFor(id);
let state = recordAnswer(recordAnswer(DEFAULT_STATE, direct, true, 100), direct, true, 101);
const status = () => progressIndex(state, 101).status(id);
assert.equal(status().mastered, false);
state = { ...state, readItems: [id] };
assert.equal(status().mastered, false);
state = recordAnswer(state, extra.id, true, 101);
assert.equal(status().mastered, true);
assert.equal(status().retained, false);
assert(planReview(state, 102, 'due').some(q => q.id === extra.id));
state = recordAnswer(state, extra.id, true, 102);
state = recordAnswer(state, direct, true, 104);
state = recordAnswer(state, direct, true, 111);
assert.equal(status().retained, false); // short repeat does not establish thirty-day recall
state = recordAnswer(state,direct,true,125);
state = recordAnswer(state,direct,true,155);
assert.equal(progressIndex(state,155).status(id).retained,true);
state = parseState(JSON.stringify(recordAnswer(state, extra.id, false, 156)));
assert.equal(status().mastered, false);
assert(planReview(state, 156, 'mistakes').some(q => q.id === extra.id));
console.log('History axis:', datedEvents.length, 'dated,', undatedEvents.length, 'undated,', connectionQuestions.length, 'additional exercises. Routes, evidence, progress and review passed.');
