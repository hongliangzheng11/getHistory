const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,esModuleInterop:true,target:9}}).outputText,f);
const {QUIZ_QUESTIONS}=require('../src/data/quiz.ts'),{eventArticles}=require('../src/data/eventArticles.ts');
const {chromium}=require(process.env.GUANSHI_PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.GUANSHI_WEB_URL||'http://localhost:8112',key='visual-shiji.learning-state.v2';
(async()=>{const browser=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});
try{const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});let remote=0,errors=[];
await c.route('**/*',r=>{if(r.request().url().startsWith(base+'/'))return r.continue();remote++;return r.abort();});
const p=await c.newPage();p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(e.message));
for(const slug of ['sp-xuge','ws-wuqi-chu','partisan-ban']){
 const q=QUIZ_QUESTIONS.find(item=>item.id==='p1-fact-'+slug);assert(q);
 const section=eventArticles[slug].sections.findIndex(s=>s.title===q.anchor);assert.ok(section>=0);
 await p.goto(base+'/review?relatedId='+q.relatedId,{timeout:90000});await p.getByText(q.question,{exact:true}).first().waitFor();
 assert.equal(await p.getByRole('radio').count(),3);
 await p.getByRole('radio').nth(q.answer).click();await p.getByText(q.explanation,{exact:true}).first().waitFor();
 await p.waitForFunction(({key,id})=>JSON.parse(localStorage.getItem(key)||'null')?.quiz?.[id]?.lastCorrect===true,{key,id:q.id});
 await p.getByRole('link',{name:/\u56de\u770b\u4e8b\u4ef6.*\u5b9a\u4f4d\u5c0f\u8282/}).first().click();
 await p.waitForURL(new RegExp('section='+section));await p.getByText(q.anchor,{exact:false}).first().waitFor();
 console.log('Reviewed question via actual practice, answer persisted and internal evidence link:',q.id,section);
}
await p.reload();await p.waitForFunction(({key})=>Object.keys(JSON.parse(localStorage.getItem(key)||'{}').quiz||{}).length===3,{key});assert.deepEqual(errors,[]);assert.equal(remote,0);await c.close();
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
