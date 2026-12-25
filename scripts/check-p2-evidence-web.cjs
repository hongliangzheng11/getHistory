const assert=require('node:assert/strict');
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
  async function article(id){await go(id);await p.getByRole('button',{name:/本文依据/}).first().click();await p.getByTestId('evidence-checked').first().waitFor();}
  await article('event-eastward-move');
  assert.equal(await p.getByTestId('evidence-checked').count(),3);
  assert.equal(await p.getByTestId('evidence-pending').count(),1);
  await byText('出处：周平王段').waitFor();
  assert.equal(await p.getByText(/传世原典 · 本轮核对|核对日期：|版本／藏品：|支持的结论：|尚未逐条复核/).count(),0);
  await byText('离线查看原典').click();
  await p.waitForURL(/detail\/shiji-004/);
  await article('event-me-song-jiaozi');
  await byText('会子 · 首段').waitFor();
  await article('event-ae-siku');
  await byText('故宫博物院 · 《钦定四库全书简明目录》').waitFor();
  assert.equal(await p.getByTestId('evidence-pending').count(),2);
  await go('person-hanxin');
  const rel=p.getByTestId('relationship-module');
  await rel.waitFor();
  const expand=rel.getByRole('button',{name:/查看更多关系/});
  if(await expand.count())await expand.click();
  await rel.getByText(/萧何.*[›]/).waitFor();
  assert.ok(await rel.getByTestId('evidence-checked').count()>=4);
  assert.equal(await rel.getByText(/版本／藏品：|支持的结论：|核对日期：|观史原有导读|具体段落待核/).count(),0);
  await go('person-xiaohe');
  const reverse=p.getByTestId('relationship-module');
  await reverse.waitFor();
  if(await reverse.getByRole('button',{name:/查看更多关系/}).count())await reverse.getByRole('button',{name:/查看更多关系/}).click();
  await reverse.getByText(/韩信.*[›]/).waitFor();
  await reverse.getByText('史记》卷92 · 淮阴侯列传',{exact:false}).first().waitFor();
  assert.equal(await reverse.getByText(/版本／藏品：|支持的结论：|核对日期：|观史原有导读|具体段落待核/).count(),0);
  for (const module of [reverse]) { assert.equal(await module.getByText(/编者导读|尚未逐条复核|传世原典|本轮核对/).count(),0); }
  await go('person-shun');
  const legendary=p.getByTestId('relationship-module');
  await legendary.getByText('传说',{exact:true}).first().waitFor();
  assert.equal(await legendary.getByText(/编者导读|尚未逐条复核|传世原典|本轮核对|核对日期：|观史原有导读|具体段落待核/).count(),0);
  // Third-round specific sources retain the old citation order and expose
  // reviewed original evidence, including explicitly disputed ancient claims.
  await article('event-shang-start');
  assert.equal(await p.getByTestId('evidence-checked').count(),1);
  await byText('成汤代夏段').waitFor();
  await article('event-ws-qin-relocate');
  assert.equal(await p.getByTestId('evidence-checked').count(),1);
  await byText('秦孝公十二年段').waitFor();
  // Both directions of a newly verified relationship must be accessible and
  // include the same source; this is not merely a shared-event participant.
  await go('person-ws-zhao-wuling');
  let added=p.getByTestId('relationship-module');
  await added.getByText('传国于儿子何，即赵惠文王',{exact:true}).waitFor();
  await added.getByTestId('evidence-checked').waitFor();
  await added.getByTestId('relationship-node').filter({hasText:'传国于儿子何，即赵惠文王'}).click();
  await p.waitForURL(/detail\/person-zhao-huiwen/);
  added=p.getByTestId('relationship-module');
  const more=added.getByRole('button',{name:/查看全部关系/});
  if(await more.count())await more.click();
  const reverseNew=added.getByTestId('relationship-node').filter({hasText:'父武灵王传位于自己'});
  await reverseNew.waitFor();
  assert.equal(await reverseNew.getByTestId('evidence-checked').count(),1);
  await reverseNew.getByText(/史记.*卷43.*赵世家/).waitFor();
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log('P2 evidence web passed: 3 event samples, verified/pending status, offline original link, reciprocal relationship and zero external requests.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
