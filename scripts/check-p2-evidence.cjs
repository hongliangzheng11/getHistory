const assert=require('node:assert/strict'),fs=require('fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,esModuleInterop:true,target:9}}).outputText,f);
const {EVENTS,PEOPLE,CHAPTERS}=require('../src/data/shiji.ts');
const {eventArticles}=require('../src/data/eventArticles.ts');
const {articleCitations}=require('../src/data/articleCitations.ts');
const {reviewedArticleEvidence}=require('../src/data/reviewedArticleEvidence.ts');
const {reviewedRelationEvidence,reviewedTies}=require('../src/data/reviewedRelations.ts');
const {personRelationRows,directRelations,relationPair}=require('../src/data/personRelations.ts');
const {secondReviewedArticleEvidence}=require('../src/data/reviewedArticleEvidenceSecond.ts');
const {secondRelationEvidence}=require('../src/data/reviewedRelationsSecond.ts');
const {thirdReviewedArticleEvidence,THIRD_EVIDENCE_REVIEW_DATE}=require('../src/data/reviewedArticleEvidenceThird.ts');
const {thirdRelationEvidence,thirdReviewedTies,thirdRelationSourceUrls}=require('../src/data/reviewedRelationsThird.ts');
const {EVIDENCE_REVIEW_DATE,SECOND_EVIDENCE_REVIEW_DATE}=require('../src/data/evidence.ts');
const checked=e=>e.status.startsWith('本轮核对');
function verify(e,date){
 for(const k of ['title','edition','locator','claim','evidenceType','status'])assert.ok(e[k]?.trim(),k+': '+JSON.stringify(e));
 if(checked(e))assert.equal(e.reviewedAt,date);
 else assert.equal(e.reviewedAt,undefined);
 if(e.anchor){assert.ok(e.chapterId); const chapter=CHAPTERS.find(c=>c.id===e.chapterId); assert.ok(chapter?.classicalBlocks.some(b=>b.text.includes(e.anchor)),e.title+' '+e.anchor);}
}
let citations=0, reviewed=0, articles=0,wikipedia=0,narrative=0;
for(const event of EVENTS){
 const rows=articleCitations(event);
 assert.ok(rows.length,event.id);
 assert.equal(new Set(rows.map(c=>c.url)).size,rows.length);
 for(const url of eventArticles[event.id.slice(6)].sources)assert.ok(rows.some(c=>c.url===url),'lost source '+url);
 citations+=rows.length;
 const n=rows.filter(c=>checked(c.evidence)).length;
 reviewed+=n; if(n)articles++;
 for(const row of rows){
  const second=secondReviewedArticleEvidence[event.id.slice(6)]?.some(x=>decodeURI(row.url)===x.match);
  const third=thirdReviewedArticleEvidence[event.id.slice(6)]?.some(x=>decodeURI(row.url)===x.match);
  verify(row.evidence,third?THIRD_EVIDENCE_REVIEW_DATE:second?SECOND_EVIDENCE_REVIEW_DATE:EVIDENCE_REVIEW_DATE);
  if(third)assert.ok(checked(row.evidence),event.id+' '+row.url);
  if(second)assert.ok(checked(row.evidence),event.id+' '+row.url);
  if(new URL(row.url).hostname.endsWith('.wikipedia.org')){wikipedia++;assert.equal(row.evidence.evidenceType,'二手参考资料');assert.equal(row.chapterId,undefined);}
  if(/三國演義|三国演义/.test(decodeURI(row.url))){narrative++;assert.equal(row.evidence.evidenceType,'文学演义');assert.equal(row.evidence.status,'演义');assert.equal(row.evidence.reviewedAt,undefined);}
 }
 if(reviewedArticleEvidence[event.id.slice(6)])assert.equal(n,reviewedArticleEvidence[event.id.slice(6)].length,event.id);
}
assert.equal(EVENTS.length,470);
assert.equal(articles,Object.keys(reviewedArticleEvidence).length);
assert.equal(Object.keys(secondReviewedArticleEvidence).length,31);
assert.equal(Object.values(secondReviewedArticleEvidence).flat().length,34);
assert.equal(Object.keys(thirdReviewedArticleEvidence).length,18);
assert.equal(Object.values(thirdReviewedArticleEvidence).flat().length,18);
assert.equal(articles,56);assert.equal(reviewed,64);assert.equal(citations,2014);
assert.equal(wikipedia,2);assert.equal(narrative,13);
let relations=0;
for(const [a,b] of directRelations){
 const f=personRelationRows('person-'+a).find(r=>r.id==='person-'+b),r=personRelationRows('person-'+b).find(r=>r.id==='person-'+a);
 assert.ok(f&&r,a+' '+b);
 const date=thirdRelationEvidence[relationPair(a,b)]?THIRD_EVIDENCE_REVIEW_DATE:secondRelationEvidence[relationPair(a,b)]?SECOND_EVIDENCE_REVIEW_DATE:EVIDENCE_REVIEW_DATE;verify(f.evidence,date);verify(r.evidence,date);
 if(reviewedRelationEvidence[relationPair(a,b)]){
  assert.deepEqual(f.evidence,r.evidence);
  assert.ok(checked(f.evidence));relations++;
 }
}
assert.equal(relations,Object.keys(reviewedRelationEvidence).length);
assert.equal(directRelations.length,825);assert.equal(relations,65);assert.equal(Object.keys(secondRelationEvidence).length,30);
assert.equal(thirdReviewedTies.length,12);assert.equal(Object.keys(thirdRelationEvidence).length,12);
assert.deepEqual(Object.keys(thirdRelationSourceUrls).sort(),Object.keys(thirdRelationEvidence).sort());
// Pin both identities and the exact historical periods against the verified
// source claim. A same-name ID from another dynasty is not valid evidence.
const reviewedIdentityPairs=[
 ['pangeng','盘庚','商','ae-wuding','武丁','商'],
 ['ws-zhao-wuling','赵武灵王','战国','zhao-huiwen','赵惠文王','战国·赵'],
 ['me-guoxiang-person','郭象','西晋','sima-yue','司马越','西晋'],
 ['me-wangxizhi','王羲之','东晋','wang-dao','王导','东晋'],
 ['me-wangxizhi','王羲之','东晋','wang-dun','王敦','东晋'],
 ['me-wangxizhi','王羲之','东晋','xiean','谢安','东晋'],
 ['me-tuoba-jun','北魏文成帝','北魏','tuoba-tao','拓跋焘','北魏'],
 ['me-tuoba-jun','北魏文成帝','北魏','feng-taihou','冯太后','北魏'],
 ['me-shenyue','沈约','南朝梁','xiao-yan','萧衍','南朝梁'],
 ['me-zhuxi','朱熹','南宋','song-xiaozong','宋孝宗','南宋'],
 ['kong-xiangxi','孔祥熙','民国','chiang-kai-shek','蒋介石','民国'],
 ['kong-xiangxi','孔祥熙','民国','song-meiling','宋美龄','民国'],
];
assert.deepEqual(thirdReviewedTies.map(([a,b])=>relationPair(a,b)).sort(),reviewedIdentityPairs.map(([a,,,b])=>relationPair(a,b)).sort());
for(const [a,name,era,b,otherName,otherEra] of reviewedIdentityPairs){
 const p=PEOPLE.find(x=>x.id==='person-'+a),q=PEOPLE.find(x=>x.id==='person-'+b);
 assert.deepEqual([p?.name,p?.era,q?.name,q?.era],[name,era,otherName,otherEra],a+'/'+b);
 const record=thirdRelationEvidence[relationPair(a,b)];
 assert.ok(record.title&&record.locator&&record.claim);
}
assert.equal(PEOPLE.find(x=>x.id==='person-wang-yan-shu')?.era,'前蜀');
assert.equal(personRelationRows('person-me-guoxiang-person').some(x=>x.id==='person-wang-yan-shu'),false,'the Western Jin scholar Wang Yan is not the Former Shu ruler');
assert.equal(personRelationRows('person-wang-yan-shu').some(x=>x.id==='person-me-guoxiang-person'),false);
for(const urls of Object.values(thirdRelationSourceUrls))assert.ok(urls.length && urls.every(url=>new URL(url).protocol==='https:'));
assert.equal(directRelations.filter(([a,b])=>!thirdRelationEvidence[relationPair(a,b)]).length,813);
const previousPairs=directRelations.filter(([a,b])=>!thirdRelationEvidence[relationPair(a,b)]);
const previousRows=previousPairs.map(([a,b])=>[
  personRelationRows('person-'+a).find(r=>r.id==='person-'+b),
  personRelationRows('person-'+b).find(r=>r.id==='person-'+a),
]);
// Baseline digest captured in memory from the pre-P2 Git revision: every old
// tuple, both directional labels and evidence payloads are unchanged.
const oldDigest=require('node:crypto').createHash('sha256')
 .update(JSON.stringify(previousPairs.map((pair,i)=>[pair,previousRows[i]]))).digest('hex');
assert.equal(oldDigest,'13b0348870d2667b13cc14bce9cb31e50492673f3191d9484e828d461366e555');
for(const [a,b,fwd,rev] of thirdReviewedTies){
 const f=personRelationRows('person-'+a).find(r=>r.id==='person-'+b),r=personRelationRows('person-'+b).find(r=>r.id==='person-'+a);
 assert.equal(f.label,fwd);assert.equal(r.label,rev);assert.deepEqual(f.evidence,r.evidence);
 assert.deepEqual(f.evidence,thirdRelationEvidence[relationPair(a,b)]);
}
assert.equal(personRelationRows('person-ws-mo-di').some(x=>x.id==='person-ws-mencius'),false,'academic criticism is not direct contact');
assert.equal(personRelationRows('person-ae-shaokang').some(x=>x.id==='person-ae-hanzhuo'),false,'legendary conflict not promoted to direct history');
for(const [a,b] of reviewedTies){assert.ok(PEOPLE.some(p=>p.id==='person-'+a)&&PEOPLE.some(p=>p.id==='person-'+b));}
console.log(JSON.stringify({articles:EVENTS.length,citations,reviewedArticles:articles,reviewedCitations:reviewed,pendingCitations:citations-reviewed,directRelations:directRelations.length,reviewedRelations:relations,pendingRelations:directRelations.length-relations,curatedTies:reviewedTies.length}));
