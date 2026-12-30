/* global __dirname */
// Directed regressions for the 2026-12-21 review findings.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'), {
  compilerOptions:{module: ts.ModuleKind.CommonJS, esModuleInterop:true,target:ts.ScriptTarget.ES2022},
}).outputText, f);
const { EVENTS, PEOPLE, CHAPTERS, findLibraryItem } = require('../src/data/shiji.ts');
const { eventArticles } = require('../src/data/eventArticles.ts');
const { topicStudies } = require('../src/data/topics/studies.ts');
const { topicFrames } = require('../src/data/topics/atlas.ts');
const { atlasSelection } = require('../src/data/topics/atlasSelection.ts');
const { readingPositions } = require('../src/data/readingPositions.ts');
const { readingResume, recentReadingResume } = require('../src/data/readingResume.ts');
const { lookup } = require('../src/data/search.ts');
const { readings } = require('../src/data/spring/zuo.ts');
const { springPerson, springSlug } = require('../src/data/spring/index.ts');
const { springPersonChronology } = require('../src/data/spring/personChronology.ts');
const { articleCitations } = require('../src/data/articleCitations.ts');
const { QUIZ_QUESTIONS, isRelatedQuestion } = require('../src/data/quiz.ts');
const { DEFAULT_STATE, recordAnswer, scopedReview, nextReviewRound } = require('../src/context/learning.ts');
const fixture = require('./fixtures/review-1221.json');

