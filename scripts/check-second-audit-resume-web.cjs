const assert=require('node:assert/strict');
const {chromium}=require(process.env.GUANSHI_PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.GUANSHI_WEB_URL||'http://localhost:8107';
const key='visual-shiji.learning-state.v2';
const blank={favorites:[],readItems:[],recentItems:[],positions:{},positionHeadings:{},adjustedPositions:[],darkMode:false,fontScale:1,quiz:{},lastRound:null};
(async()=>{const b=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});
try{
for(const [id,position,title] of [['chapter-xiangyu',0,'\u9879\u7fbd\u672c\u7eaa'],['chapter-xiangyu',4,'\u9879\u7fbd\u672c\u7eaa'],['shiji-016',4,'\u79e6\u695a\u4e4b\u9645\u6708\u8868'],['event-ae-shang-wuding',2,'\u6b66\u4e01']]){
const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
await c.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
await c.addInitScript(({key,blank,id,position})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({...blank,favorites:[id],recentItems:[id],positions:{[id]:position}}));},{key,blank,id,position});
const p=await c.newPage();p.setDefaultTimeout(25000);
await p.goto(base+'/me',{timeout:90000});await p.getByText('最近浏览 / 在读 / 已读',{exact:true}).click();await p.getByRole('tab',{name:'在读',exact:true}).click();
await p.getByRole('button',{name:new RegExp(title)}).first().click();
await p.waitForURL(/\/detail\//);
if(id.startsWith('event-'))assert.match(p.url(),new RegExp('section='+position));
else{
assert.match(p.url(),/original=1/);
await p.getByText('\u6536\u8d77\u53e4\u6587',{exact:false}).first().waitFor();
if(id==='shiji-016')await p.getByText(new RegExp('\u539f\u8868\u7b2c '+(position+1)+' \u884c')).first().waitFor();
await p.reload();await p.getByText('\u6536\u8d77\u53e4\u6587',{exact:false}).first().waitFor();
await p.goto(base+'/me');await p.getByText('我的收藏与时间轴',{exact:true}).click();await p.getByText('\u6211\u7684\u6536\u85cf',{exact:true}).waitFor();await p.getByRole('button',{name:new RegExp(title)}).last().click();
await p.waitForURL(/\/detail\//);assert.doesNotMatch(p.url(),/original=1/);
}
await c.close();console.log('my reading resume',id,position,'passed');
}
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
