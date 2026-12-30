const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,target:9,esModuleInterop:true}}).outputText,f);
const {PEOPLE,EVENTS,CHAPTERS,findLibraryItem}=require('../src/data/shiji.ts');
const {personLifeTimeline,personReadingSources}=require('../src/data/personReading.ts');
const {historicalTime}=require('../src/data/eventYears.ts');
const {springPersonChronology}=require('../src/data/spring/personChronology.ts');
const {HISTORY_SOURCES}=require('../src/data/history.ts');
const sources=new Map(HISTORY_SOURCES.map(s=>[s.id,s]));
const vulnerable=['person-bi-sheng','person-kong-xiangxi','person-pangeng','person-ws-mo-di','person-ws-zhao-wuling','person-ws-li-bing','person-zz-wei','person-era-zengyi','person-ae-shaokang','person-ae-zhangheng','person-me-guoxiang-person','person-me-wangxizhi','person-me-tuoba-jun','person-me-shenyue','person-me-jiasixie','person-me-zhuxi','person-lee-chun-bridge','person-ae-wangzhen','person-ae-li-shizhen','person-ae-song-yingxing'];
let linked=0,sourcePeople=0,checked=0,approx=0,tradition=0,spring=0;
const chronologyKey=r=>r.time.sortKey??r.time.editorialOrder??Number.MAX_SAFE_INTEGER;
for(const person of PEOPLE){
 const rows=personLifeTimeline(person),src=personReadingSources(person);
 assert.deepEqual(new Set(rows.map(r=>r.event.id)),new Set([...person.eventIds,...EVENTS.filter(e=>e.personIds.includes(person.id)).map(e=>e.id)]),person.id);
 assert.equal(new Set(rows.map(r=>r.event.id)).size,rows.length);
 for(let i=0;i<rows.length;i++){const row=rows[i];assert.deepEqual(row.time,historicalTime(row.event));assert.equal(row.explicitlyListed,row.event.personIds.includes(person.id));if(i)assert.ok(chronologyKey(rows[i-1])<=chronologyKey(row));if(row.time.confidence==='traditional'||row.time.confidence==='undetermined')assert.equal(row.time.range,undefined);if(row.time.confidence==='approximate')approx++;if(row.time.confidence==='traditional')tradition++;}
 for(const work of springPersonChronology(person)){assert.deepEqual(rows.find(r=>r.event.id===work.entry.id)?.springWork,work,person.id);spring++;}
 if(rows.length)linked++;
 if(src.checked||src.sourceRows.length||src.chapterRows.length)sourcePeople++;
 if(src.checked){checked++;if(src.checked.chapterId){const ch=findLibraryItem(src.checked.chapterId);assert.equal(ch.type,'chapter');assert.ok(ch.classicalBlocks[src.checked.blockSeq-1]?.text.includes(src.checked.quote),person.id);}}
 for(const row of src.sourceRows){assert.ok(person.sourceIds.includes(row.id));assert.equal(row.title,sources.get(row.id).title);if(row.chapterId){assert.match(decodeURI(sources.get(row.id).url),/\/史[記记]\/卷/);assert.ok(CHAPTERS.some(c=>c.id===row.chapterId));}}
 for(const row of src.chapterRows){assert.ok(person.chapterIds.includes(row.id));assert.ok(CHAPTERS.some(c=>c.id===row.chapterId));}
}
for(const id of vulnerable){assert.ok(personLifeTimeline(findLibraryItem(id)).length,id);}
assert.equal(linked,PEOPLE.length);assert.equal(sourcePeople,PEOPLE.length);assert.ok(approx>0&&tradition>0&&spring>0);
assert.equal(checked,199);assert.equal(personLifeTimeline(findLibraryItem('person-meng-chang')).length,2);assert.ok(personReadingSources(findLibraryItem('person-guanyu')).sourceRows.some(r=>!r.chapterId));
console.log(JSON.stringify({people:PEOPLE.length,linked,sourcePeople,checked,approx,tradition,spring,isolatedPeopleWithDocumentedEvents:vulnerable.length}));

const {personDossier,personDossierEvidenceRows}=require('../src/data/personDossiers.ts');
let before=0,after=0,removedEmbedded=0,removedExternal=0;
for(const p of PEOPLE){
 const old=personDossier(p.id)?.evidence??[],{checked}=personReadingSources(p),rows=personDossierEvidenceRows(p.id,checked);
 before+=old.length;after+=rows.length;
 for(const row of old.filter(r=>!rows.includes(r))){
  assert.ok(checked);assert.equal(row.title,checked.sourceTitle);assert.equal(row.locator,checked.locator);
  if(checked.chapterId){removedEmbedded++;assert.ok(!row.chapterId||row.chapterId===checked.chapterId&&row.blockSeq===checked.blockSeq);}
  else{removedExternal++;assert.equal(row.url,checked.sourceUrl);}
 }
}
assert.deepEqual([before,after,removedEmbedded,removedExternal],[1030,831,166,33]);
console.log('Dossier source deduplication: '+before+' → '+after+' visible dossier cards; 199 checked records retained with anchors.');
