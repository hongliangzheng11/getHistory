const assert = require('node:assert/strict');
const { chromium } = require(process.env.GUANSHI_PLAYWRIGHT_MODULE || 'playwright-core');
const base = process.env.GUANSHI_WEB_URL || 'http://localhost:8081';
const storageKey = 'visual-shiji.learning-state.v2';
(async()=>{
 const browser = await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});
 try {
   for(const [width,darkMode,fontScale] of [[320,true,1.24],[390,false,1],[480,false,1.24]]) {
     const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true});
     const remote=[],errors=[],images=[];
     await context.addInitScript(({storageKey,darkMode,fontScale})=>localStorage.setItem(storageKey,JSON.stringify({favorites:[],readItems:[],recentItems:[],positions:{},positionHeadings:{},darkMode,fontScale,quiz:{},lastRound:null})),{storageKey,darkMode,fontScale});
     await context.route('**/*',r=>{if(r.request().url().startsWith(base+'/'))return r.continue();remote.push(r.request().url());return r.abort()});
     const p=await context.newPage();p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(/\/person-confucius(?:\.[a-f0-9]+)?\.jpg(?:[?#]|$)/i.test(r.url()))images.push(r.status())});
     await p.goto(base+'/people');await p.getByText('人物索引',{exact:true}).first().click();await p.getByRole('textbox').first().fill('孔子');
     await p.getByTestId('person-image-person-confucius').filter({visible:true}).waitFor();
     await p.getByTestId('portrait-label-person-confucius').getByText('后世画像',{exact:true}).waitFor();
     const avatar=p.getByTestId('person-avatar-person-confucius');
     await avatar.click();await p.waitForURL(/detail\/person-confucius/);
     await p.getByTestId('person-image-person-confucius').filter({visible:true}).waitFor();
     await p.getByText('传统历史形象，不代表本人真实容貌',{exact:true}).waitFor();
     assert.equal(await p.getByText('CC BY 4.0',{exact:false}).count(),0);
     await p.getByRole('button',{name:/图像出处与版权/}).click();
     await p.getByText('CC BY 4.0',{exact:false}).first().waitFor();
     await p.getByText('中畫00032800010',{exact:false}).first().waitFor();
     assert.equal(await p.locator('a[href^="https://"],a[href^="http://"]').evaluateAll(a=>a.filter(e=>!e.href.startsWith(location.origin+'/')).length),0);
     assert.ok(images.some(s=>s===200||s===304), 'offline image response');
     assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
     await p.goto(base+'/detail/person-shun');await p.getByTestId('person-seal-person-shun').filter({visible:true}).waitFor();await p.getByText('暂无收录肖像',{exact:true}).waitFor();
     assert.equal(await p.getByRole('button',{name:/图像出处与版权/}).count(),0);
     await p.goto(base+'/people');await p.getByText('人物索引',{exact:true}).first().click();await p.getByRole('textbox').first().fill('孙武');await p.getByTestId('person-avatar-person-sunwu').waitFor();await p.getByTestId('person-avatar-person-sun-wu-revolution').waitFor();
     assert.deepEqual(remote,[]);assert.deepEqual(errors,[]);await context.close();
   }
   const c=await browser.newContext({viewport:{width:390,height:844}});await c.route('**/*',r=>/\/person-confucius(?:\.[a-f0-9]+)?\.jpg(?:[?#]|$)/i.test(r.request().url())?r.abort():r.continue());const p=await c.newPage();await p.goto(base+'/detail/person-confucius');await p.getByTestId('person-seal-person-confucius').filter({visible:true}).waitFor();await p.getByText('图像未能显示',{exact:true}).waitFor();assert.equal(await p.getByTestId('person-image-person-confucius').filter({visible:true}).count(),0);await c.close();
   console.log('Portrait pilot: 3 mobile configurations, local historical image, labels/credit, no-image, same-name identities, blocked asset fallback, zero external requests.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
