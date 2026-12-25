/* Native diagnostic, exclusively a dedicated synthetic AVD.
 * It will NOT accept a physical serial, change network settings, uninstall,
 * clear storage, or seed learning data. Existing test candidate only.
 */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const {setTimeout:sleep}=require('node:timers/promises');
const adb=process.env.GUANSHI_ADB;
const serial=process.env.GUANSHI_PERF_ANDROID_SERIAL;
const avd=process.env.GUANSHI_PERF_AVD_NAME;
const pkg='app.visualshiji.mobile';
assert(adb && serial==='emulator-5558' && avd==='GuanshiFinal35' && process.env.GUANSHI_PERF_SYNTHETIC_AVD==='1',
  'Explicit dedicated synthetic emulator serial and AVD name are required');
const cmd=(...args)=>execFileSync(adb,['-s',serial,...args],{encoding:'utf8',maxBuffer:20*1024*1024,timeout:60000}).trim();
const shell=(...args)=>cmd('shell',...args);
const round=n=>Math.round(n*100)/100;
const stats=a=>{const s=[...a].sort((x,y)=>x-y);return {n:s.length,p50:round(s[Math.ceil(s.length*.5)-1]),p95:round(s[Math.ceil(s.length*.95)-1]),max:round(s.at(-1))};};
const nodes=()=>{
 const xml=cmd('exec-out','uiautomator','dump','/dev/tty');
 return [...xml.matchAll(/<node\b[^<>]+>/g)].map(m=>Object.fromEntries([...m[0].matchAll(/([\w-]+)="([^"]*)"/g)].map(a=>[a[1],a[2]])));
};
const tap=node=>{
 assert(node?.bounds,'UI target is not visible');
 const [x1,y1,x2,y2]=(node.bounds.match(/\d+/g)||[]).map(Number);
 assert(x2>x1&&y2>y1);
 shell('input','tap',String(Math.floor((x1+x2)/2)),String(Math.floor((y1+y2)/2)));
};
const searchLabel='\u641c\u7d22\u4eba\u7269\u3001\u4e8b\u4ef6\u3001\u7bc7\u76ee';
const searchNode=list=>list.find(n=>n['content-desc']===searchLabel&&n.class!=='android.widget.EditText');
const findInput=list=>list.find(n=>n.class==='android.widget.EditText');
const memory=()=>{
 const text=shell('dumpsys','meminfo',pkg);
 const pss=text.match(/TOTAL PSS:\s+(\d+)/)?.[1],rss=text.match(/TOTAL RSS:\s+(\d+)/)?.[1];
 assert(pss&&rss,'memory measurement unavailable');
 return {pssMiB:round(Number(pss)/1024),rssMiB:round(Number(rss)/1024)};
};
(async()=>{
 assert.equal(cmd('get-state'),'device');
 assert.equal(cmd('emu','avd','name').split(/\r?\n/)[0].trim(),avd);
 assert.equal(shell('getprop','ro.build.version.sdk'),'35');
 assert.equal(shell('settings','get','global','airplane_mode_on'),'1','refuse to toggle network; use an already-offline AVD');
 assert.equal(shell('settings','get','global','wifi_on'),'0');
 assert.match(shell('dumpsys','connectivity'),/Active default network:\s+none/,'refuse an AVD with an active default network');
 const installed=shell('dumpsys','package',pkg);
 const versionName=installed.match(/versionName=([^\s]+)/)?.[1];
 const versionCode=installed.match(/versionCode=(\d+)/)?.[1];
 assert(versionName&&versionCode,'test candidate not installed');
 const cold=[],wait=[],coldMemory=[];
 for(let i=0;i<5;i++){
   const activity=shell('am','start','-W','-S','-n',pkg+'/.MainActivity');
   assert.match(activity,/Status:\s+ok/);
   assert.match(activity,/LaunchState:\s+COLD/);
   const total=activity.match(/TotalTime:\s+(\d+)/)?.[1],w=activity.match(/WaitTime:\s+(\d+)/)?.[1];
   assert(total&&w);cold.push(Number(total));wait.push(Number(w));
   await sleep(1500);assert(searchNode(nodes()),'home search entry after cold launch');coldMemory.push(memory());
 }
 shell('dumpsys','gfxinfo',pkg,'reset');
 const searchChecks=[],memoryTrend=[memory()];
 for(let i=0;i<5;i++){
   tap(searchNode(nodes()));await sleep(350);
   const input=findInput(nodes());assert(input,'native search input reachable');
   tap(input);shell('input','text','1023');await sleep(650);
   const screen=nodes();
   const result=screen.find(n=>/\u627e\u5230\s*\d+\s*\u6761\u76f8\u5173\u5185\u5bb9/.test(n.text||n['content-desc']||''));
   assert(result,'native search result arrived');
   const count=Number((result.text||result['content-desc']).match(/\d+/)[0]);
   assert(count>0);
   assert(screen.some(n=>/\u4ea4\u5b50/.test(n.text||n['content-desc']||'')),'1023 result includes the Jiaozi historical entry');
   searchChecks.push(count);
   shell('input','keyevent','KEYCODE_BACK');await sleep(250);
   if(!searchNode(nodes())){shell('input','keyevent','KEYCODE_BACK');await sleep(300);}
   assert(searchNode(nodes()),'native Back returns to timeline');
   memoryTrend.push(memory());
 }
 const gfx=shell('dumpsys','gfxinfo',pkg);
 const number=(name)=>Number(gfx.match(new RegExp(name+':\\s*(\\d+)'))?.[1]??'NaN');
 const totalFrames=number('Total frames rendered'), jankyFrames=number('Janky frames');
 assert(totalFrames>0&&Number.isFinite(jankyFrames),'frame statistics unavailable');
 const output={avd,serial,api:35,versionName,versionCode,airplaneMode:1,
  coldActivityTotalMs:stats(cold),coldActivityWaitMs:stats(wait),coldMemory,
  nativeSearchResultCounts:searchChecks,nativeReturnChecks:searchChecks.length,
  frames:{total:totalFrames,janky:jankyFrames,p50ms:number('50th percentile'),p90ms:number('90th percentile'),p95ms:number('95th percentile'),p99ms:number('99th percentile')},
  processMemoryAfterSearchBack:memoryTrend,
  notes:'Dedicated synthetic Android emulator, not a physical phone. am start -W measures first Activity drawn, not precise content-ready time; UIAutomator verifies actual 1023 query and Back, not user query latency. gfxinfo and PSS/RSS are package process samples under host CPU load. No uninstall, storage clear, or real-device operation.'};
 console.log(JSON.stringify(output,null,2));
 if(process.env.GUANSHI_PERF_ANDROID_OUTPUT)fs.writeFileSync(process.env.GUANSHI_PERF_ANDROID_OUTPUT,JSON.stringify(output,null,2)+'\n');
})().catch(e=>{console.error(e.message);process.exitCode=1;});
