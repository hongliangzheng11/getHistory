const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (m, file) => m._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), {
  compilerOptions: { module: 1, target: 9, esModuleInterop: true },
}).outputText, file);
const { evolutionTracks, trackReadings, trackTimeline } = require('../src/data/evolution.ts');
const titles = ['选官制度','中央官制','土地制度','财政制度','货币发展','经济重心','科技发展','思想发展','贸易发展','都城变迁'];
assert.deepEqual(evolutionTracks.map(t => t.title), titles);
let linked=0, supplemental=0;
for (const track of evolutionTracks) {
  const articles = trackReadings(track), timeline = trackTimeline(track);
  assert(track.question && track.overview && track.comparison, track.title);
  assert(articles.length >= 5, track.title);
  assert(new Set(articles.map(node=>node.row.id)).size === articles.length, track.title);
  assert(new Set(articles.map(node=>node.row.primaryPeriodId)).size >= 3, track.title);
  assert.deepEqual(timeline.filter(n=>n.kind==='article').map(n=>n.row.id),articles.map(n=>n.row.id));
  assert(articles.every((n,i)=>!i || n.row.time.sortKey>=articles[i-1].row.time.sortKey),track.title+' article chronology');
  for (const n of articles) {
    assert.equal(n.heading,n.row.sectionRefs[n.section].title);
    assert(n.row.article.sections[n.section].paragraphs.length);
    assert(n.claims.length || n.sources.length, n.row.id);
    for (const c of n.claims) {
      assert(c.sectionTitle === n.heading || c.sectionTitle === '摘要', n.row.id+'/'+c.id);
      assert(c.sources.length || c.disposition==='insufficient', n.row.id+'/'+c.id);
    }
  }
  for (const s of track.supplements ?? []) assert(Number.isInteger(s.before) && s.before>=0 && s.before<=articles.length);
  for (const n of timeline) {
    assert(n.title && n.date && n.prompt && n.change && n.effect && n.boundary);
    assert(n.change.length >= 10 && n.effect.length >= 10 && n.boundary.length >= 10);
    if (n.kind==='supplement') {
      assert(!('row' in n) && n.sources.length, n.title);
      supplemental++;
    } else linked++;
    for (const source of n.sources) assert(source.title && source.locator && /^https:\/\//.test(source.url));
  }
}
assert.equal(trackTimeline(evolutionTracks[0])[2].title,'科举考试的制度发展');
assert.deepEqual(trackTimeline(evolutionTracks[4]).slice(0,3).map(n=>n.title),['货贝','秦半两','汉五铢']);
assert.equal(trackReadings(evolutionTracks[4]).length,5,'supplemental materials must not increase reading progress denominator');
assert(trackReadings(evolutionTracks[6]).some(n => n.row.id === 'event-ae-academia'));
assert(trackReadings(evolutionTracks[7]).some(n => n.claims.some(c=>c.disposition==='disputed')));
assert(trackReadings(evolutionTracks[3]).some(n => n.claims.some(c=>c.disposition==='insufficient')));
const ui=fs.readFileSync(require.resolve('../src/app/evolution.tsx'),'utf8');
assert(!/(?:href|onPress)\s*=.*source\.url|openURL/.test(ui),'sources are references, not external links');
console.log('Evolution:', evolutionTracks.length, 'tracks,',linked,'exact article chapters,',supplemental,'independent supplements; chronology, evidence, boundaries and progress passed.');


