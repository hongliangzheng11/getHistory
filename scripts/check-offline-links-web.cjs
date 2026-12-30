const assert = require('node:assert/strict');
const { chromium } = require(process.env.GUANSHI_PLAYWRIGHT_MODULE || 'playwright-core');
const base = process.env.GUANSHI_WEB_URL || 'http://localhost:8081';
(async()=> {
 const browser = await chromium.launch({ executablePath: process.env.GUANSHI_CHROME_PATH, headless:true });
 try {
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 let intercepted=0, checked=0;
 await context.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(url.origin===new URL(base).origin) return route.continue();
   intercepted++;return route.abort();
 });
 const p=await context.newPage();
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const audit=async()=> {
   const external=await p.locator('a[href]').evaluateAll(links=>links.map(a=>a.href).filter(h=>!h.startsWith(location.origin+'/')));
   assert.deepEqual(external,[],p.url());
   assert.equal(await p.getByText(/打开文献出处|查看馆藏图版与说明|需联网|外部页面需要联网/).count(),0,p.url());
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),p.url());
   checked++;
 };
 const go=async(route)=>{await p.goto(base+'/'+route,{timeout:90000});await p.waitForSelector('[dir=auto]');};
 for(const route of ['','topics','modal','search','detail/person-guanyu','detail/shiji-014?original=1','detail/shiji-001?original=1','unit?topic=tang&view=early-map','unit?topic=tang&view=territory','unit?topic=tang&view=gallery']){
   await go(route);await audit();
 }
 for(const topic of ['origins','spring','states','chu','han','three','division','tang','song','empire','qing','modern']){
   await go('unit?topic='+topic);await p.getByRole('tab',{name:'图录',exact:true}).click();await audit();
   await p.getByRole('tab',{name:'地图',exact:true}).click();await audit();
 }
 for(const id of ['eastward-move','sp-huangchi','julu','zhaojun-heqin','northern-wei-land','song-movable-type','republic-fabi']){
   await go('detail/event-'+id);
   await p.getByRole('button',{name:/本文依据/}).click();
   await audit();
   for(const name of [/关键结论与依据/,/其他资料辨析/]){const nested=p.getByRole('button',{name});if(await nested.count()){await nested.first().click();await audit();}}
   assert.ok(await p.locator('[data-testid="evidence-checked"], [data-testid="evidence-pending"], [data-testid="audit-claim-source"]').count()>0, 'Visible source records remain in primary or explicitly classified source folds: '+id);
 }
 await go('detail/event-eastward-move');
 await p.getByRole('button',{name:/本文依据/}).click();
 const local=p.getByText('离线查看原典　›',{exact:true}).first();
 await local.click();await p.waitForURL(/detail\/(shiji-|chapter-)/);await audit();
 assert.deepEqual(errors,[]);
 console.log('Verified offline/no-external-navigation:',checked,'page states;',intercepted,'external requests blocked; local source jump passed.');
 await context.close();
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
