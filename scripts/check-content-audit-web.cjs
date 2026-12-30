const assert=require('node:assert/strict');const {chromium}=require(process.env.GUANSHI_PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.GUANSHI_WEB_URL||'http://localhost:8198',reviews=require('../src/data/contentAudit/reviews.json');
(async()=>{const browser=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});try{
 const sample=reviews.articles.find(r=>r.eventId==='event-zz-lvxing'),pair=reviews.relations.find(r=>r.a==='deng-sui'&&r.b==='han-he');
 assert.ok(sample&&pair,'audit pilot must be imported');
 for(const [width,dark,fontScale] of [[320,true,1.24],[390,false,1]]){
  const ctx=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true});const errors=[],remote=[];
  await ctx.addInitScript(({dark,fontScale})=>{localStorage.setItem('visual-shiji.learning-state.v2',JSON.stringify({favorites:[],readItems:[],recentItems:[],positions:{},positionHeadings:{},darkMode:dark,fontScale,quiz:{},lastRound:null}));},{dark,fontScale});
  await ctx.route('**/*',r=>{const u=new URL(r.request().url());if(/^https?:$/.test(u.protocol)&&u.origin!==new URL(base).origin){remote.push(u.href);return r.abort();}return r.continue();});
  const p=await ctx.newPage();p.on('pageerror',e=>errors.push(String(e)));
  await p.goto(base+'/detail/'+sample.eventId);
  await p.getByRole('button',{name:/本文依据/}).first().waitFor();
  assert.equal(await p.getByTestId('article-audit-claim').count(),0);
  await p.getByRole('button',{name:/本文依据/}).first().click();
  await p.getByRole('button',{name:/关键结论与依据/}).first().click();
  const cards=p.getByTestId('article-audit-claim');await cards.first().waitFor();
  assert.equal(await cards.count(),sample.claims.length);
  const target=sample.claims.find(c=>c.sources.some(s=>s.chapterId&&s.anchor));const card=cards.filter({hasText:target.claim});await card.getByText(target.claim,{exact:true}).waitFor();
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await card.getByRole('link',{name:/离线查看原典/}).first().click();await p.waitForURL(u=>u.pathname==='/detail/'+target.sources.find(s=>s.chapterId).chapterId&&u.searchParams.has('block'));
  const wrong=reviews.articles.find(r=>r.eventId==='event-opium-war');
  if(wrong){
    await p.goto(base+'/detail/'+wrong.eventId);await p.getByRole('button',{name:/本文依据/}).first().click();
    const excluded=wrong.citations.filter(c=>c.disposition==='insufficient'&&!c.retainPriorEvidence);
    assert.ok(excluded.some(c=>c.url.includes('卷151')),'audited wrong reference fixture');
    const fold=p.getByRole('button',{name:/其他资料辨析/}).first();await fold.waitFor();
    assert.equal(await p.getByText('卷151',{exact:false}).filter({visible:true}).count(),0);
    await fold.click();await p.getByText(/交通类电报/).first().waitFor();
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  for(const [a,b,label] of [[pair.a,pair.b,pair.forwardLabel],[pair.b,pair.a,pair.reverseLabel]]){
   await p.goto(base+'/detail/person-'+a);const relation=p.getByTestId('relationship-module');await relation.waitFor();const more=relation.getByRole('button',{name:/查看更多关系/});if(await more.count())await more.click();
   const node=relation.getByTestId('relationship-node').filter({hasText:label});await node.first().waitFor();assert.equal(await node.count(),1);
   await relation.getByRole('button',{name:/关系来龙去脉/}).click();await relation.getByTestId('relation-audit-detail').filter({hasText:pair.claim}).first().waitFor();
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }
  assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);await ctx.close();
 }
 console.log('Content audit browser: folded claim/source cards, actual offline block link, reciprocal reviewed relation and context, two mobile profiles, no external requests.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
