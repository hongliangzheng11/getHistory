const assert=require('node:assert/strict');
const manifest=require('../assets/person-portraits/manifest.json');
const {chromium}=require(process.env.GUANSHI_PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.GUANSHI_WEB_URL||'http://localhost:8081';
const labels={photo:'历史照片',historical:'历史肖像',traditional:'后世画像',uncertain:'传世画像'};
(async()=>{
 const b=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});
 try{
  const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const remote=[],errors=[],counts={};
  await ctx.route('**/*',r=>{if(r.request().url().startsWith(base+'/'))return r.continue();remote.push(r.request().url());return r.abort()});
  const p=await ctx.newPage();p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(String(e.message)));
  for(const r of manifest){
   await p.goto(base+'/detail/'+r.personId,{timeout:90000});
   const image=p.getByTestId('person-image-'+r.personId).filter({visible:true});await image.waitFor();
   await p.waitForFunction(id=>{const node=document.querySelector('[data-testid="person-image-'+id+'"]');return !!node&&Array.from(node.querySelectorAll('img')).some(i=>i.complete&&i.naturalWidth>0)},r.personId);
   assert.equal(await p.getByTestId('portrait-label-'+r.personId).filter({visible:true}).innerText(),labels[r.kind],r.personId);
   assert.equal(await p.getByTestId('person-seal-'+r.personId).filter({visible:true}).count(),0,r.personId);
   await p.getByRole('button',{name:/图像出处与版权/}).click();
   await p.getByText(r.title,{exact:true}).filter({visible:true}).first().waitFor();
   assert.equal(await p.locator('a[href^="https://"],a[href^="http://"]').evaluateAll(a=>a.filter(e=>!e.href.startsWith(location.origin+'/')).length),0,r.personId);
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),r.personId);
   counts[r.kind]=(counts[r.kind]??0)+1;
  }
  assert.deepEqual(remote,[]);assert.deepEqual(errors,[]);console.log('All bundled portraits rendered:',JSON.stringify({total:manifest.length,counts,offline:true,sourceFolds:true}));
  await ctx.close();
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
