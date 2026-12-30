/* Real mobile-web smoke with synthetic, isolated state; no remote requests. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1,esModuleInterop:true}}).outputText,f);
const {chromium}=require(process.env.GUANSHI_PLAYWRIGHT_MODULE||'playwright-core');
const {DEFAULT_STATE,localDay,recordAnswer}=require('../src/context/learning.ts');
const {QUIZ_QUESTIONS,masteryEventId}=require('../src/data/quiz.ts');
const {orderedUnits}=require('../src/data/topicOrder.ts');
const {progressIndex}=require('../src/context/progress.ts');
const base=process.env.GUANSHI_WEB_URL||'http://localhost:8091';
const key='visual-shiji.learning-state.v2';
const unit=orderedUnits.find(u=>u.id==='spring'), today=localDay();
const {practiceFor}=require('../src/data/connectionPractice.ts');
const eventId=unit.eventIds.find(id=>practiceFor(id).length && QUIZ_QUESTIONS.some(q=>masteryEventId(q)===id));
const questions=QUIZ_QUESTIONS.filter(q=>masteryEventId(q)===eventId);
let fixture={...DEFAULT_STATE,recentItems:[eventId]};
const label=state=>{const p=progressIndex(state,today).counts(unit.eventIds);return '已浏览 '+p.browsed+' · 已读 '+p.read+'/'+p.total+' · 已做题 '+p.attempted+' · 初步掌握 '+p.mastered+'/'+p.testable+' · 待复习 '+p.due;};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});
 try{
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const remote=[],errors=[];
 await ctx.route('**/*',route=>{const url=route.request().url(); if(url.startsWith(base+'/')||url===base||url.startsWith('data:')||url.startsWith('blob:')) return route.continue();remote.push(url);return route.abort();});
 await ctx.addInitScript(({key,fixture})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(fixture));},{key,fixture});
 const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(30000);
 const go=async path=>{await page.goto(base+path,{timeout:90000});};
 const see=async value=>page.getByText(value,{exact:typeof value==='string'}).first().waitFor({state:'visible',timeout:90000});
 await go('/');await see('共 482 篇历史文章 · 19 个时期');await see(/下一阅读阶段/);assert.equal(await page.getByText(/486 篇次/).count(),0);await page.getByRole('button',{name:/学习进度如何计算/}).click();await see(/486 篇次，其中 4 篇与其他时期相关/);
 await page.getByRole('button',{name:/五代.*展开/}).first().click();await see(/跨期关联 · .*隋唐.*五代.*同一篇/);await see('当前显示 11 篇');assert.equal(await page.getByText(/当前含 1 篇与其他时期相关/).count(),0);await page.getByRole('button',{name:/篇目说明/}).click();await see(/当前含 1 篇与其他时期相关/);
 await page.getByRole('button',{name:/重大节点/}).first().click();await see(/当前显示 [0-9]+ 篇/);await see(/当前含 [0-9]+ 篇与其他时期相关/);
 await go('/topics');await see(label(fixture));
 await go('/unit?topic=spring');await see(label(fixture));
 await go('/me');await see('历史学习进度');await see(/已读 0\/482 · 已做题 0 · 初步掌握 0\//);await page.getByRole('button',{name:/学习进度如何计算/}).click();await see('跨时期相同文章只计一次；同一史事的不同视角可分别学习。');await see(/最近浏览 1 篇/);
 await page.getByRole('button',{name:/最近浏览 .* 在读 .* 已读/}).click();
 // Activate real reading button on personal reading page.
 await page.getByRole('button',{name:/标为已读/}).first().click();
 await page.waitForFunction(({key,eventId})=>JSON.parse(localStorage.getItem(key)).readItems.includes(eventId),{key,eventId});
 fixture={...fixture,readItems:[eventId]};
 await go('/unit?topic=spring');await see(label(fixture));
 await go('/topics');await see(label(fixture));
 // Simulated persisted direct quiz outcomes, computed by actual production recordAnswer.
 for(const q of questions){fixture=recordAnswer(fixture,q.id,true,today-4);fixture=recordAnswer(fixture,q.id,true,today-3);}
 assert.equal(progressIndex(fixture,today).status(eventId).mastered,questions.length>1);
 fixture=recordAnswer(fixture,practiceFor(eventId)[0].id,true,today-1);
 assert.equal(progressIndex(fixture,today).status(eventId).mastered,true);assert.equal(progressIndex(fixture,today).status(eventId).due,true);
 await page.evaluate(({key,fixture})=>localStorage.setItem(key,JSON.stringify(fixture)),{key,fixture});
 await go('/topics');await see(label(fixture));
 await go('/unit?topic=spring');await see(label(fixture));
 await go('/me');await see(/已读 1\/482 · 已做题 1 · 初步掌握 1\/.*待复习 1/);
 const comparative=QUIZ_QUESTIONS.find(q=>q.id==='song-yashan');assert(comparative);
 fixture=recordAnswer(fixture,comparative.id,true,today-1);fixture=recordAnswer(fixture,comparative.id,true,today);
 assert.equal(masteryEventId(comparative),undefined);
 assert.equal(progressIndex(fixture,today).status(comparative.relatedId).testable,true);
 assert.equal(progressIndex(fixture,today).status(comparative.relatedId).mastered,false);
 await page.evaluate(({key,fixture})=>localStorage.setItem(key,JSON.stringify(fixture)),{key,fixture});
 await go('/detail/'+comparative.relatedId);await see(/复习相关内容/);assert.equal(await page.getByText(/暂无本篇专项练习/).count(),0);
 await go('/me');await see(/初步掌握 1\/482/);
 assert.equal(remote.length,0,JSON.stringify(remote));assert.equal(errors.length,0,JSON.stringify(errors));
 console.log('P2 mobile web passed: visible unique vs membership counts; actual mark-read action and identical catalog/topic/me progress; reviewed direct mastery and due independently from reading; no remote requests or page errors.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
