const assert = require('node:assert/strict');
const { chromium } = require(process.env.GUANSHI_PLAYWRIGHT_MODULE || 'playwright-core');
const base=process.env.GUANSHI_WEB_URL||'http://localhost:8107';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.GUANSHI_CHROME_PATH,headless:true});
 try {
  let tests=0;
  for(const width of [320,390,480]){
   const c=await b.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true});
   const p=await c.newPage();p.setDefaultTimeout(20000);
   for (const id of ['guanyu','caocao','liubei','qinshihuang','li-shimin']){
    await p.goto(base+'/detail/person-'+id,{timeout:90000});
    const module=p.getByTestId('relationship-module');await module.waitFor();
    await module.scrollIntoViewIfNeeded();
    assert.ok(await module.getByTestId('relationship-node').count()>=1);
    async function contained(){
      const valid=await module.evaluate(el=>{
       const a=el.getBoundingClientRect();
       return a.left>=-1&&a.right<=document.documentElement.clientWidth+1&&[...el.querySelectorAll('[data-testid="relationship-node"]')].every(n=>{const b=n.getBoundingClientRect();return b.top>=a.top-1&&b.bottom<=a.bottom+1&&b.left>=a.left-1&&b.right<=a.right+1;});
      });assert.ok(valid,id+' '+width+' overflow');
    }
    await contained();
    const expand=module.getByRole('button',{name:/查看更多关系/});if(await expand.count()){await expand.click();await contained();}
    const group=module.getByRole('button',{name:'全部',exact:true});if(await group.count()){const selection=module.getByRole('button',{name:'血缘',exact:true});if(await selection.count()){await selection.click();await contained();await group.click();}}
    if (id==='guanyu'){const target=module.getByTestId('relationship-node').first();const link=await target.evaluate(el=>el.closest('a')?.getAttribute('href'));assert.ok(link);await target.click();await p.waitForURL(new RegExp(link));}
    tests++;
   }await c.close();
  }console.log('person relationship web passed: '+tests+' layouts, filters, links');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
