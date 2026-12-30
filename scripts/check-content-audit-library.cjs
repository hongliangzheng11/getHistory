const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript'),{DatabaseSync}=require('node:sqlite');
require.extensions['.ts']=(m,p)=>m._compile(ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:{module:1,target:9,esModuleInterop:true}}).outputText,p);
const {EVENTS}=require('../src/data/shiji.ts'),{auditedArticleCitations}=require('../src/data/articleCitations.ts'),{auditedPersonRelationRows,directRelations}=require('../src/data/personRelations.ts');
const db=new DatabaseSync('assets/library.db',{readOnly:true});
const cite=db.prepare('select evidence_json from event_evidence where event_id=? and source_url=?');
const pair=db.prepare('select forward_label,reverse_label,evidence_json from person_relation_evidence where person_a=? and person_b=?');
for(const e of EVENTS)for(const row of auditedArticleCitations(e)){
 const actual=JSON.parse(cite.get(e.id,row.url).evidence_json);
 assert.deepEqual(actual,JSON.parse(JSON.stringify({...row.evidence,...(row.auditClaims.length?{auditClaims:row.auditClaims}:{}),...(row.citationAudit?{auditAssessment:row.citationAudit}:{})})),e.id+' '+row.url);
}
for(const [a,b] of directRelations){const [first,second]=['person-'+a,'person-'+b].sort(),stored=pair.get(first,second);
 const forward=auditedPersonRelationRows(first).find(row=>row.id===second),reverse=auditedPersonRelationRows(second).find(row=>row.id===first);
 assert.equal(stored.forward_label,forward.label);assert.equal(stored.reverse_label,reverse.label);
 assert.deepEqual(JSON.parse(stored.evidence_json),JSON.parse(JSON.stringify([forward.evidence,reverse.evidence].map(e=>({...e,...(forward.audit?{audit:forward.audit}:{})})))));
}
assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check,'ok');assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);db.close();
console.log('SQLite audit evidence JSON parity passed without schema or identity changes.');
