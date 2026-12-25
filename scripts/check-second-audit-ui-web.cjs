const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.GUANSHI_PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.GUANSHI_WEB_URL||'http://localhost:8109', output=process.env.GUANSHI_UI_EVIDENCE_DIR;
async function size(locator,label){await locator.first().waitFor();const r=await locator.first().boundingBox();assert.ok(r&&r.width>=43.5&&r.height>=43.5,label+' '+JSON.stringify(r));return [Math.round(r.width),Math.round(r.height)];}
(async()=>{const b=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});let profiles=0;
try{for(const [width,darkMode,fontScale] of [[320,true,1.24],[390,false,1],[480,false,1.24]]){
const ctx=await b.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true});
await ctx.addInitScript(({darkMode,fontScale})=>{if(!localStorage.getItem('visual-shiji.learning-state.v2'))localStorage.setItem('visual-shiji.learning-state.v2',JSON.stringify({favorites:[],readItems:[],recentItems:[],positions:{},positionHeadings:{},darkMode,fontScale,quiz:{},lastRound:null}));},{darkMode,fontScale});
let remote=0,errors=[];await ctx.route('**/*',r=>{if(r.request().url().startsWith(base+'/'))return r.continue();remote++;return r.abort()});
const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(30000);
const go=async r=>{await p.goto(base+r,{timeout:90000});await p.waitForSelector('[dir=auto]');}
const evidence=async name=>{assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' overflow');if(output){fs.mkdirSync(output,{recursive:true});await p.screenshot({path:path.join(output,name+'-'+width+'-'+(darkMode?'dark':'light')+'-'+fontScale+'.png')});}profiles++};
await go('/people');console.log('people',width,await size(p.getByRole('button',{name:/\u8bfb\u751f\u5e73/}),'person foot'));await evidence('people');
await go('/chapters');console.log('table/book',width,await size(p.getByRole('button',{name:'\u8868',exact:true}),'table chip'),await size(p.getByRole('button',{name:'\u4e66',exact:true}),'book chip'));await evidence('chapters');
await go('/search');await p.locator('input:visible').first().fill('\u5173\u7fbd');await p.locator('a[href*="person-guanyu"]').first().waitFor();await evidence('search');
await go('/detail/chapter-xiangyu');await p.getByText('A+', {exact:true}).first().waitFor();await size(p.getByRole('button',{name:/\u589e\u5927\u5b57\u53f7/}),'font plus');await evidence('chapter');
await go('/');await p.getByRole('button',{name:'\u5546 \u5c55\u5f00',exact:true}).click();const note=p.getByRole('button',{name:/\u65f6\u671f\u8bf4\u660e\u4e0e\u7eaa\u5e74\u4f9d\u636e/});await size(note,'period disclosure');await note.click();await p.getByRole('button',{name:/\u6536\u8d77\u65f6\u671f\u8bf4\u660e/}).waitFor();await evidence('period-note');
await go('/unit?topic=spring');const tabs=p.getByRole('tab');assert.ok(await tabs.count()>=6);await size(tabs,'topic tab');await evidence('spring');
await go('/unit?topic=tang');await size(p.getByRole('tab'),'tang tab');await evidence('tang');
await go('/review?topic=spring');await size(p.getByRole('radio'),'review option');await evidence('review');
await go('/me');await evidence('me');
assert.deepEqual(errors,[]);assert.equal(remote,0);await ctx.close();
}console.log('Second audit UI mobile profiles:',profiles,'no page overflow, catalog/detail/topic controls >=44, period disclosure, offline.');}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
