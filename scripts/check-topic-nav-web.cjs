const assert = require('node:assert/strict');
const { chromium } = require(process.env.GUANSHI_PLAYWRIGHT_MODULE || 'playwright-core');
const base = process.env.GUANSHI_WEB_URL || 'http://localhost:8081';
const ids=['origins','spring','states','chu','han','three','division','tang','song','empire','qing','modern'];
(async()=>{
 const browser = await chromium.launch({executablePath: process.env.GUANSHI_CHROME_PATH,headless:true});
 let checks=0;
 try {
  for(const width of [320,360,390]){
   const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true});
   await context.route('**/*', route => new URL(route.request().url()).origin===new URL(base).origin?route.continue():route.abort());
   const page=await context.newPage(); const errors=[];
   page.on('pageerror',err=>errors.push(err.message));
   for(const id of width===360?['tang','qing','spring']:ids){
    await page.goto(base+'/unit?topic='+id,{timeout:90000});
    const nav=page.getByTestId('topic-navigation');
    await nav.waitFor({state:'visible',timeout:90000});
    assert.equal(await nav.getByRole('tab').count(),id==='spring'?8:6);
    const scroll=async amount=>nav.evaluate((el,n)=>{
      for(let p=el.parentElement;p;p=p.parentElement){
       if(p.scrollHeight>p.clientHeight+50 && /auto|scroll/.test(getComputedStyle(p).overflowY)){
        p.scrollTop=n;return true;
       }
      }return false;
    },amount);
    assert.ok(await scroll(520),id+' scroll host');
    await page.waitForFunction(()=>document.querySelector('[data-testid=topic-navigation]').getBoundingClientRect().bottom<40);
    assert.ok(await scroll(0),id+' restore');
    await nav.getByRole('tab',{name:'地图',exact:true}).click();
    await page.getByText(id==='tang'?/选择疆域、藩镇或事件地点/:/按时期、地点或事件阅读/).waitFor({state:'visible'});
    assert.ok(await page.locator('body').evaluate(el=>el.scrollWidth<=innerWidth+1),id+' horizontal overflow at '+width);
    await nav.getByRole('tab',{name:'脉络',exact:true}).click();
    await page.getByText(id==='tang'?/选择疆域、藩镇或事件地点/:/按时期、地点或事件阅读/).waitFor({state:'hidden'});
    checks++;
    console.log(id,width);
   }
   assert.deepEqual(errors,[]);
   await context.close();
  }
  console.log('Unified topic navigation: '+checks+' routes/viewport combinations; navigation scrolls away; map and path panels switch; external requests blocked.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
