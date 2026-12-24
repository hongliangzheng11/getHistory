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
