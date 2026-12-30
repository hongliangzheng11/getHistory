/* Dedicated 4x CPU desktop Chromium at mobile width. No real profiles,
 * records, remote requests, or source mutation. Cold dev navigation separate
 * from input-to-visible paint. Run with a frozen local preview.
 */
const assert=require('node:assert/strict'),fs=require('node:fs');
const {performance}=require('node:perf_hooks'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,esModuleInterop:true}}).outputText,f);
const {chromium}=require(process.env.GUANSHI_PLAYWRIGHT_MODULE||'playwright-core');
const {PEOPLE}=require('../src/data/shiji.ts');
const manifest=require('../assets/person-portraits/manifest.json');
const portraitIds=new Set(manifest.map(r=>r.personId));
const base=(process.env.GUANSHI_WEB_URL||'http://localhost:8150').replace(/\/$/,'');
assert(/^http:\/\/(?:localhost|127\.0\.0\.1):\d+$/.test(base),'only isolated local preview');
const cpu=4,round=n=>Math.round(n*100)/100;
const stats=arr=>{const s=[...arr].sort((a,b)=>a-b);return {n:s.length,p50:round(s[Math.ceil(s.length*.5)-1]),p95:round(s[Math.ceil(s.length*.95)-1]),max:round(s.at(-1))};};
const key='visual-shiji.learning-state.v2';
const fixture={favorites:[],readItems:[],recentItems:[],positions:{},positionHeadings:{},darkMode:false,fontScale:1,quiz:{},lastRound:null};
const avatarSelector='[data-testid^="person-avatar-person-"]';
const expand=/加载更多.*已显示/;
const countRows=page=>page.locator(avatarSelector).count();
const clock=page=>page.evaluate(()=>performance.now());
const paint=page=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(performance.now())))));
const queries=[
 ['孔子','person-confucius'],['舜','person-shun'],['李鸿章','person-li-hongzhang'],['刘邦','person-liubang'],['孙武','person-sunwu'],['蒋介石','person-chiang-kai-shek'],
 ['关羽','person-guanyu'],
];
for(const [,id] of queries)assert(PEOPLE.some(p=>p.id===id),'known person '+id);
async function setup(browser){
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const remote=[],errors=[];
 await context.addInitScript(({key,fixture})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(fixture));},{key,fixture});
 await context.route('**/*',route=>{
   const u=route.request().url();
   if(u===base||u.startsWith(base+'/')||u.startsWith('data:')||u.startsWith('blob:'))return route.continue();
   remote.push(u);return route.abort();
 });
 const page=await context.newPage(),cdp=await context.newCDPSession(page);
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:cpu});
 page.setDefaultTimeout(45000);
 page.on('pageerror',e=>errors.push(e.message));
 const finish=async()=>{assert.deepEqual(remote,[]);assert.deepEqual(errors,[]);await context.close();};
 return {page,cdp,finish};
}
async function resource(page,cdp,label){
 await cdp.send('HeapProfiler.collectGarbage');
 const h=await cdp.send('Runtime.getHeapUsage'),dom=await cdp.send('Memory.getDOMCounters');
 return {label,rows:await countRows(page),elements:await page.locator('*').count(),domNodes:dom.nodes,heapMiB:round(h.usedSize/1048576),heapCapacityMiB:round(h.totalSize/1048576)};
}
async function navigate(page,route){
 const start=performance.now();await page.goto(base+route,{timeout:90000});await page.getByRole('textbox').first().waitFor();
 return performance.now()-start;
}
async function query(page,text,id,needImage,suffix=''){
 const input=page.getByRole('textbox').first();
 // Record actual input event before React handlers. A DOM wait followed by two
 // animation frames estimates visible result; image decoding additionally
 // waits for a real local img.complete && naturalWidth>0.
 await input.evaluate(el=>{window.__portraitInput=null;el.addEventListener('input',()=>{window.__portraitInput=performance.now();},{capture:true,once:true});});
 await input.fill(text);
 const avatar=page.getByTestId('person-avatar-'+id+suffix).first();
 await avatar.waitFor();
 const dom=(await paint(page))-await page.evaluate(()=>window.__portraitInput);
 let imageMs=null;
 if(needImage){
   await page.getByTestId('person-image-'+id+suffix).first().waitFor();
   await page.waitForFunction(id=>{const n=document.querySelector('[data-testid="person-image-'+id+'"]');return !!n&&[...n.querySelectorAll('img')].some(i=>i.complete&&i.naturalWidth>0);},id+suffix);
   imageMs=(await paint(page))-await page.evaluate(()=>window.__portraitInput);
 }else assert.equal(await page.getByTestId('person-seal-'+id+suffix).count(),1,id);
 if(text==='孙武')assert.equal(await page.getByTestId('person-avatar-person-sun-wu-revolution'+suffix).count(),1,'same-name records remain distinct');
 assert(dom>=0&&(!needImage||imageMs>=0));
 return {ms:dom,imageMs};
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});
 try{
   const coldNavigation=[],coldQuery=[],coldImages=[];
   for(let i=0;i<3;i++){
     const {page,finish}=await setup(browser);
     coldNavigation.push(await navigate(page,'/people'));
     const result=await query(page,'孔子','person-confucius',true);
     coldQuery.push(result.ms);coldImages.push(result.imageMs);
     await finish();
   }
   const {page,cdp,finish}=await setup(browser);
   await navigate(page,'/people');await page.locator(avatarSelector).first().waitFor();
   const virtual=(await page.getByTestId('people-virtual-list').count())>0,total=PEOPLE.length;
   const ready=async limit=>virtual?page.getByTestId('people-list-summary-'+limit+'-of-'+total).waitFor({state:'attached'}):page.waitForFunction(({sel,limit})=>document.querySelectorAll(sel).length===limit,{sel:avatarSelector,limit});
   await ready(40);assert((await countRows(page))<=40);
   const scrollEdge=async end=>{if(virtual)await page.getByTestId('people-virtual-list').evaluate((el,end)=>{el.scrollTop=end?el.scrollHeight:0;},end);};
   const snapshots=[await resource(page,cdp,'40-initial')],warm=[],warmImage=[],warmSeal=[];
   for(let i=0;i<21;i++){
     const [q,id]=queries[i%queries.length],need=portraitIds.has(id);
     const result=await query(page,q,id,need);
     warm.push(result.ms);(need?warmImage:warmSeal).push(need?result.imageMs:result.ms);
   }
   await page.getByRole('textbox').first().fill('');
   await ready(40);
   snapshots.push(await resource(page,cdp,'40-after-query'));
   const steps=[];
   console.log('People query stage complete; paging baseline/virtual '+virtual);
   for(let limit=40;limit<total;limit=Math.min(limit+40,total)){
     const more=virtual?page.getByTestId('people-load-more'):page.getByRole('button',{name:expand}).first();
     await more.waitFor();
     // Scroll to the actual paging control before sampling click latency.
     await more.scrollIntoViewIfNeeded();
     if(virtual){
       // While the window measures actual row heights the footer may move.
       // Wait for a real hit target away from the floating tab bar.
       let stable=false;
       for(let i=0;i<30;i++){
         await more.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest'}));
         await paint(page);
         stable=await more.evaluate(el=>{const r=el.getBoundingClientRect();const t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return r.y>=0&&r.bottom<=innerHeight-70&&!!t&&el.contains(t);});
         if(stable)break;await page.waitForTimeout(150);
       }
       assert(stable,'virtual footer is a visible hit target');
     }
     const next=Math.min(limit+40,total);
     await more.evaluate(el=>{window.__portraitClick=null;el.addEventListener('click',()=>{window.__portraitClick=performance.now();},{capture:true,once:true});});
     await more.click();
     if(virtual){await page.waitForFunction(()=>typeof window.__portraitClick==='number');}
     await ready(next);
     if(virtual){
       const added=page.getByTestId('people-row-'+PEOPLE[limit].id);
       // Preserve the user's previous position, and ensure the next row is
       // actually mounted nearby, not merely reflected in the logical count.
       await added.waitFor({state:'attached'});
     }
     const start=await page.evaluate(()=>window.__portraitClick);
     const ms=await paint(page)-start;
     assert(typeof start==='number'&&ms>=0);
     steps.push({limit:next,ms:round(ms)});
     console.log('step '+next+' '+round(ms)+'ms');
     if([200,400,800,total].includes(next)){
       snapshots.push(await resource(page,cdp,String(next))); console.log('Paging '+next+': mounted='+snapshots.at(-1).rows+', DOM='+snapshots.at(-1).elements+', heapMiB='+snapshots.at(-1).heapMiB);
     }
   }
   if(!virtual)assert.equal(await countRows(page),total);
   else assert((await countRows(page))<120,'virtual window is not all 1205 records');
   assert.equal(await page.getByRole('button',{name:expand}).count(),0);
   // Access the final and original first rows, not just total text.
   if(virtual){
     const last=page.getByTestId('people-row-'+PEOPLE.at(-1).id);
     for(let i=0;i<20&&!(await last.count());i++){await scrollEdge(true);await page.waitForTimeout(150);}
     await last.waitFor();await last.scrollIntoViewIfNeeded();
     // Confirm a real interaction at the end of the virtual range and return.
     await last.getByRole('button',{name:'收藏',exact:true}).click();
     await page.waitForFunction(id=>JSON.parse(localStorage.getItem('visual-shiji.learning-state.v2')).favorites.includes(id),PEOPLE.at(-1).id);
     await last.getByRole('button',{name:'取消收藏',exact:true}).click();
     await page.waitForFunction(id=>!JSON.parse(localStorage.getItem('visual-shiji.learning-state.v2')).favorites.includes(id),PEOPLE.at(-1).id);
     await last.getByTestId('person-avatar-'+PEOPLE.at(-1).id).click();
     await page.waitForURL('**/detail/'+PEOPLE.at(-1).id);
     await page.goBack();await ready(total);
     await last.waitFor();
     assert(await last.isVisible(),'return preserves last list window');
     await scrollEdge(false);await page.getByTestId('people-row-'+PEOPLE[0].id).waitFor();
     await page.getByTestId('people-row-'+PEOPLE[0].id).scrollIntoViewIfNeeded();
   }else{
     await page.locator(avatarSelector).last().scrollIntoViewIfNeeded();
     await page.locator(avatarSelector).first().scrollIntoViewIfNeeded();
   }
   assert(await page.getByTestId('person-avatar-'+PEOPLE[0].id).isVisible());
   const input=page.getByRole('textbox').first();await input.scrollIntoViewIfNeeded();
   await query(page,'孔子','person-confucius',true);
   await input.fill('');
   await ready(40);
   snapshots.push(await resource(page,cdp,'40-reset'));
   const end=await page.evaluate(()=>JSON.parse(localStorage.getItem('visual-shiji.learning-state.v2')));
   assert.deepEqual(end.favorites,fixture.favorites);assert.deepEqual(end.readItems,fixture.readItems);
   assert.deepEqual(end.quiz,fixture.quiz);
   // The global-search page now displays compact avatars as well. Exercise it
   // separately from the list filter, with the same 4x CPU restriction.
   const globalQuery=[],globalPortrait=[],globalSeal=[];
   await navigate(page,'/search');
   for(let i=0;i<21;i++){
     const [q,id]=queries[i%queries.length],need=portraitIds.has(id);
     const result=await query(page,q,id,need,'-search');
     globalQuery.push(result.ms);(need?globalPortrait:globalSeal).push(need?result.imageMs:result.ms);
   }
   console.log('Global search avatar samples: '+globalQuery.length);
   const output={
     platform:'Desktop headless Chromium, mobile viewport 390x844, 4x CPU throttling',virtual,people:total,portraits:manifest.length,
     coldDevNavigationMs:stats(coldNavigation),coldPeopleQueryMs:stats(coldQuery),coldPortraitReadyMs:stats(coldImages),
     warmPeopleQueryMs:stats(warm),warmPortraitReadyMs:stats(warmImage),warmSealReadyMs:stats(warmSeal),
     globalSearchMs:stats(globalQuery),globalPortraitReadyMs:stats(globalPortrait),globalSealReadyMs:stats(globalSeal),
     pageExpansionClickToPaintMs:stats(steps.map(x=>x.ms)),steps,snapshots,
     resetHeapDeltaMiB:round(snapshots.at(-1).heapMiB-snapshots[0].heapMiB),
     budgets:{warmPeopleQueryP95Ms:750,warmPortraitReadyP95Ms:1000,pageExpansionP95Ms:1000,maxDomElements:12000,resetHeapDeltaMiB:20,globalSearchP95Ms:1500,globalPortraitP95Ms:1500},
     notes:'DOM and JS heap after GC from actual page; images are verified decoded, but GPU/native memory not included. Cold Metro navigation reported separately. User input event/click to DOM and double requestAnimationFrame includes browser waiting, not app-internal compute only. Dedicated synthetic browser context and zero external requests/page errors.',
   };
   output.budgetResults={
     warmPeopleQuery:output.warmPeopleQueryMs.p95<=750,warmPortrait:output.warmPortraitReadyMs.p95<=1000,
     pageExpansion:output.pageExpansionClickToPaintMs.p95<=1000,maxDomElements:Math.max(...snapshots.map(x=>x.elements))<=12000,
     resetHeap:output.resetHeapDeltaMiB<=20,globalSearch:output.globalSearchMs.p95<=1500,globalPortrait:output.globalPortraitReadyMs.p95<=1500,
   };
   console.log(JSON.stringify(output,null,2));
   if(process.env.GUANSHI_PORTRAIT_PERF_OUTPUT)fs.writeFileSync(process.env.GUANSHI_PORTRAIT_PERF_OUTPUT,JSON.stringify(output,null,2)+'\n');
   await finish();
   if(virtual){assert(output.warmPeopleQueryMs.p95<=750);assert(output.warmPortraitReadyMs.p95<=1000);if(!output.budgetResults.pageExpansion)console.warn('Measured paging P95 exceeds the 1000ms advisory target; reported unchanged.');assert(Math.max(...snapshots.map(x=>x.elements))<=12000);assert(output.resetHeapDeltaMiB<=20);}
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
