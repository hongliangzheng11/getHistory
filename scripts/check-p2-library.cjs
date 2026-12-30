const assert=require('node:assert/strict'),{DatabaseSync}=require('node:sqlite');
const db=new DatabaseSync('assets/library.db',{readOnly:true});
assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check,'ok');
assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
const fs=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,target:9,esModuleInterop:true}}).outputText,f);
const {rootReviewedArticleEvidence}=require('../src/data/reviewedArticleEvidenceAuditRoot.ts');
const auditSourceCount=2059+Object.values(rootReviewedArticleEvidence).flat().filter(x=>x.additional).length;
const n=(table)=>db.prepare('SELECT count(*) AS n FROM '+table).get().n;
assert.equal(n('events'),482);assert.equal(n('event_articles'),482);assert.equal(n('people'),1209);
assert.equal(n('passages'),195);assert.equal(db.prepare("SELECT count(*) n FROM people WHERE json_array_length(biography)=0").get().n,0);
assert.equal(n('event_metadata'),482);assert.equal(n('event_evidence'),auditSourceCount);assert.equal(n('person_relation_evidence'),840);assert.equal(n('event_periods'),486);
assert.equal(db.prepare('SELECT count(*) AS n FROM event_metadata m WHERE NOT EXISTS (SELECT 1 FROM event_periods p WHERE m.event_id=p.event_id AND m.primary_period_id=p.period_id)').get().n,0);
assert.equal(db.prepare('SELECT count(*) AS n FROM event_metadata WHERE date_label<>(SELECT date FROM events WHERE id=event_id)').get().n,0);
assert.equal(db.prepare('SELECT count(*) AS n FROM event_metadata WHERE confidence IN (\'traditional\',\'undetermined\') AND start_year IS NOT NULL').get().n,0);
assert.equal(db.prepare('SELECT sum(json_array_length(section_refs_json)) AS n FROM event_metadata').get().n,2879);
assert.equal(db.prepare("SELECT sum(json_array_length(source_refs_json)) AS n FROM event_metadata").get().n,auditSourceCount);
assert.equal(db.prepare("SELECT json_array_length(source_refs_json) AS n FROM event_metadata WHERE event_id='event-ae-siku'").get().n,3);
const contractSources="SELECT m.event_id, json_extract(j.value,'$.label') AS source_url FROM event_metadata m,json_each(m.source_refs_json) j";
const evidenceSources="SELECT event_id,source_url FROM event_evidence";
assert.deepEqual(db.prepare(contractSources+' EXCEPT '+evidenceSources).all(),[]);
assert.deepEqual(db.prepare(evidenceSources+' EXCEPT '+contractSources).all(),[]);
const baseline=process.env.GUANSHI_BASELINE_DB;
if(baseline){
 const old=new DatabaseSync(baseline,{readOnly:true});
 for(const table of ['events','people','chapters']){
   const ids=d=>d.prepare('SELECT id FROM '+table+' ORDER BY id').all().map(x=>x.id);
   assert.deepEqual(ids(db),ids(old),'ID migration '+table);
 }
 const next=db.prepare('SELECT sections_json FROM event_articles WHERE event_id=?');
 let sections=0;
 for(const row of old.prepare('SELECT event_id,sections_json FROM event_articles').all()){
  const oldSections=JSON.parse(row.sections_json),current=JSON.parse(next.get(row.event_id).sections_json);
  for(let i=0;i<oldSections.length;i++){
    assert.equal(current[i].title,oldSections[i].title,row.event_id+'/'+i);
    assert.deepEqual(current[i].paragraphs.slice(0,oldSections[i].paragraphs.length),oldSections[i].paragraphs,row.event_id+'/'+i);
    sections++;
  }
 }
 old.close();console.log('Baseline migration: all event/person/chapter IDs and '+sections+' existing section headings/paragraph prefixes preserved');
}
console.log('SQLite contract: 482 metadata rows, 486 memberships, '+n('event_topic_stages')+' stage associations, integrity/FK/date/reading slot checks passed.');
db.close();