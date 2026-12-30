const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions['.ts'] = (m,f) => m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,esModuleInterop:true,target:9}}).outputText,f);
const { topicFrames } = require('../src/data/topics/atlas.ts');
const { eventArticles } = require('../src/data/eventArticles.ts');
const { readings } = require('../src/data/spring/zuo.ts');
const { springPerson, springSlug } = require('../src/data/spring/index.ts');
const { chromium } = require(process.env.GUANSHI_PLAYWRIGHT_MODULE || 'playwright-core');
const base = process.env.GUANSHI_WEB_URL || 'http://localhost:8081';
const storageKey = 'visual-shiji.learning-state.v2';
const blank = {favorites:[],readItems:[],recentItems:[],positions:{},positionHeadings:{},darkMode:false,fontScale:1,quiz:{},lastRound:null};
const errors = [];
const see = (p,text) => p.getByText(text,{exact: typeof text === 'string'}).filter({visible:true}).first().waitFor();
const btn = (p,name) => p.getByRole('button',{name,exact:typeof name==='string'}).filter({visible:true}).first();
async function go(p,path) { await p.goto(base+'/'+path,{timeout:90000}); await p.waitForSelector('[dir=auto]',{timeout:60000}); }
async function saved(p, predicate) { await p.waitForFunction(({key,code})=>Function('s','return '+code)(JSON.parse(localStorage.getItem(key))), {key:storageKey,code:predicate}); }
async function seed(p,state) { await go(p,''); await p.evaluate(({key,value})=>localStorage.setItem(key,JSON.stringify(value)),{key:storageKey,value:{...blank,...state}}); await p.reload(); }
const monitor = page => {page.setDefaultTimeout(22000); page.on('pageerror',e=>errors.push(String(e)));};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});
 try {
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const a=await context.newPage(); monitor(a);
  const song='person-'+springPerson('宋殇公');
  await seed(a,{favorites:[song],positions:{'shiji-014':210}});
  // B03: empty in-table filter must restore row 211, and notes must not set a table cursor.
  await go(a,'detail/shiji-014?original=1');
  await see(a,/原表第 211 行/);
  await a.getByRole('textbox',{name:'检索本表'}).fill('查无此词');
  await see(a,/本表未找到匹配行/);
  await btn(a,'清除').click();
  await see(a,/原表第 211 行/);
  await a.getByRole('tab',{name:'导读选译'}).click();
  await see(a,/上次读至原表第 211 行/);
  await a.reload();
  await saved(a,"s.positions['shiji-014']===210 && s.favorites.length===1");
  await go(a,'search'); await a.locator('input:visible').first().fill('太史公读春秋历谱谍');
  await a.locator('a[href*="/detail/shiji-014"]').first().click();
  await a.waitForURL(/detail\/shiji-014/);
  await a.getByRole('tab',{name:'导读选译'}).click();
  await see(a,/上次读至原表第 211 行/);
  await saved(a,"s.positions['shiji-014']===210");
  await go(a,'search'); await a.locator('input:visible').first().fill('前632年');
  await a.locator('a[href*="/detail/shiji-014"]').first().click();
  await see(a,/原表第 210 行/);
  await saved(a,"s.positions['shiji-014']===209");
  await btn(a,'清除').click(); await btn(a,'下一行').click();
  await see(a,/原表第 211 行/);
  await saved(a,"s.positions['shiji-014']===210");
  await seed(a,{favorites:[song],positions:{'shiji-014':999},recentItems:['shiji-014']});
  await go(a,'detail/shiji-014'); await see(a,/原阅读位置已失效/);
  await go(a,'me'); await btn(a,'最近浏览 / 在读 / 已读').click(); await see(a,/原位置已失效/);
  await saved(a,"s.positions['shiji-014']===999 && s.favorites.length===1");
  // B04: same-origin multi-page operations, both orderings, deletion and failed retry.
  await seed(a,{});
  const b=await context.newPage(); monitor(b);
  await go(a,'detail/'+song); await go(b,'search');
  await btn(a,'收藏').click(); await saved(a,"s.favorites.length===1");
  await b.locator('input:visible').first().fill('太子圉逃秦');
  await b.locator('a[href*="event-sp-yuzi"]').first().click();
  await saved(b,"s.favorites.length===1 && s.recentItems.includes('event-sp-yuzi')");
  await a.reload(); await btn(a,'取消收藏').waitFor();
  await btn(a,'取消收藏').click(); await saved(a,"s.favorites.length===0");
  await go(b,'detail/event-sp-huangchi');
  await saved(b,"s.favorites.length===0 && s.recentItems.includes('event-sp-huangchi')");
  await go(b,'detail/'+song); await btn(b,'收藏').click();
  await go(a,'detail/event-sp-yuzi'); await saved(a,"s.favorites.length===1");
  await go(a,'me'); await btn(a,'最近浏览 / 在读 / 已读').click(); await see(a,'清除最近浏览');
  await go(b,'review?topic=spring&relatedId=event-sp-tian');
  await btn(a,'清除最近浏览').click();
  await Promise.all([btn(a,'确认清除').click(),b.getByRole('radio').first().click()]);
  await saved(a,"s.recentItems.length===0 && Object.values(s.quiz).reduce((n,q)=>n+q.attempts,0)===1 && s.favorites.length===1");
  await b.reload(); await a.reload();
  await saved(a,"s.recentItems.length===0 && Object.values(s.quiz).reduce((n,q)=>n+q.attempts,0)===1");
  await go(b,'review?topic=spring&relatedId=event-sp-tian');
  await b.evaluate(key => {
    const original=Storage.prototype.setItem;
    Storage.prototype.setItem=function(k,v){ if(k===key){Storage.prototype.setItem=original;throw new Error('simulated storage failure');}return original.call(this,k,v); };
  },storageKey);
  await b.getByRole('radio').first().click();
  await see(b,/本机保存失败/);
  await btn(b,'重试').click();
  await saved(b,"Object.values(s.quiz).reduce((n,q)=>n+q.attempts,0)===2 && s.favorites.length===1");
  await go(a,'detail/event-sp-yuzi'); await go(a,'me'); await btn(a,'最近浏览 / 在读 / 已读').click();
  await go(b,'review?topic=spring&relatedId=event-sp-tian');
  // Answer commits before clearing; the reversed operation order must also preserve both changes.
  await b.getByRole('radio').first().click();
  await saved(b,"Object.values(s.quiz).reduce((n,q)=>n+q.attempts,0)===3");
  await btn(a,'清除最近浏览').click(); await btn(a,'确认清除').click();
  await saved(a,"s.recentItems.length===0 && Object.values(s.quiz).reduce((n,q)=>n+q.attempts,0)===3");
  await b.close();
  // B01, B05, B06, B07, B08: open actual visible reader evidence.
  await go(a,'detail/person-'+springPerson('太子友')); await see(a,/最终死因未能据此确定/);
  await go(a,'detail/event-sp-zhuan?section=4'); await see(a,/余眛之子.*诸樊之子/);
  await go(a,'detail/event-two-saints?section=2'); await see(a,/690年则不同/);
  let excerptChecks=0;
  for(const [key,pair] of Object.entries(readings)) {
    for(const [index,query] of pair.entries()){
      await go(a,'search'); await a.locator('input:visible').first().fill(query);
      const link=a.locator('a[href*="/detail/event-'+springSlug(key)+'"]').first();
      await link.waitFor(); assert.match(await link.getAttribute('href'),/excerpt=/);
      await link.click(); await see(a,/检索命中/);
      await see(a,index===0?'《左传》原句':'白话释义'); excerptChecks++;
    }
  }
  await go(a,'detail/'+song); await see(a,/宋殇公从本国继承竞争出发参与对郑行动/);
  for(const slug of ['eastward-move','sp-huangchi','julu']){
    await go(a,'detail/event-'+slug);
    await btn(a,/本文依据/).click();
    assert.equal(await a.getByText(/打开文献出处|需联网/).count(), 0);
    await a.getByText('离线查看原典　›',{exact:true}).first().click();
    await a.waitForURL(/detail\/(shiji-|chapter-)/);
  }
  // B02: explicit main frame selection, then every Spring frame at three mobile widths and zoom levels.
  await go(a,'unit?topic=states&view=map&anchor=sp-jinf');
  await see(a,/晋君最终退出诸侯序列/);
  await go(a,'unit?topic=spring&view=map&anchor=qihuan');
  await see(a,/齐桓公与管仲经营齐国的政治中心/);
  let mapChecks=0,selectedPoints=0;
  for(const width of [320,360,390]){
    await a.setViewportSize({width,height:844});
    await go(a,'unit?topic=spring&view=map');
    for(const frame of topicFrames.spring){
      await btn(a,frame.date+' '+frame.title).click();
      for(let zoom=1;zoom<=3;zoom++){
        const labels=await a.getByRole('button',{name:/^地图地点 /}).all();
        assert.equal(labels.length,frame.spots.length);
        const bounds=await Promise.all(labels.map(label=>label.locator('[dir=auto]').first().boundingBox()));
        for(let i=0;i<bounds.length;i++){
          assert.ok(bounds[i]&&bounds[i].width>0&&bounds[i].height>0,frame.title);
          for(let j=i+1;j<bounds.length;j++){
            const x=bounds[i],y=bounds[j];
            const overlapX=Math.min(x.x+x.width,y.x+y.width)-Math.max(x.x,y.x);
            const overlapY=Math.min(x.y+x.height,y.y+y.height)-Math.max(x.y,y.y);
            assert.ok(overlapX<=3||overlapY<=3,frame.title+' zoom '+zoom+' width '+width+' labels '+i+','+j+' overlap '+overlapX+','+overlapY);
          }
        }
        assert.ok(await a.locator('body').evaluate(el=>el.scrollWidth<=innerWidth+1),frame.title);
        for(const [name,slug,note] of frame.spots){
          await btn(a,'地图地点 '+name).click();
          if(note) await see(a,note);
          await a.locator('a[href*="/detail/event-'+slug+'"]').filter({visible:true}).first().waitFor();
          selectedPoints++;
        }
        if(zoom<3) await btn(a,'放大地名图').click();
        mapChecks++;
      }
    }
  }
  // B10: latest completed Anshi does not hide the valid Lingwu position.
  await seed(a,{recentItems:['event-anshi-rebellion','event-lingwu'],readItems:['event-anshi-rebellion'],positions:{'event-lingwu':2},positionHeadings:{'event-lingwu':eventArticles.lingwu.sections[2].title}});
  await go(a,'unit?topic=tang');
  const resume=a.getByRole('link',{name:/接着读第 3 节/}).first(); await resume.click();
  await a.waitForURL(/event-lingwu/); await see(a,eventArticles.lingwu.sections[2].title);
  assert.deepEqual(errors,[]);
  console.log('Review Web regressions passed:',{excerptChecks,mapChecks,selectedPoints,multiTab:true,tablePosition:true,resume:true});
  await context.close();
  const fallback=await browser.newContext({viewport:{width:390,height:844}});
  await fallback.addInitScript(()=>Object.defineProperty(navigator,'locks',{value:undefined,configurable:true}));
  const left=await fallback.newPage(),right=await fallback.newPage(); monitor(left); monitor(right);
  await Promise.all([go(left,'detail/event-sp-yuzi'),go(right,'detail/event-sp-huangchi')]);
  await Promise.all([btn(left,'收藏').click(),btn(right,'收藏').click()]);
  await saved(left,'s.favorites.length===2');
  await Promise.all([left.reload(),right.reload()]);
  await btn(left,'取消收藏').click();
  await saved(right,"s.favorites.length===1 && s.favorites.includes('event-sp-huangchi')");
  await fallback.close();
  assert.deepEqual(errors,[]);
  console.log('IndexedDB cross-tab fallback passed.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
