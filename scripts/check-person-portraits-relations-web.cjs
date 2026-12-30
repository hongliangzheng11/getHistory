const assert=require('node:assert/strict');
const manifest=require('../assets/person-portraits/manifest.json');
const {chromium}=require(process.env.GUANSHI_PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.GUANSHI_WEB_URL||'http://localhost:8081';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});
 try{
 for(const [width,darkMode,fontScale] of [[320,true,1.24],[390,false,1],[480,false,1.24]]){
  const ctx=await b.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true});
  await ctx.addInitScript(({darkMode,fontScale})=>{if(!localStorage.getItem('visual-shiji.learning-state.v2'))localStorage.setItem('visual-shiji.learning-state.v2',JSON.stringify({favorites:[],readItems:[],recentItems:[],positions:{},positionHeadings:{},darkMode,fontScale,quiz:{},lastRound:null}));},{darkMode,fontScale});
  const errors=[],remote=[];await ctx.route('**/*',r=>{if(r.request().url().startsWith(base+'/'))return r.continue();remote.push(r.request().url());return r.abort()});
  const p=await ctx.newPage();p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(String(e.message)));
  const rel=()=>p.getByTestId('relationship-module').filter({visible:true});
  const node=id=>rel().getByTestId('relationship-node').filter({has:p.getByTestId('person-avatar-'+id+'-relation')});
  await p.goto(base+'/people');await p.getByText('人物索引',{exact:true}).first().click();await p.getByRole('textbox').first().fill('刘邦');await p.getByTestId('person-avatar-person-liubang').filter({visible:true}).click();await p.waitForURL(/detail\/person-liubang/);
  await rel().getByTestId('person-image-person-liubang-relation').waitFor();
  await rel().getByTestId('person-image-person-hanxin-relation').waitFor();
  await rel().getByTestId('person-seal-person-li-yiji-relation').waitFor();
  await rel().getByTestId('portrait-label-person-hanxin-relation').getByText('后世画像',{exact:true}).waitFor();
  const box=await rel().evaluate(el=>{const a=el.getBoundingClientRect();return a.left>=-1&&a.right<=innerWidth+1&&[...el.querySelectorAll('[data-testid="relationship-node"]')].every(n=>{const b=n.getBoundingClientRect();return b.left>=a.left-1&&b.right<=a.right+1&&b.top>=a.top-1&&b.bottom<=a.bottom+1;});});assert.ok(box,'relation layout '+width);
  const startLength=await p.evaluate(()=>history.length);
  for(let i=0;i<12;i++){const id=i%2?'person-liubang':'person-hanxin';await node(id).click();await p.waitForURL(new RegExp('/detail/'+id));}
  assert.ok((await p.evaluate(()=>history.length))<=startLength+1,'relationship image navigation stack');
  await node('person-hanxin').evaluate(el=>{el.click();el.click();el.click()});
  await p.waitForURL(/detail\/person-hanxin/);
  await p.getByRole('button',{name:'返回',exact:true}).filter({visible:true}).first().click();await p.waitForURL(/\/people$/);
  await p.getByRole('textbox').first().waitFor();
  assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);await ctx.close();
 }
 const ctx=await b.newContext({viewport:{width:390,height:844}});const file=manifest.find(r=>r.personId==='person-hanxin').file;await ctx.route('**/*',r=>((u)=>{const name=new URL(u).pathname.split('/').pop();const i=file.lastIndexOf('.');return name===file||(name.startsWith(file.slice(0,i)+'.')&&name.endsWith(file.slice(i)));})(r.request().url())?r.abort():r.continue());const p=await ctx.newPage();await p.goto(base+'/detail/person-liubang');const rel=p.getByTestId('relationship-module');await rel.getByTestId('person-seal-person-hanxin-relation').waitFor();assert.equal(await rel.getByTestId('person-image-person-hanxin-relation').count(),0);await ctx.close();
 console.log('Relationship portraits: 3 mobile profiles, mixed images/seals, 36 relation transitions + triple clicks, one Back to original list, asset failure fallback, zero external.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
