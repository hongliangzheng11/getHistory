const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (m, file) => m._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), {
  compilerOptions: { module: 1, target: 9, esModuleInterop: true },
}).outputText, file);

const { worldAt, worldHistory } = require('../src/data/worldHistory.ts');
const { answerQuestion, verifiedCount, originalReadingTarget } = require('../src/data/answers.ts');
const { eventContracts } = require('../src/data/eventContract.ts');
const { claimReadingTarget } = require('../src/data/knowledgePathIndex.ts');
const { createPlan, planProgress } = require('../src/context/studyPlan.ts');
const { DEFAULT_STATE, recordAnswer } = require('../src/context/learning.ts');
const { serializeLearningBackup, parseLearningBackup, mergeLearningState } = require('../src/context/learningBackup.ts');
const { connectionQuestions } = require('../src/data/connectionPractice.ts');
const { topicFrames, topicCoordinates } = require('../src/data/topics/atlas.ts');
const { CHAPTERS } = require('../src/data/shiji.ts');
const { readingLinks } = require('../src/data/readingRoutes.ts');
const { articleAuditFor, contentReviews } = require('../src/data/contentAudit.ts');
const { normalizeSearch } = require('../src/data/normalize.ts');
const { passageWords, passageQuestions } = require('../src/data/passageGuide.ts');

for (const [first, second] of [['jingzhou','yiling'],['jingkang','southern-song'],['hanxin-appointed','sanqin'],['emperor-xu','xu-tuntian'],['xu-tuntian','guandu'],['wudi','han-salt-iron']]) {
  const link = readingLinks('event-' + first).find(l => l.eventId === 'event-' + second);
  const reverse = readingLinks('event-' + second).find(l => l.eventId === 'event-' + first);
  assert.deepEqual(link.claimRefs, reverse.claimRefs);
  for (const ref of link.claimRefs) assert(articleAuditFor(ref.eventId).claims.some(c => c.id === ref.claimId && c.disposition === 'verified'));
}

