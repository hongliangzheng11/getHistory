const assert=require('node:assert/strict');
const {chromium}=require(process.env.GUANSHI_PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.GUANSHI_WEB_URL||'http://localhost:8092';
(async()=>{const browser=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});try{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 let external=0;await context.route('**/*',route=>{if(route.request().url().startsWith(base+'/')||route.request().url()===base)return route.continue();external++;return route.abort();});
 const page=await context.newPage();page.setDefaultTimeout(20000);
 const ready=async path=>{await page.goto(base+path,{timeout:90000});};
 const order=async (a,b)=>{await page.locator('a[href*="/detail/'+a+'"]').first().waitFor();await page.locator('a[href*="/detail/'+b+'"]').first().waitFor();const result=await page.locator('a[href*="/detail/"]').evaluateAll((items,[x,y])=>{const ids=items.map(i=>i.getAttribute('href'));return ids.findIndex(i=>i.includes(x))<ids.findIndex(i=>i.includes(y));},[a,b]);assert.ok(result,a+' order before '+b);};
 await ready('/');await page.getByRole('button',{name:'\u79e6 \u00b7 \u5e1d\u56fd \u5c55\u5f00',exact:true}).click();
 await order('event-julu','event-entry');
 await ready('/');await page.getByRole('button',{name:'商 展开',exact:true}).click();
 await order('event-ae-shang-wuding','event-shang-end');
 await ready('/');await page.getByRole('button',{name:'宋辽夏金 展开',exact:true}).click();
 await order('event-me-song-jiaozi','event-yashan');
 await order('event-me-song-exam','event-chanyuan');
 await ready('/');await page.getByRole('button',{name:'隋唐 展开',exact:true}).click();
 await page.locator('a[href*="/detail/event-ae-zhaozhou"]').first().waitFor();
 for(const [year,id] of [['1023','event-me-song-jiaozi'],['452','event-me-yungang'],['1773','event-ae-siku']]){
   await ready('/search');await page.getByRole('textbox',{name:'搜索人物、事件或篇目'}).fill(year);
   await page.locator('a[href*="/detail/'+id+'"]').first().waitFor();
   await page.getByText('约略纪年范围',{exact:false}).first().waitFor();
 }
 await ready('/detail/event-western-end');const onward=page.getByRole('link',{name:/下一重大节点/});
 await onward.waitFor();assert.match(await onward.getAttribute('href'),/event-eastward-move/);
 await onward.click();await page.waitForURL(/event-eastward-move/);
 await page.getByRole('link',{name:/上一重大节点/}).waitFor();
 // Concurrent polities have their own period membership but not a reversed global path.
 await ready('/detail/event-me-wuyue');
 const liao=page.getByRole('link',{name:/下一重大节点/});await liao.waitFor();
 assert.match(await liao.getAttribute('href'),/event-me-liao-administration/);
 await liao.click();await page.waitForURL(/event-me-liao-administration/);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 // No external HTTP/S navigation. Metro development websocket is not an app external request.
 assert.equal(external,0);await context.close();
 console.log('P1 mobile Web: Shang/Song history order, Tang insert, three year searches, cross-period major navigation, no external requests passed.');
}finally{await browser.close();}})().catch(error=>{console.error(error);process.exitCode=1;});
