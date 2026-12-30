const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(m,p)=>m._compile(ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:{module:1,target:9,esModuleInterop:true}}).outputText,p);
const {chromium}=require(process.env.GUANSHI_PLAYWRIGHT_MODULE||'playwright-core');
const {KNOWLEDGE_QUESTIONS,QUIZ_QUESTIONS}=require('../src/data/quiz.ts'),{DEFAULT_STATE,recordAnswer,localDay,scopedReview}=require('../src/context/learning.ts'),{eventContractById}=require('../src/data/eventContract.ts');
const base=process.env.GUANSHI_WEB_URL||'http://localhost:8205',key='visual-shiji.learning-state.v2',today=localDay();
const old=QUIZ_QUESTIONS.find(x=>x.id==='dazexiang');
const q=KNOWLEDGE_QUESTIONS.find(q=>q.anchor&&scopedReview(DEFAULT_STATE,today,'recommended',q.relatedId).questions[0]?.id===q.id);
assert(q);const row=eventContractById.get(q.relatedId),section=row.sectionRefs.find(s=>s.title===q.anchor);
(async()=>{const browser=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});let count=0;try{
 for(const [width,dark,fontScale] of [[320,true,1.24],[390,false,1],[480,true,1.24]]){
  let initial=recordAnswer({...DEFAULT_STATE,readItems:['event-chen-she'],recentItems:['event-chen-she'],favorites:['event-chen-she'],positions:{'event-chen-she':1},darkMode:dark,fontScale},old.id,true,today);const remote=[],errors=[];
  const ctx=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true});await ctx.addInitScript(({key,initial})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(initial));},{key,initial});
  await ctx.route('**/*',r=>{const u=new URL(r.request().url());if(/^https?:$/.test(u.protocol)&&u.origin!==new URL(base).origin){remote.push(u.href);return r.abort();}return r.continue();});
  const p=await ctx.newPage();p.on('pageerror',e=>errors.push(String(e)));p.setDefaultTimeout(45000);
  const go=async route=>{await p.goto(base+route,{timeout:90000});};
  const check=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),p.url()+' overflow '+width);
  await go('/review?relatedId='+q.relatedId);await p.getByText(q.question,{exact:true}).waitFor();await p.getByRole('radio').nth((q.answer+1)%3).click();
  await p.getByTestId('quiz-option-explanations').waitFor();for(const text of q.optionExplanations)await p.getByTestId('quiz-option-explanations').getByText(new RegExp(text.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&'))).waitFor();await check();
  await p.waitForFunction(({key,id})=>JSON.parse(localStorage.getItem(key)).quiz[id]?.lastCorrect===false,{key,id:q.id});
  await p.getByRole('link',{name:/回看事件 · 定位小节/}).first().click();await p.waitForURL(u=>u.pathname==='/detail/'+q.relatedId&&u.searchParams.get('section')===String(section.index));await p.getByText(section.title,{exact:true}).first().waitFor();await p.goBack();await p.getByTestId('quiz-option-explanations').waitFor();
  await go('/me');const weak=p.getByTestId('weak-article-review');await weak.getByText(row.event.title,{exact:true}).waitFor();await weak.getByText('最近答错',{exact:true}).waitFor();
  await p.getByText(/已读 1\/482 · 已做题 2 · 初步掌握 0\/482/).waitFor();await check();
  await weak.getByTestId('weak-article-reading').first().click();await p.waitForURL(u=>u.pathname==='/detail/'+q.relatedId&&u.searchParams.get('section')===String(section.index));
  await go('/me');await weak.getByTestId('weak-article-practice').first().click();await p.getByText(q.question,{exact:true}).waitFor();const radios=p.getByRole('radio');const correct=radios.filter({hasText:q.options[q.answer]});assert.equal(await radios.nth(q.answer).filter({hasText:q.options[q.answer]}).count(),0);await correct.click();await p.getByText('答对了',{exact:true}).waitFor();await p.getByTestId('quiz-option-explanations').waitFor();
  await p.waitForFunction(({key,id,old})=>{const s=JSON.parse(localStorage.getItem(key));return s.quiz[id]?.lastCorrect===true&&s.quiz[id].attempts===2&&s.quiz[old]?.attempts===1&&s.favorites.includes('event-chen-she')&&s.readItems.includes('event-chen-she')&&s.positions['event-chen-she']===1;},{key,id:q.id,old:old.id});
  await go('/me');assert.equal(await p.getByTestId('weak-article-review').count(),0);assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);await ctx.close();count++;console.log('P3 quiz',width,dark,fontScale,q.id,'wrong -> exact source -> back -> weak review -> correct -> persisted old IDs passed');
 }
 console.log('Knowledge quiz mobile profiles '+count+' passed');
} finally {await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1;});
