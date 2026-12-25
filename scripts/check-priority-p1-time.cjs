const fs=require('node:fs'),ts=require('typescript'),assert=require('node:assert/strict');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,esModuleInterop:true}}).outputText,f);
const {eventYears,historicalTime,editorialDates}=require('../src/data/eventYears.ts');
const {EVENTS}=require('../src/data/shiji.ts'),{periods}=require('../src/data/timelinePeriods.ts');
const {chronologicalPath,chronologyNeighbors}=require('../src/data/chronology.ts');
const {historicalGranularity}=require('../src/data/historicalGranularity.ts');
const {lookup}=require('../src/data/search.ts');
(async()=>{
  const originallyUnparsed=EVENTS.filter(event=>!eventYears(event.date));
  assert.equal(originallyUnparsed.length,58);
  assert.deepEqual(Object.keys(editorialDates).sort(),originallyUnparsed.map(event=>event.id).sort());
  for(const event of originallyUnparsed){const t=historicalTime(event);assert.ok(t.sortKey!==undefined,event.id);assert.equal(t.dateLabel,event.date);}
  for(const event of EVENTS){
    const t=historicalTime(event);
    assert.equal(t.dateLabel,event.date);
    assert.ok(Number.isFinite(t.sortKey),event.id+' lacks editorial chronology');
    if(t.confidence==='traditional'||t.confidence==='undetermined') assert.equal(t.range,undefined,event.id+' creates false years');
  }
  for(const p of periods){
    const timeline=p.events;
    for(let i=1;i<timeline.length;i++) assert.ok(historicalTime(timeline[i-1]).sortKey<=historicalTime(timeline[i]).sortKey,p.id+' '+timeline[i-1].id+' > '+timeline[i].id);
  }
  for(const [year,id] of [['1023','event-me-song-jiaozi'],['452','event-me-yungang'],['1773','event-ae-siku'],['前221','event-qin-unification']]){
    const hit=(await lookup(year)).find(h=>h.item.id===id);
    assert.ok(hit,year+' '+id+' missing');
    if(year==='1023')assert.ok(hit.preview.includes('约略纪年范围'));
  }
  for(const [year,id] of [['1022','event-me-song-jiaozi'],['466','event-me-yungang'],['1772','event-ae-siku'],['1790','event-ae-siku'],['771','event-zz-you-succession'],['前4999','event-ae-huangdi-chiyou']]){
    assert.ok(!(await lookup(year)).some(h=>h.item.id===id),year+' false historical match '+id);
  }
  assert.deepEqual(await lookup('0年'),[]);
  const index=(period,id)=>periods.find(p=>p.id===period).events.findIndex(e=>e.id===id);
  assert.ok(index('shang','event-ae-shang-wuding')<index('shang','event-shang-end'));
  assert.ok(index('song-liao-xia-jin','event-me-song-jiaozi')<index('song-liao-xia-jin','event-yashan'));
  assert.equal(chronologicalPath.length,470);
  assert.equal(new Set(chronologicalPath.map(x=>x.event.id)).size,470);
  const pathIndex=id=>chronologicalPath.findIndex(x=>x.event.id===id);
  assert.ok(pathIndex('event-me-liao-administration')<pathIndex('event-song-founding'),'Liao before Song');
  // Independently verify the historical order against the bundled original month table,
  // not merely monotonically sorted keys (which formerly accepted the inverted order).
  const monthRows=require('../src/data/shiji-tables.json').find(table=>table.volume===16).rows;
  const originalJulu=monthRows.findIndex(row=>row.fields.some(([name,text])=>name==='項'&&text.includes('大破秦軍鉅鹿下')));
  const originalEntry=monthRows.findIndex(row=>row.fields.some(([name,text])=>name==='漢'&&text.includes('漢元年，秦王子嬰降')));
  const originalHongmen=monthRows.findIndex(row=>row.fields.some(([name,text])=>name==='漢'&&text.includes('見之戲下，講解')));
  assert.ok(originalJulu>=0&&originalJulu<originalEntry&&originalEntry<originalHongmen,'original Qin-Chu monthly chronology');
  assert.ok(index('qin','event-julu')<index('qin','event-entry'),'Qin timeline: Julu before Liu Bang enters Guanzhong');
  const transition=['event-julu','event-entry','event-hongmen'];
  assert.deepEqual(chronologicalPath.filter(row=>transition.includes(row.event.id)).map(row=>row.event.id),transition);
  assert.equal(chronologyNeighbors('event-julu').next?.id,'event-entry');
  for(const [id,label] of [['event-entry','汉元年十月 · 秦汉历岁首'],['event-hongmen','汉元年十二月中']]){
    const event=EVENTS.find(e=>e.id===id), t=historicalTime(event);
    assert.equal(event.date,label,id+' display date retained'); assert.equal(t.dateLabel,label,id+' structured date label retained');
    assert.equal(t.confidence,'undetermined'); assert.equal(t.range,undefined,id+' should not invent exact Gregorian years');
  }
  for(const [query,id] of [['巨鹿之战','event-julu'],['刘邦入关','event-entry'],['鸿门宴','event-hongmen']])
    assert.equal((await lookup(query))[0]?.item.id,id,query+' remains searchable');
  assert.ok((await lookup('前207')).some(hit=>hit.item.id==='event-julu'),'year search retains approximate Julu date');
  for(const year of ['前207','前206'])
    assert.ok(!(await lookup(year)).some(hit=>['event-entry','event-hongmen'].includes(hit.item.id)),'editorial order must not become a factual year');
  for(let i=1;i<chronologicalPath.length;i++){
    const a=chronologicalPath[i-1].event,b=chronologicalPath[i].event;
    assert.ok(historicalTime(a).sortKey<=historicalTime(b).sortKey,a.id+' > '+b.id);
  }
  for(const [i,x] of chronologicalPath.entries()){
    const n=chronologyNeighbors(x.event.id);assert.ok(n);
    if(n.previous){assert.equal(historicalGranularity(n.previous.id),'major');assert.ok(chronologicalPath.findIndex(c=>c.event.id===n.previous.id)<i);}
    if(n.next){assert.equal(historicalGranularity(n.next.id),'major');assert.ok(chronologicalPath.findIndex(c=>c.event.id===n.next.id)>i);}
  }
  console.log('P1 date and chronology checks passed: 58 editorial dates, 19 sorted periods, 470 unique chronology entries, year matches and exclusions.');
})().catch(error=>{console.error(error);process.exitCode=1;});
