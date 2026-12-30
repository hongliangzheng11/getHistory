
/* Regression: use real rendered links on an isolated browser, never user storage. */
const assert=require('node:assert/strict');
const { chromium }=require(process.env.GUANSHI_PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.GUANSHI_WEB_URL||'http://localhost:8081';
const path=p=>new URL(p.url()).pathname;
const addr=p=>{const u=new URL(p.url());return u.pathname+u.search};
const route=async(p,expected)=>{try{await p.waitForURL(url=>url.pathname===expected,{timeout:20000});}catch(e){throw new Error('Expected route '+expected+' but current URL was '+p.url(),{cause:e});}};
const visible=(p,selector)=>p.locator(selector+':visible').first();
const go=async(p,to)=>{await p.goto(base+to,{timeout:90000});await p.waitForSelector('[dir=auto]',{timeout:90000});};
const link=(p,href)=>visible(p,'a[href="'+href+'"]');
const detail=(p,id)=>link(p,'/detail/'+id);
const back=async(p,expected)=>{await p.getByRole('button',{name:'返回',exact:true}).filter({visible:true}).first().click();await route(p,expected);};
const openDetail=async(p,id)=>{await detail(p,id).click();await route(p,'/detail/'+id);};
const fill=async(p,value)=>{await visible(p,'input').fill(value);};
const findAndOpen=async(p,id,query)=>{await go(p,'/search');await fill(p,query);const a=visible(p,'a[href^="/detail/'+id+'"]');await a.click();await route(p,'/detail/'+id);};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});
 const errors=[],external=[];
 async function isolated(run,{disableNavigation=false}={}){
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  try{
   if(disableNavigation)await context.addInitScript(()=>Object.defineProperty(window,'navigation',{value:undefined,configurable:true}));
   await context.route('**/*',r=>{const u=new URL(r.request().url());if(/^https?:$/.test(u.protocol)&&u.origin!==new URL(base).origin){external.push(u.href);return r.abort();}return r.continue();});
   const p=await context.newPage();p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(String(e)));
   await run(p);
  } finally {await context.close();}
 }
 async function personList(p){
  await go(p,'/people');await p.getByText('人物索引',{exact:true}).filter({visible:true}).first().click();await fill(p,'舜');
  await p.getByText('舜',{exact:true}).filter({visible:true}).first().click();await route(p,'/detail/person-shun');
 }
 const relation=(p,id)=>visible(p,'[data-testid="relationship-node"][href="/detail/'+id+'"]');
 async function alternate(p,count){
  for(let i=0;i<count;i++){
   const id=i%2?'person-shun':'person-yao';
   const n=relation(p,id);
   await n.click();await route(p,'/detail/'+id);
  }
 }
 try{
  await isolated(async p=>{
   await personList(p);
   const startLength=await p.evaluate(()=>history.length);
   await alternate(p,20);
   assert.equal(path(p),'/detail/person-shun');
   assert.ok((await p.evaluate(()=>history.length))<=startLength+1,'same-kind relationships must not grow browser history for 20 transitions');
   // A burst of genuine clicks on the same UI control must not create extra routes.
   const n=relation(p,'person-yao');
   await n.evaluate(el=>{el.click();el.click();el.click();});
   await route(p,'/detail/person-yao');
   await back(p,'/people');
   await visible(p,'input').waitFor();
   assert.equal(await visible(p,'input').inputValue(),'舜','list filter preserved');
   console.log('20 relationship transitions + triple click; app Back returns to original people list.');
  });
  await isolated(async p=>{
   await findAndOpen(p,'person-shun','舜');await alternate(p,12);
   await p.reload({waitUntil:'domcontentloaded'});await relation(p,'person-yao').waitFor();
   assert.equal(path(p),'/detail/person-shun');
   await p.goBack();await route(p,'/search');
   await visible(p,'input').waitFor();
   console.log('12 relationship transitions from search, refresh, native browser Back to search.');
  });
  await isolated(async p=>{
   await findAndOpen(p,'person-shun','舜');await alternate(p,4);
   await p.reload({waitUntil:'domcontentloaded'});await relation(p,'person-yao').waitFor();
   await back(p,'/search');
   console.log('App left Back after refresh returns to original search.');
  });
  await isolated(async p=>{
   await go(p,'/detail/person-shun');await relation(p,'person-yao').waitFor();
   await back(p,'/');
   console.log('A standalone deep link falls back to timeline without a prior app route.');
  });
  await isolated(async p=>{
   await findAndOpen(p,'person-shun','舜');assert.equal(await p.evaluate(()=>typeof window.navigation),'undefined');await alternate(p,4);
   await p.reload({waitUntil:'domcontentloaded'});await relation(p,'person-yao').waitFor();
   await back(p,'/search');
   console.log('Fallback browser without Navigation API returns to search after refresh.');
  },{disableNavigation:true});
  await isolated(async p=>{
   await go(p,'/detail/person-shun');assert.equal(await p.evaluate(()=>typeof window.navigation),'undefined');
   await relation(p,'person-yao').waitFor();await back(p,'/');
   console.log('Fallback browser standalone deep link safely returns to timeline.');
  },{disableNavigation:true});
  await isolated(async p=>{
   // Search -> event -> person is one replaceable profile slot.
   await findAndOpen(p,'event-guandu','官渡之战');
   await openDetail(p,'person-caocao');
   await openDetail(p,'event-guandu');
   for(let i=0;i<5;i++){
    await p.getByRole('link',{name:/下一重大节点/}).filter({visible:true}).first().click();
    await route(p,'/detail/event-red-cliffs');
    await p.getByRole('link',{name:/上一重大节点/}).filter({visible:true}).first().click();
    await route(p,'/detail/event-xu-tuntian');
   }
   await back(p,'/search');
   console.log('Event/person links and 10 chronology jumps return to original search.');
  });
  await isolated(async p=>{
   // Event -> chapter is a real child. Browser Back should retain the event.
   await findAndOpen(p,'event-zz-republic','共和行政');
   await p.getByRole('button',{name:/本文依据/}).filter({visible:true}).first().click();
   await link(p,'/detail/shiji-004?original=1').click();await route(p,'/detail/shiji-004');
   await p.getByRole('tab',{name:'导读选译'}).filter({visible:true}).first().click();
   await openDetail(p,'shiji-033');
   await back(p,'/detail/event-zz-republic');await back(p,'/search');
   console.log('Offline original source opens a separate reader, Back retains event and search.');
  });
  await isolated(async p=>{
   await findAndOpen(p,'event-zz-republic','共和行政');
   await visible(p,'a[href^="/review?relatedId=event-zz-republic"]').click();await route(p,'/review');
   const options=p.getByRole('radio').filter({visible:true});await options.first().click();
   const source=p.getByRole('link',{name:/回看事件全文/}).filter({visible:true}).first();
   await source.click();await route(p,'/detail/event-zz-republic');
   await back(p,'/review');
   await p.getByRole('button',{name:/下一题|查看结果/}).filter({visible:true}).first().waitFor();
   console.log('Review source opens a child even when that event is its ancestor; round state survives Back.');
   await back(p,'/detail/event-zz-republic');await back(p,'/search');
  });
  await isolated(async p=>{
   await findAndOpen(p,'event-zz-republic','共和行政');
   const reviewA='/review?relatedId=event-zz-republic';
   const reviewB='/review?relatedId=event-zz-xuan-restore';
   await link(p,reviewA).click();await route(p,'/review');assert.equal(addr(p),reviewA);
   await p.getByRole('radio').filter({visible:true}).first().click();
   const source=()=>p.getByRole('link',{name:/回看事件(?:全文| · 定位小节)/}).filter({visible:true}).first();
   await source().click();await route(p,'/detail/event-zz-republic');
   await p.getByRole('link',{name:/下一重大节点/}).filter({visible:true}).first().click();await route(p,'/detail/event-zz-xuan-restore');
   await link(p,reviewB).click();await route(p,'/review');assert.equal(addr(p),reviewB);
   await p.getByRole('radio').filter({visible:true}).first().click();
   await source().click();await route(p,'/detail/event-zz-xuan-restore');
   await p.getByRole('link',{name:/上一重大节点/}).filter({visible:true}).first().click();await route(p,'/detail/event-zz-republic');
   await link(p,reviewA).click();await route(p,'/review');assert.equal(addr(p),reviewA);
   await p.getByRole('button',{name:/下一题/}).filter({visible:true}).first().waitFor();
   await back(p,'/detail/event-zz-republic');await back(p,'/search');
   console.log('Explicit return to earlier active review across another review preserves answered round and original search.');
  });
  await isolated(async p=>{
   // A reciprocal event -> map -> same event returns to the existing profile, not a new copy.
   await findAndOpen(p,'event-guandu','官渡之战');
   const map='/unit?topic=three&view=map&anchor=guandu';
   for(let i=0;i<6;i++){
    await link(p,map).click();await route(p,'/unit');assert.equal(addr(p),map);
    await openDetail(p,'event-guandu');
   }
   await back(p,'/search');
   console.log('6 event/map round trips return to original search without stack growth.');
  });
  await isolated(async p=>{
   // A map opened through a deep link has its own exact return identity.
   const map='/unit?topic=three&view=map&anchor=guandu';
   await go(p,map);
   for(let i=0;i<6;i++){
    await openDetail(p,'event-guandu');
    await link(p,map).click();await route(p,'/unit');assert.equal(addr(p),map);
   }
   await back(p,'/');
   console.log('6 map/event round trips preserve deep-linked map identity; app Back exits to timeline.');
  });
  await isolated(async p=>{
   await go(p,'/topics');await link(p,'/unit?topic=three').click();await route(p,'/unit');
   await p.getByTestId('topic-navigation').filter({visible:true}).first().getByRole('tab',{name:'地图',exact:true}).click();
   // Follow the event displayed by the map's current location; the exact
   // Guandu anchor round trip is exercised separately above.
   await visible(p,'a[href^="/detail/event-"]').waitFor();
   const displayed=await visible(p,'a[href^="/detail/event-"]').getAttribute('href');assert.ok(displayed);
   await visible(p,'a[href="'+displayed+'"]').click();await route(p,new URL(displayed,base).pathname);
   await back(p,'/unit');assert.equal(new URL(p.url()).searchParams.get('topic'),'three');
   await back(p,'/topics');
   console.log('Catalog -> guide map tab -> event -> exact guide -> catalog.');
  });
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log('Navigation web regression passed: real list/search/profile/source/chronology/maps, rapid clicks, reload and Back, no external requests.');
 }finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
