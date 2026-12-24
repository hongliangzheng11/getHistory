const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:1}}).outputText,f);
const {lightColors,darkColors}=require('../src/theme.ts');
const l=hex=>hex.match(/[\da-f]{2}/ig).map(x=>parseInt(x,16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4).reduce((s,x,i)=>s+x*[.2126,.7152,.0722][i],0);
const ratio=(a,b)=>(Math.max(l(a),l(b))+.05)/(Math.min(l(a),l(b))+.05);
for(const [name,palette] of [['light',lightColors],['dark',darkColors]]){
 for(const [foreground,background] of [['ink','background'],['muted','background'],['muted','paper'],['accent','paper'],['accent','accentSoft'],['green','paper'],['green','greenSoft'],['gold','paper']]){
  const r=ratio(palette[foreground],palette[background]);assert.ok(r>=4.5,name+' '+foreground+'/'+background+' '+r);console.log(name,foreground+'/'+background,r.toFixed(2));
 }
}
console.log('P3 16 common theme text/ground pairs meet 4.5:1 contrast; not a full visual WCAG audit.');