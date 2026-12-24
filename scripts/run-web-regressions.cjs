/* Runs every browser business regression against a local, frozen preview. */
const path=require('node:path'),fs=require('node:fs'),{spawnSync}=require('node:child_process');
const dir=__dirname;
const tests=fs.readdirSync(dir).filter(name=>/^check-.*-web\.cjs$/.test(name)).sort();
for(const test of tests){
  console.log('RUN '+test);
  const result=spawnSync(process.execPath,[path.join(dir,test)],{stdio:'inherit',env:process.env});
  if(result.error)throw result.error;
  if(result.status!==0)process.exit(result.status??1);
}
console.log('All '+tests.length+' browser regressions passed.');