(async () => {
  const friend = findLibraryItem('person-' + springPerson('太子友'));
  assert.match(friend.summary, /被俘/);
  assert.doesNotMatch(friend.summary, /战死/);
  assert.match(friend.summary, /左传·哀公十三年/);
  const escape = findLibraryItem('event-sp-yuzi');
  assert.equal(escape.date, '前638年');
  assert.match(JSON.stringify(eventArticles['sp-return']), /前638年.*前637年/);
  assert.equal((await lookup('不改该事件')).length, 0);
  assert.equal((await lookup('年次按事件标注')).length, 0);
  const maps = [['states','sp-jinf','前403—前376年'],['spring','qihuan','前681—前651年']];
  for (const [unit,key,date] of maps) {
    const event = findLibraryItem('event-' + key);
    const selection = atlasSelection(unit, topicFrames[unit], key, event.date);
    assert.equal(topicFrames[unit][selection.index].date,date);
    assert.equal(topicFrames[unit][selection.index].spots[selection.pin][1], key);
  }
  assert.equal(readingPositions({'shiji-014':210},{}).positions['shiji-014'],210);
  assert.deepEqual(readingPositions({'shiji-014':999,'shiji-015':1},{}).adjustedPositions,['shiji-014']);
  const comparatives = [['sp-zhuan',/余眛之子/,/诸樊之子/],['two-saints',/674年/,/690年/],['treaty',/长安.*逻些/,/碑.*汉、藏/],['republic-start',/1月1日/,/2月12日/,/3月10日/],['huichang',/土地/,/户籍/,/宗教|信众/]];
  for(const [id,...patterns] of comparatives){
    const section=eventArticles[id].sections.find(s=>s.title===topicStudies[id].focus);
    assert.ok(section);
    for(const pattern of patterns) assert.match(section.paragraphs.join(''),pattern);
  }
  let excerpts = 0;
  for (const [key,pair] of Object.entries(readings)) {
    for (const [i,query] of pair.entries()) {
      const target = (await lookup(query)).find(h=>h.item.id==='event-'+springSlug(key))?.target;
      assert.equal(target?.excerpt, i===0?'original':'translation', key);
      excerpts++;
    }
  }
  assert.equal((await lookup('一鼓作气，再而衰，三而竭')).find(h=>h.item.id==='event-sp-changshao')?.target.excerpt,'original');
  let verifiedPeople = 0;
  for (const example of fixture.people) {
    const p = findLibraryItem(example.id);
    assert.ok(p?.type==='person',example.id);
    const works=springPersonChronology(p);
    if(example.event){
      const work=works.find(w=>w.entry.id===example.event);
      assert.ok(work && work.node!==undefined, example.name+' '+example.event);
      const article=eventArticles[example.event.slice(6)];
      assert.equal(article.milestones[article.chronology[work.node][0]],p.id);
      verifiedPeople++;
    } else if (['季文子','孟献子'].includes(example.name)) {
      assert.ok(works.some(w=>w.text===undefined),example.name);
    } else {
      assert.ok(works.some(w=>w.node!==undefined),example.name);
    }
  }
  for(const {event,volume} of fixture.citations){
    const article=findLibraryItem(event);
    const expected=CHAPTERS.find(c=>Number(c.number)===volume).id;
    const citation=articleCitations(article).find(c=>c.chapterId===expected);
    assert.ok(citation && ['直达原典','比较引用'].includes(citation.kind), event+' '+volume);
  }
  for(const event of EVENTS) articleCitations(event);
  const tian = scopedReview(DEFAULT_STATE,100,'recommended','event-sp-tian','spring');
  assert.ok(tian.questions.length>=3);
  assert.ok(tian.questions.every(q=>isRelatedQuestion(q,'event-sp-tian')));
  const pilot=QUIZ_QUESTIONS.filter(q=>q.id.startsWith('spring-')&&q.anchor);
  assert.equal(pilot.length,9);
  for(const q of pilot) assert.ok(eventArticles[q.relatedId.slice(6)].sections.some(s=>s.title===q.anchor),q.id);
  let repeats=0, fresh=0;
  for(const name of fixture.sample){
    const p=PEOPLE.find(p=>p.name===name || p.aliases?.includes(name));
    assert.ok(p,name);
    const first=scopedReview(DEFAULT_STATE,100,'recommended',p.id).questions.slice(0,3);
    assert.ok(first.length,name);
    const answered=first.reduce((state,q)=>recordAnswer(state,q.id,true,100),DEFAULT_STATE);
    const next=nextReviewRound(scopedReview(answered,100,'recommended',p.id).questions,first);
    if(next.repeated){repeats++;assert.ok(next.questions.every(q=>first.some(f=>f.id===q.id)));}
    else {fresh++;assert.ok(next.questions.every(q=>!first.some(f=>f.id===q.id)));}
    const due=scopedReview(answered,101,'due',p.id).questions;
    assert.ok(due.length);
  }
  const one = EVENTS.find(e=>QUIZ_QUESTIONS.filter(q=>isRelatedQuestion(q,e.id)).length===1);
  const tooMany = PEOPLE.find(p=>QUIZ_QUESTIONS.filter(q=>isRelatedQuestion(q,p.id)).length>3);
  assert.ok(EVENTS.every(e=>QUIZ_QUESTIONS.some(q=>isRelatedQuestion(q,e.id))));
  assert.equal(scopedReview(DEFAULT_STATE,100,'recommended',one.id).questions.length,1);
  assert.equal(scopedReview(DEFAULT_STATE,100,'recommended','event-no-such-id').scope,'none');
  const firstMany=scopedReview(DEFAULT_STATE,100,'recommended',tooMany.id).questions.slice(0,3);
  const correctMany=firstMany.reduce((state,q)=>recordAnswer(state,q.id,true,100),DEFAULT_STATE);
  const freshMany=nextReviewRound(scopedReview(correctMany,100,'recommended',tooMany.id).questions,firstMany);
  assert.ok(!freshMany.repeated && freshMany.questions.every(q=>!firstMany.some(f=>q.id===f.id)));
  const wrong=recordAnswer(DEFAULT_STATE,firstMany[0].id,false,100);
  assert.equal(scopedReview(wrong,100,'mistakes',tooMany.id).questions[0].id,firstMany[0].id);
  assert.equal(scopedReview(wrong,100,'due',tooMany.id).questions.length,0);
  assert.equal(scopedReview(wrong,101,'due',tooMany.id).questions[0].id,firstMany[0].id);
  const last=recentReadingResume({recentItems:['event-anshi-rebellion','event-lingwu'],readItems:['event-anshi-rebellion'],positions:{'event-lingwu':2},adjustedPositions:[]},()=>true);
  assert.equal(last.id,'event-lingwu'); assert.equal(last.params.section,'2');
  assert.equal(readingResume({recentItems:['event-lingwu'],readItems:[],positions:{},adjustedPositions:['event-lingwu']},'event-lingwu').adjusted,true);
  assert.equal(Object.values(eventArticles).filter(a=>a.outlineOnly).length,0);
  console.log('Review data passed:', { excerpts, verifiedPeople, manualPeople:5, citations:fixture.citations.length, reviewSample:fixture.sample.length, fresh, repeats, pilot:pilot.length });
})().catch(e=>{console.error(e);process.exitCode=1;});
