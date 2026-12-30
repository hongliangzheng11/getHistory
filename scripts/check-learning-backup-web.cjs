/* synthetic-only browser integration; fresh browser context, no existing profile */
const assert=require('node:assert/strict');
const {chromium}=require(process.env.GUANSHI_PLAYWRIGHT_MODULE||'playwright-core');
const base=process.env.GUANSHI_WEB_URL||'http://localhost:8081';
const key='visual-shiji.learning-state.v2',undoKey='visual-shiji.learning-state.restore-point.v1';
const blank={favorites:[],readItems:[],recentItems:[],positions:{},positionHeadings:{},darkMode:false,fontScale:1,quiz:{},lastRound:null};
const initial={...blank,favorites:['event-chen-she'],readItems:['event-chen-she'],recentItems:['event-chen-she'],positions:{'event-chen-she':0},positionHeadings:{'event-chen-she':'戍卒为何走向反抗'},fontScale:1.12,quiz:{dazexiang:{attempts:1,correct:1,lastCorrect:true,stage:1,day:20000,due:20001}},lastRound:{day:20000,score:1,total:1}};
const imported={...blank,favorites:['event-julu'],readItems:['event-julu'],recentItems:['event-julu'],positions:{'event-julu':1},positionHeadings:{'event-julu':'项羽怎样取得指挥权'},quiz:{ziying:{attempts:1,correct:0,lastCorrect:false,stage:0,day:20001,due:20002}},lastRound:{day:20001,score:0,total:1}};
const envelope={format:'guanshi-learning-backup',version:1,exportedAt:'2026-11-01T00:00:00.000Z',state:imported};
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});
  try{
    const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true});
    const remote=[];
    await ctx.route('**/*',route=>{
      const url=route.request().url();
      if(url.startsWith(base+'/')||url===base||url.startsWith('data:')||url.startsWith('blob:'))return route.continue();
      remote.push(url);return route.abort();
    });
    await ctx.addInitScript(({key,initial})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(initial));},{key,initial});
    const page=await ctx.newPage();page.setDefaultTimeout(20000);
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    const button=name=>page.getByRole('button',{name,exact:true});
    const see=text=>page.getByText(text,{exact:typeof text==='string'}).first().waitFor({state:'visible'});
    const raw=()=>page.evaluate(key=>localStorage.getItem(key),key);
    const state=async()=>JSON.parse(await raw());
    const choose=async obj=>{
      const pending=page.waitForEvent('filechooser');
      await button('选择备份文件导入').click();
      await (await pending).setFiles({name:'synthetic.json',mimeType:'application/json',buffer:Buffer.from(typeof obj==='string'?obj:JSON.stringify(obj))});
    };
    const load=async()=>{await page.goto(base+'/me',{timeout:90000});await button('导出学习记录备份').waitFor({state:'visible',timeout:90000});};
    if(process.env.GUANSHI_TEST_BACKUP_UI!=='1'){
      await page.goto(base+'/me',{timeout:90000});await page.getByText('我的历史',{exact:true}).waitFor();
      await page.getByText('最近浏览 / 在读 / 已读',{exact:true}).click();
      await page.getByText('阅读记录',{exact:true}).waitFor();
      assert.equal(await page.getByText('学习记录备份',{exact:true}).count(),0);
      assert.equal(await button('导出学习记录备份').count(),0);assert.equal(await button('选择备份文件导入').count(),0);
      assert.deepEqual(await state(),initial);
      await page.reload();await page.getByText('我的历史',{exact:true}).waitFor();assert.deepEqual(await state(),initial);
      assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);console.log('Normal My page hides backup; synthetic existing records remain unchanged after reload. Full backup UI regression: opt-in development preview.');return;
    }
    await load();
    const before=await raw();
    const downloadPending=page.waitForEvent('download');
    await button('导出学习记录备份').click();
    const download=await downloadPending;
    const chunks=[];for await(const chunk of await download.createReadStream()) chunks.push(chunk);
    const exported=JSON.parse(Buffer.concat(chunks).toString('utf8'));
    assert.equal(exported.format,envelope.format);assert.equal(exported.version,1);
    assert.deepEqual(exported.state,initial);
    await see(/已发起浏览器本地下载/);
    assert.equal(await raw(),before);
    // Invalid files do not touch current records or create a restore point.
    await choose({...envelope,version:999});
    await see(/备份格式无效/);
    assert.equal(await raw(),before);
    assert.equal(await page.evaluate(k=>localStorage.getItem(k),undoKey),null);
    // Extreme attempt/due values must be rejected before preview.
    await choose({...envelope,state:{...imported,quiz:{ziying:{...imported.quiz.ziying,attempts:Number.MAX_SAFE_INTEGER,due:Number.MAX_SAFE_INTEGER}}}});
    await see(/备份格式无效/);assert.equal(await raw(),before);
    assert.equal(await page.evaluate(k=>localStorage.getItem(k),undoKey),null);
    // Valid preview and explicit cancel.
    await choose(envelope);
    await see('导入预览 · 尚未修改记录');
    await button('取消导入').click();
    await see(/已取消导入/);
    assert.equal(await raw(),before);
    // Merge and confirm persistent results.
    await choose(envelope);
    await see('导入预览 · 尚未修改记录');
    await button('确认合并学习记录').click();
    await see(/学习记录已合并并成功保存/);
    let merged=await state();
    assert.deepEqual(merged.favorites,['event-julu','event-chen-she']);
    assert.deepEqual(merged.readItems,['event-julu','event-chen-she']);
    assert.equal(merged.positions['event-chen-she'],0);assert.equal(merged.positions['event-julu'],1);
    assert.equal(merged.quiz.dazexiang.attempts,1);assert.equal(merged.quiz.ziying.attempts,1);
    assert.equal(merged.fontScale,1.12);
    assert.deepEqual(JSON.parse(await page.evaluate(k=>localStorage.getItem(k),undoKey)).state,initial);
    await load();assert.deepEqual(await state(),merged);
    // Explicit full replacement; then undo that replacement with pre-import restore point.
    await choose(envelope);
    await page.getByRole('radio',{name:/替换全部记录/}).click();
    assert.deepEqual(await state(),merged);
    await button('确认替换全部学习记录').click();
    await see(/学习记录已替换并成功保存/);
    assert.deepEqual(await state(),imported);
    await button('查看上次导入前记录').click();
    await see(/上次导入前记录/);
    await button('确认替换全部学习记录').click();
    await see(/学习记录已替换并成功保存/);
    assert.deepEqual(await state(),merged);
    await load();assert.deepEqual(await state(),merged);
    // Two valid files can exceed the 2MiB ceiling together. Reject before any write.
    const largeA={...blank,favorites:Array.from({length:7000},(_,i)=>'old-'+i+'-'+ '甲'.repeat(60))};
    const largeB={...blank,favorites:Array.from({length:7000},(_,i)=>'new-'+i+'-'+ '乙'.repeat(60))};
    await page.evaluate(({key,largeA})=>localStorage.setItem(key,JSON.stringify(largeA)),{key,largeA});await load();
    const largeBefore=await raw(),priorRollback=await page.evaluate(k=>localStorage.getItem(k),undoKey);
    await choose({...envelope,state:largeB});
    await see('导入预览 · 尚未修改记录');await see(/超过 2 MiB 上限/);
    assert.ok(await button('确认合并学习记录').isDisabled());
    assert.equal(await raw(),largeBefore);
    assert.equal(await page.evaluate(k=>localStorage.getItem(k),undoKey),priorRollback);
    await button('取消导入').click();await see(/已取消导入/);
    await page.evaluate(({key,merged})=>localStorage.setItem(key,JSON.stringify(merged)),{key,merged});await load();
    // Simulate failed durable write in a synthetic browser session: no changes.
    await page.evaluate(k=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(id,value){if(id===k)throw new Error('synthetic quota');return original.call(this,id,value);};},key);
    await choose(envelope);
    await page.getByRole('radio',{name:/替换全部记录/}).click();
    await button('确认替换全部学习记录').click();
    await see(/synthetic quota/);
    assert.deepEqual(await state(),merged);
    assert.equal(remote.length,0,JSON.stringify(remote));
    assert.equal(errors.length,0,JSON.stringify(errors));
    console.log('Backup mobile web: synthetic export downloaded and validated; invalid/cancel unchanged; preview, merge, replace, rollback, reload, simulated quota failure, blocked external requests all passed.');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

