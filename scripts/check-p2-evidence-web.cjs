const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,target:9,esModuleInterop:true}}).outputText,f);
const {EVENTS}=require('../src/data/shiji.ts');
const {auditedArticleCitations}=require('../src/data/articleCitations.ts');
const {auditedPersonRelationRows}=require('../src/data/personRelations.ts');
const {chromium}=require(process.env.GUANSHI_PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.GUANSHI_WEB_URL||'http://localhost:8081';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});
 const errors=[],external=[];
 try{
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await ctx.route('**/*',route=>{const url=route.request().url();if(/^https?:/.test(url)&&url!==base&&!url.startsWith(base+'/')){external.push(url);return route.abort();}return route.continue();});
  const p=await ctx.newPage();p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(String(e)));
  async function go(id){await p.goto(base+'/detail/'+id,{timeout:90000});await p.waitForSelector('[dir=auto]',{timeout:60000});}
  const byText=t=>p.getByText(t,{exact:false}).filter({visible:true}).first();
  async function article(id){await go(id);await p.getByRole('button',{name:/本文依据/}).first().click();const all=auditedArticleCitations(EVENTS.find(e=>e.id===id)),primary=all.filter(r=>!(r.citationAudit?.disposition==='insufficient'&&!r.citationAudit.retainPriorEvidence)),checked=primary.filter(r=>r.evidence.status.startsWith('本轮核对')).length; if(primary.length) await p.getByTestId(checked?'evidence-checked':'evidence-pending').first().waitFor();assert.equal(await p.getByTestId('evidence-checked').count(),checked,id);assert.equal(await p.getByTestId('evidence-pending').count(),primary.length-checked,id);return {all,primary};}
  const east=await article('event-eastward-move');
  const eastClassic=east.primary.find(r=>r.chapterId==='shiji-004');assert.ok(eastClassic);await byText('出处：'+eastClassic.evidence.locator).waitFor();
  assert.equal(await p.getByText(/传世原典 · 本轮核对|核对日期：|版本／藏品：|支持的结论：|尚未逐条复核/).count(),0);
  await byText('离线查看原典').click();
  await p.waitForURL(/detail\/shiji-004/);
  const jiaozi=await article('event-me-song-jiaozi');
  assert.ok(jiaozi.all.some(r=>r.evidence.title.includes('宋史')));await byText('宋史').waitFor();
  await article('event-ae-siku');
  await byText('钦定四库全书简明目录').waitFor();
  await go('person-hanxin');
  const rel=p.getByTestId('relationship-module');
  await rel.waitFor();
  const expand=rel.getByRole('button',{name:/查看更多关系/});
  if(await expand.count())await expand.click();
  await rel.getByText(/萧何.*[›]/).waitFor();
  assert.equal(await rel.getByTestId('evidence-checked').count(),auditedPersonRelationRows('person-hanxin').filter(r=>r.evidence.status.startsWith('本轮核对')).length);
  assert.equal(await rel.getByText(/版本／藏品：|支持的结论：|核对日期：|观史原有导读|具体段落待核/).count(),0);
  await go('person-xiaohe');
  const reverse=p.getByTestId('relationship-module');
  await reverse.waitFor();
  if(await reverse.getByRole('button',{name:/查看更多关系/}).count())await reverse.getByRole('button',{name:/查看更多关系/}).click();
  await reverse.getByText(/韩信.*[›]/).waitFor();
  const hanxinRow=auditedPersonRelationRows('person-xiaohe').find(r=>r.id==='person-hanxin');assert.ok(hanxinRow);await reverse.getByText(hanxinRow.label,{exact:true}).first().waitFor();
  assert.equal(await reverse.getByText(/版本／藏品：|支持的结论：|核对日期：|观史原有导读|具体段落待核/).count(),0);
  for (const module of [reverse]) { assert.equal(await module.getByText(/编者导读|尚未逐条复核|传世原典|本轮核对/).count(),0); }
  await go('person-shun');
  const legendary=p.getByTestId('relationship-module');
  await legendary.getByText('传说',{exact:true}).first().waitFor();
  assert.equal(await legendary.getByText(/编者导读|尚未逐条复核|传世原典|本轮核对|核对日期：|观史原有导读|具体段落待核/).count(),0);
  // Third-round specific sources retain the old citation order and expose
  // reviewed original evidence, including explicitly disputed ancient claims.
  const shang=await article('event-shang-start');
  assert.ok(shang.all.some(r=>r.chapterId==='shiji-003'));
  const qin=await article('event-ws-qin-relocate');
  const qinClassic=qin.primary.find(r=>r.chapterId==='shiji-005');assert.ok(qinClassic);await byText('出处：'+qinClassic.evidence.locator).waitFor();
  // Both directions of a newly verified relationship must be accessible and
  // include the same source; this is not merely a shared-event participant.
  await go('person-ws-zhao-wuling');
  let added=p.getByTestId('relationship-module');
  const forwardData=auditedPersonRelationRows('person-ws-zhao-wuling').find(r=>r.id==='person-zhao-huiwen');assert.ok(forwardData);
  const forwardNode=added.getByTestId('relationship-node').filter({hasText:forwardData.label});await forwardNode.first().waitFor();
  await forwardNode.first().click();
  await p.waitForURL(/detail\/person-zhao-huiwen/);
  added=p.getByTestId('relationship-module');
  const more=added.getByRole('button',{name:/查看全部关系/});
  if(await more.count())await more.click();
  const reverseData=auditedPersonRelationRows('person-zhao-huiwen').find(r=>r.id==='person-ws-zhao-wuling');assert.ok(reverseData);
  const reverseNew=added.getByTestId('relationship-node').filter({hasText:reverseData.label});
  await reverseNew.first().waitFor();
  assert.equal(await reverseNew.first().getByTestId('evidence-checked').count(),reverseData.evidence.status.startsWith('本轮核对')?1:0);
  assert.deepEqual(forwardData.evidence,reverseData.evidence);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log('P2 evidence web passed: 3 event samples, verified/pending status, offline original link, reciprocal relationship and zero external requests.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
