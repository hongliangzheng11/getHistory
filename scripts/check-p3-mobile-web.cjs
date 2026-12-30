const assert=require('node:assert/strict');
const {chromium}=require(process.env.GUANSHI_PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.GUANSHI_WEB_URL||'http://localhost:8091';
const key='visual-shiji.learning-state.v2';
const blank={favorites:[],readItems:[],recentItems:[],positions:{},positionHeadings:{},darkMode:false,fontScale:1,quiz:{},lastRound:null};
const routes=[['timeline','/'],['person','/detail/person-guanyu'],['article','/detail/event-tang-end'],['topic','/unit?topic=tang'],['search','/search'],['review','/review?topic=spring&relatedId=event-sp-tian'],['me','/me']];
(async()=>{
const targetFailures=[]; const browser=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});
try{
for(const width of (process.env.GUANSHI_P3_QUICK ? [320] : [320,390,480])) for(const darkMode of (process.env.GUANSHI_P3_QUICK ? [true] : [false,true])) for(const fontScale of (process.env.GUANSHI_P3_QUICK ? [1.24] : [1,1.24])){
 const ctx=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true});
 const errors=[],remote=[];
 await ctx.route('**/*',route=>route.request().url().startsWith(base+'/')||route.request().url()===base||/^(data|blob):/.test(route.request().url())?route.continue():(remote.push(route.request().url()),route.abort()));
 await ctx.addInitScript(({key,blank,darkMode,fontScale})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify({...blank,darkMode,fontScale}));},{key,blank,darkMode,fontScale});
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/Unexpected text node/.test(m.text()))errors.push(m.text());});page.setDefaultTimeout(20000);
 const target=async(name,locator)=>{
  await locator.waitFor();const r=await locator.boundingBox();
  if(!(r&&r.width>=43.5&&r.height>=43.5))targetFailures.push({width,darkMode,fontScale,name,rect:r});
 };
 for(const [route,path] of routes){
  await page.goto(base+path,{timeout:90000});await page.waitForSelector('[dir=auto]',{timeout:60000});
  if(route==='timeline'){
    await page.getByText(/第一次使用/).waitFor();
    await page.getByRole('button',{name:/学习进度如何计算/}).click();
    await page.getByText(/已读：手动标记/).waitFor();
    await page.getByRole('button',{name:/收起学习进度说明/}).click();
    await page.getByText(/已读：手动标记/).waitFor({state:'hidden'});
    await page.getByRole('button',{name:/春秋.*展开/}).first().click();
  }
  if(route==='search'){await page.locator('input:visible').first().fill('关羽');await page.locator('a[href*="/detail/person-guanyu"]').first().waitFor();}
  if(route==='person')await page.getByTestId('relationship-module').waitFor();
  if(route==='review')await page.getByRole('radio').first().waitFor();
  if(route==='me'){await page.getByRole('button',{name:'阅读设置',exact:true}).click();const b=process.env.GUANSHI_TEST_BACKUP_UI==='1'?page.getByRole('button',{name:/导出学习记录/}):page.getByRole('switch',{name:'夜间阅读'});await b.waitFor();await b.scrollIntoViewIfNeeded();}
  if(route==='timeline'){
   await target('timeline search',page.getByRole('link',{name:/搜索人物、事件、篇目/}).first());
   await target('timeline period',page.getByRole('button',{name:/春秋.*收起/}).first());
   await target('timeline granularity',page.getByRole('button',{name:/重大节点/}).first());
   await target('progress disclosure',page.getByRole('button',{name:/学习进度如何计算/}).first());
  } else if(route==='person'){
   await target('person favorite',page.getByRole('button',{name:'收藏'}).first());
   await target('relationship filter',page.getByTestId('relationship-module').getByRole('button',{name:'全部'}).first());
   await target('relationship node',page.getByTestId('relationship-node').first());
  } else if(route==='article'){
   await target('article favorite',page.getByRole('button',{name:'收藏'}).first());
  } else if(route==='topic'){
   for(const tab of await page.getByTestId('topic-navigation').getByRole('tab').all())await target('topic tab',tab);
  } else if(route==='search'){
   await target('search input',page.locator('input:visible').first());
   await target('search clear',page.getByRole('button',{name:'清除搜索内容'}));
   await target('search filter',page.getByRole('button',{name:'人物'}));
  } else if(route==='review'){
   for(const radio of await page.getByRole('radio').all())await target('review option',radio);
  } else if(route==='me'){
   await target('reduce type size',page.getByRole('button',{name:'缩小字号'}));
   await target('increase type size',page.getByRole('button',{name:'放大字号'}));
   if(process.env.GUANSHI_TEST_BACKUP_UI==='1'){
    await target('backup export',page.getByRole('button',{name:/导出学习记录/}));
    await target('backup import',page.getByRole('button',{name:/选择备份文件/}));
   }else{assert.equal(await page.getByRole('button',{name:/导出学习记录|选择备份文件/}).count(),0); }
   const sw=page.getByRole('switch',{name:'夜间阅读'});
   await target('night mode switch',sw);
   await sw.click();
   await page.waitForFunction(({key,darkMode})=>JSON.parse(localStorage.getItem(key)).darkMode!==darkMode,{key,darkMode});
   await sw.click();
   await page.waitForFunction(({key,darkMode})=>JSON.parse(localStorage.getItem(key)).darkMode===darkMode,{key,darkMode});
  }
  if(route!=='timeline'&&route!=='me')await target('go back',page.getByRole('button',{name:'返回'}).first());
  await page.waitForTimeout(150);
  const result=await page.evaluate(()=>{
    const view=innerWidth;
    const visible=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden';};
    const label=e=>(e.getAttribute('aria-label')||e.textContent||'').trim().replace(/\s+/g,' ').slice(0,45);
    const containedByScroll=e=>{for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){const css=getComputedStyle(p);if((css.overflowX==='auto'||css.overflowX==='scroll')&&p.clientWidth<p.scrollWidth-1)return true;}return false;};
    let overflow=[],small=[],clip=[];
    for(const e of document.querySelectorAll('[dir=auto], [role=button], [role=tab], [role=radio], a,input')){
     if(!visible(e))continue;const r=e.getBoundingClientRect();
     if((r.left<-2||r.right>view+2)&&!containedByScroll(e))overflow.push([label(e),Math.round(r.left),Math.round(r.right)]);
     if(e.matches('[role=button], [role=tab], [role=radio], a,input')&&r.top>=0&&r.bottom<=innerHeight&&!containedByScroll(e)&&Math.min(r.width,r.height)<43.5)small.push([label(e),Math.round(r.width),Math.round(r.height)]);
     if(e.matches('[dir=auto]')&&e.scrollWidth>e.clientWidth+2&&!e.closest('svg')&&getComputedStyle(e).textOverflow!=='ellipsis')clip.push([label(e),e.clientWidth,e.scrollWidth]);
    }
    return {view,doc:document.documentElement.scrollWidth,overflow:overflow.slice(0,8),small:small.slice(0,15),clip:clip.slice(0,10)};
  });
  assert.equal(result.doc,result.view,'document horizontal overflow '+route);
  assert.deepEqual(result.overflow,[],'unexpected overflow '+route);
  assert.deepEqual(result.clip,[],'clipped text '+route);
  if(route==='article'){
    const expected=16*fontScale;
    const sizes=await page.locator('[dir=auto]').evaluateAll(nodes=>nodes.filter(n=>n.textContent.length>40).map(n=>parseFloat(getComputedStyle(n).fontSize)));
    assert.ok(sizes.some(n=>Math.abs(n-expected)<0.2),'article font scale not applied');
  }
  console.log(width,darkMode?'dark':'light',fontScale,route,JSON.stringify(result));
  if(process.env.GUANSHI_P3_EVIDENCE_DIR&&width===320&&darkMode&&fontScale===1.24)await page.screenshot({path:process.env.GUANSHI_P3_EVIDENCE_DIR+'/web-320-dark-large-'+route+'.png'});
 }
 assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);assert.deepEqual(targetFailures,[],"key target dimensions");console.log('errors',JSON.stringify(errors),'remote',remote.length);
 await ctx.close();
}
assert.deepEqual(targetFailures,[],'key target dimensions');
console.log('P3 mobile web '+(process.env.GUANSHI_P3_QUICK?7:84)+' route/theme/width/font profiles verified; local only, no page errors; novice guide, progress disclosure, actual reader font scale and geometry checked.');
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