for (const row of worldHistory) {
  assert(row.url.startsWith('https://') && row.source && row.start <= row.end);
  assert(worldAt(row.start).includes(row) && worldAt(row.end).includes(row));
  assert(!worldAt(row.start - 1).includes(row) && !worldAt(row.end + 1).includes(row));
}
assert(worldAt(208).some(row => row.title.includes('塞维鲁')));
assert(worldAt(762).some(row => row.title.includes('巴格达')));
assert(!worldAt(763).some(row => row.title.includes('巴格达')));
assert.equal(worldAt(1).length, 0);
assert.equal(worldHistory.length, 20);
assert.equal(worldAt(0).length,0);
assert.equal(worldAt(762.5).length,0);
assert(worldAt(1868).some(row => row.title.includes('德川')) && worldAt(1868).some(row => row.title.includes('明治')));
assert(worldHistory.find(row=>row.start===751).title.includes('西法兰克'));
for (const [query, expected] of [['赤壁之战谁与刘备合作','孙权'],['安禄山何时起兵','天宝十四载'],['三家列侯是谁册命的','周威烈王']]) {
  const rows = answerQuestion(query);
  assert(rows[0].claim.claim.includes(expected));
  for (const { row, claim } of rows) {
    assert.equal(claim.disposition, 'verified');
    assert(claim.sources.length);
    assert.equal(claimReadingTarget({ eventId: row.id, claimId: claim.id }).id, row.id);
  }
}
assert.equal(answerQuestion('火星登陆第一人').length, 0);
assert.equal(answerQuestion('安禄山起兵', 'event-red-cliffs').length, 0);
assert.equal(answerQuestion('的').length, 0);
for (const query of ['为何','秦始皇是明朝皇帝吗','唐玄宗何时即位','曹操在南非什么时候当总统','孙权打过拿破仑吗','constructor']) assert.equal(answerQuestion(query).length,0,query);
assert.deepEqual(answerQuestion('三家分晋').map(r=>r.row.id),['event-sp-jinyang','event-three-jins','event-sp-jinf']);
assert.deepEqual(answerQuestion('安史之乱的经过').map(r=>r.row.id),['event-frontier','event-anshi-rebellion','event-capitals','event-end-rebellion']);
assert.deepEqual(answerQuestion('三家分晋','event-sp-jinf').map(r=>r.row.id),['event-sp-jinf']);
let exactAnchors=0;
for(const article of contentReviews.articles) for(const claim of article.claims) if(claim.disposition==='verified') for(const source of claim.sources) if(source.chapterId && source.anchor) {
  const target=originalReadingTarget(source.chapterId,source.anchor);
  assert(target,source.chapterId+' '+source.anchor);
  assert(CHAPTERS.find(c=>c.id===target.id).classicalBlocks[Number(target.block)].text.includes(source.anchor));
  exactAnchors++;
}
assert(exactAnchors>0);
assert.equal(originalReadingTarget('shiji-001','不存在的锚点'),undefined);
const passages=CHAPTERS.flatMap(chapter=>chapter.passages.map(passage=>({chapter,passage})));
for(const {chapter,passage} of passages){
  assert(passage.translation?.length && originalReadingTarget(chapter.id,passage.anchor));
}
for(const [word] of passageWords)assert(passages.some(({passage})=>normalizeSearch(passage.original).includes(normalizeSearch(word))),word);
for(const heading of Object.keys(passageQuestions)) assert(passages.some(({passage})=>passage.heading===heading),heading);
const glossCoverage=passages.filter(({passage})=>passageWords.some(([word])=>normalizeSearch(passage.original).includes(normalizeSearch(word)))).length;
assert(glossCoverage>22 && Object.keys(passageQuestions).length>6);
console.log('Original guide: '+exactAnchors+' verified source anchors, '+passages.length+' uniquely located passages, '+passageWords.length+' glossary entries in '+glossCoverage+' passages and '+Object.keys(passageQuestions).length+' reading prompts.');
assert(eventContracts.every(row => row.article.chronology.length > 1));
const mapQuestions = connectionQuestions.filter(q => q.map);
for (const q of mapQuestions) {
  const { topic, date, places } = q.map;
  const frame = topicFrames[topic].find(f => f.date === date);
  assert.equal(new Set(places).size, 3);
  for (const place of places) {
    assert(frame.spots.find(([name]) => name === place));
    assert(topicCoordinates[topic][place]);
  }
  assert(frame.spots.find(([name,slug]) => name === places[q.answer] && q.relatedId === 'event-' + slug));
}
const underStudy = { ...DEFAULT_STATE, recentItems: ['event-red-cliffs'], readItems: ['event-red-cliffs'], favorites: ['event-guandu'] };
const plan = createPlan(underStudy, 100, 7, 2, 'interest');
assert.deepEqual(plan.ids.slice(0,2), ['event-three-kingdoms-start','event-guandu']);
assert.equal(plan.ids.length, 14);
assert(!plan.ids.includes('event-red-cliffs'));
assert.equal(planProgress(plan, [], 100).today.length, 2);
assert.equal(planProgress(plan, plan.ids.slice(0,2), 100).today.length, 0);
assert.equal(planProgress(plan, [], 102).missed, 4);
assert.equal(planProgress(plan, plan.ids, 115).pending.length, 0);
let state = recordAnswer({ ...underStudy, plan }, 'three-red-cliffs', true, 100);
state = recordAnswer(state, 'three-red-cliffs', true, 101);
state = recordAnswer(state, 'three-red-cliffs', true, 104);
state = recordAnswer(state, 'three-red-cliffs', true, 111);
assert.equal(state.recall['7/three-red-cliffs'].correct, true);
state = recordAnswer(state, 'three-red-cliffs', false, 141);
assert.equal(state.recall['30/three-red-cliffs'].correct, false);
assert.deepEqual(parseLearningBackup(serializeLearningBackup(state)).state, state);
assert.deepEqual(mergeLearningState(DEFAULT_STATE, state).plan, plan);
assert.deepEqual(mergeLearningState(DEFAULT_STATE, state).recall, state.recall);
const early = recordAnswer(recordAnswer(recordAnswer(DEFAULT_STATE, 'q', true, 100), 'q', true, 106), 'q', true, 107);
assert.equal(early.recall, undefined);
assert.throws(() => serializeLearningBackup({ ...state, plan: { ...plan, daily: 0 } }));
console.log('Study passed:', worldHistory.length, 'world records,', verifiedCount, 'verified claims,', eventContracts.length, 'event sequences,', CHAPTERS.flatMap(c => c.passages).length, 'passages,', mapQuestions.length, 'map questions. Plans, delayed recall and backup passed.');
