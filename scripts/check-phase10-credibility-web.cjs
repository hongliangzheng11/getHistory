const assert=require('node:assert/strict'),{chromium}=require(process.env.GUANSHI_PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.GUANSHI_WEB_URL||'http://127.0.0.1:8220';
(async()=>{const browser=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});try{
for(const [width,dark,fontScale] of [[320,true,1.24],[390,false,1],[480,false,1.24]]){
 const ctx=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true});const errors=[],remote=[];
 await ctx.addInitScript(({dark,fontScale})=>localStorage.setItem('visual-shiji.learning-state.v2',JSON.stringify({favorites:[],readItems:[],recentItems:[],positions:{},positionHeadings:{},darkMode:dark,fontScale,quiz:{},lastRound:null})),{dark,fontScale});
 await ctx.route('**/*',r=>{const u=new URL(r.request().url());if(/^https?:$/.test(u.protocol)&&u.origin!==new URL(base).origin){remote.push(u.href);return r.abort();}return r.continue();});
 const p=await ctx.newPage();p.on('pageerror',e=>errors.push(String(e)));
 const check=async()=>{assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'horizontal overflow');assert.doesNotMatch(await p.locator('body').innerText(),/本轮核对|尚未逐条复核|本轮定位|原链接/);assert.equal(await p.locator('a[href^="https://"]').count(),0);};
 const click=async(text)=>p.getByRole('button',{name:text}).first().click();
 await p.goto(base+'/stories');await p.getByTestId('story-case-event-red-cliffs/grass-boat').waitFor();await p.getByText(/92 条辨析/).waitFor();
 await click('文学演绎');await p.getByText(/4 条辨析/).waitFor();
 const input=p.getByLabel('搜索史实与故事');await input.fill('草船借箭');await p.getByText(/1 条辨析/).waitFor();
 const grass=p.getByTestId('story-case-event-red-cliffs/grass-boat');await grass.getByRole('button',{name:'出处与原典'}).click();await grass.getByTestId('audit-claim-source').filter({hasText:'吴主传'}).first().waitFor();
 await check();await grass.getByRole('link',{name:/阅读正文/}).click();await p.waitForURL(u=>u.pathname==='/detail/event-red-cliffs'&&u.searchParams.get('section')==='5'&&u.searchParams.get('paragraph')==='2');
 await p.getByText(/曹军的船，究竟是谁烧的/).first().waitFor();
 await check();
 await p.goto(base+'/stories');await click('传说故事');await p.getByLabel('搜索史实与故事').fill('烽火戏诸侯');
 const beacon=p.getByTestId('story-case-event-zz-you-succession/beacon');await beacon.getByRole('button',{name:'出处与原典'}).click();
 await beacon.getByRole('link',{name:/离线查看原典/}).first().click();await p.waitForURL(u=>u.pathname.startsWith('/detail/shiji-')&&u.searchParams.get('original')==='1'&&u.searchParams.has('block'));await check();
 await p.goto(base+'/stories');await click('依据不足');await p.getByText(/212 条辨析/).waitFor();await p.getByLabel('搜索史实与故事').fill('史朝义');const corrected=p.getByTestId('story-case-event-end-rebellion/ts-3');await corrected.waitFor();await corrected.getByRole('button',{name:'出处与原典'}).click();await corrected.getByTestId('audit-claim-source').filter({hasText:'资治通鉴考异'}).first().waitFor();await check();
 for(const [id,label] of [['event-ae-shang-fuhao','考古证据'],['event-poets','学界观点'],['event-end-rebellion','依据不足']]){
  await p.goto(base+'/detail/'+id);await p.getByRole('button',{name:/本文依据/}).first().click();await p.getByRole('button',{name:/关键结论与依据/}).first().click();await p.getByTestId('claim-credibility-label').filter({hasText:label}).first().waitFor();await check();
 }
 assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);await ctx.close();console.log('Phase10 actual mobile page '+width+'px dark='+dark+' font='+fontScale+' passed');
}
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});