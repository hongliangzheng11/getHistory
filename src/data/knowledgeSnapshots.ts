// Reuse published snapshots. New Three Kingdoms sections use direct source passages;
// a snapshot represents its explicitly labeled interval, never the adjacent event's date.
import type { RegimeSnapshot } from './divisionSnapshots';
import { springSnapshots } from './spring/snapshots';
import { statesSnapshots, hanSnapshots } from './ancientSnapshots';
import { chuSnapshots } from './chuSnapshots';
import { divisionSnapshots } from './divisionSnapshots';
import { songSnapshots } from './songSnapshots';
import { earlyTangSnapshots } from './suitang/earlySnapshots';
import { midTangSnapshots } from './suitang/midSnapshots';
import { warTangSnapshots } from './suitang/warSnapshots';
import { lateTangSnapshots } from './suitang/lateSnapshots';
import { empireSnapshots } from './empireSnapshots';
import { lateQingSnapshots } from './lateQingSnapshots';
import { republicSnapshots } from './republicSnapshots';
import { eventContractById } from './eventContract';
import { eventYears } from './eventYears';
import { periods } from './timelinePeriods';

type SnapshotAuthority={title:string;locator:string;url:string};
const source=(volume:string,title:string,locator:string):SnapshotAuthority=>({title:'《三国志》卷'+volume+' · '+title,locator,url:'https://zh.wikisource.org/wiki/三國志/卷'+volume});
export const threeSnapshots: RegimeSnapshot[] = [
 {year:'208年',note:'建安十三年赤壁事件前后的政治力量。孙权、刘备联合抵抗曹操，魏蜀吴三个国家尚未建立。',lanes:[
   ['北方','曹操 · 东汉丞相','曹操掌握北方军政并南下，汉献帝名义上的朝廷仍存在。','red-cliffs'],
   ['荆州','刘备势力','刘备与孙权在荆州危局中形成联盟。','red-cliffs'],
   ['江东','孙权势力','孙权遣周瑜、程普等与刘备合作抗曹。','red-cliffs']
 ],evidence:[source('54','周瑜传','建安十三年赤壁交战段')]},
 {year:'220年',note:'以当年年底的政治名号为截面：汉魏禅代已发生，蜀、吴的称帝尚在之后。',lanes:[
  ['北方','曹魏 · 曹丕','曹丕接受禅位，东汉皇帝制度结束。','three-kingdoms-start'],
  ['益州','刘备 · 汉中王','刘备此前已进为汉中王，尚未在成都称帝。','three-kingdoms-start'],
  ['江东','孙权','孙权仍掌江东、荆州多地，尚未称吴帝。','three-kingdoms-start']
 ],evidence:[source('02','文帝纪','延康元年、黄初元年受禅段'),source('32','先主传','建安二十四年进位汉中王、章武元年'),source('47','吴主传','建安二十五年曹丕受禅及次年封吴王')]},
 {year:'221年',note:'取当年主要政治名号变化之后的截面；吴王与吴帝是不同阶段。',lanes:[
  ['北方','曹魏 · 曹丕','曹魏已建立。','three-kingdoms-start'],
  ['益州','蜀汉 · 刘备','刘备在成都即皇帝位，改元章武。','three-kingdoms-start'],
  ['长江中下游','孙权 · 吴王','孙权接受魏的吴王封号，在武昌经营政权。','three-kingdoms-start']
 ],evidence:[source('32','先主传','章武元年夏四月即帝位、改元'),source('47','吴主传','黄初二年刘备称帝、都武昌及魏封吴王')]},
 {year:'229年',note:'取当年孙权称帝、迁都之后的截面；三个政权均使用皇帝名号。',lanes:[
  ['北方','曹魏 · 曹叡','魏明帝执政，仍与吴、蜀对峙。','three-kingdoms-start'],
  ['益州','蜀汉 · 刘禅','诸葛亮辅政，蜀使陈震庆贺孙权即位。','me-shu-governance'],
  ['江东','孙吴 · 孙权','孙权称帝，同年秋迁都建业。','me-wu-capital']
 ],evidence:[source('03','明帝纪','太和元年至三年'),source('47','吴主传','黄龙元年称帝、蜀使庆贺与秋九月迁都')]},
 {year:'263年',note:'以当年蜀汉结束为截面：魏、吴仍存在，不是三国当年全部统一。',lanes:[
  ['北方','曹魏 · 曹奂','曹奂在位，蜀汉归降魏。','shu-fall'],
  ['益州','蜀汉 · 政权终结','刘禅遣使请降，蜀汉结束。','shu-fall'],
  ['江东','孙吴 · 孙休','吴仍独立存在，孙吴最终亡于280年。','jin-unification']
 ],evidence:[source('28','邓艾传','景元四年刘禅请降'),source('48','三嗣主传','孙休永安六年及孙皓天纪四年')]},
 {year:'265—266年初',note:'魏晋禅代发生于旧历265年十二月、公历年界附近；此处取禅代后的政治状态。',lanes:[
  ['北方与益州','西晋 · 司马炎','司马炎接受魏禅，建立西晋，原蜀地区已归魏、晋。','jin-founded'],
  ['江东','孙吴 · 孙皓','孙皓承继吴位，晋吴继续分立。','jin-unification']
 ],evidence:[{title:'《晋书》卷3·武帝纪',locator:'泰始元年十二月禅代段',url:'https://zh.wikisource.org/wiki/晉書/卷003'},source('48','三嗣主传','孙皓传甘露元年十二月晋受禅')]},
 {year:'280年',note:'此截面表示三国并立的终点，而不是仍有两个同时并立政权。',lanes:[
  ['主要统一政权','西晋 · 司马炎','晋已取代曹魏，并接管原蜀、吴地区。','jin-unification'],
  ['江东','孙吴 · 政权终结','孙皓于太康元年归降，三国分立告终。','jin-unification']
 ],evidence:[{title:'《晋书》卷3·武帝纪',locator:'太康元年三月孙皓降晋段',url:'https://zh.wikisource.org/wiki/晉書/卷003'}]}
];
const tang=[...earlyTangSnapshots,...midTangSnapshots,...warTangSnapshots,...lateTangSnapshots];
const byPeriod:Record<string,RegimeSnapshot[]> = {
 'spring-autumn':springSnapshots,'warring-states':statesSnapshots,
 // These existing snapshots break the conventional boundary in useful ways;
 // retain their own visible year rather than changing it.
 'qin':[...statesSnapshots,...chuSnapshots],'chu-han':chuSnapshots,'western-han':hanSnapshots,'han-after-shiji':[...hanSnapshots,...threeSnapshots],
 'three-kingdoms':threeSnapshots,'jin-sixteen':[...threeSnapshots,...divisionSnapshots],
 'north-south':divisionSnapshots,'sui-tang':tang,'five-dynasties':songSnapshots,
 'song-liao-xia-jin':songSnapshots,'yuan-ming-qing':empireSnapshots,'late-qing':lateQingSnapshots,'republic':[...lateQingSnapshots,...republicSnapshots],
};
// Strip only clearly editorial season detail for matching; display year remains untouched.
export function snapshotYears(label:string) {
 return eventYears(label.replace(/年[春夏秋冬]$/,'年'));
}
const valid=(snapshot:RegimeSnapshot)=>!!snapshotYears(snapshot.year);
function sorted(rows:RegimeSnapshot[]) {
 return [...new Map(rows.filter(valid).map(row=>[row.year,row])).values()].sort((a,b)=>snapshotYears(a.year)![0]-snapshotYears(b.year)![0]);
}
const rangeByPeriod=new Map(periods.map(period=>[period.id,eventYears(period.range.replace(/—约/g,'—'))]));
export function periodSnapshots(periodId:string):RegimeSnapshot[] {
 const boundary=rangeByPeriod.get(periodId);
 if(!boundary)return [];
 return sorted(byPeriod[periodId]??[]).filter(snapshot=>{
   const [start,end]=snapshotYears(snapshot.year)!;
   return start<=boundary[1]&&end>=boundary[0];
 });
}
export type EventSnapshotSelection={snapshots:RegimeSnapshot[];initialIndex:number;hasOverlap:boolean;description:string;yearRoles:Record<string,string>};
export function eventSnapshots(eventId:string):EventSnapshotSelection|undefined {
 const row=eventContractById.get(eventId);
 const range=row?.time.range;
 // Editorial order is not a date. Never use it to imply contemporaneity.
 if(!row||!range)return undefined;
 const own=sorted(row.periodIds.flatMap(id=>periodSnapshots(id)));
 const [start,end]=range;
 const distance=(snapshot:RegimeSnapshot)=>{const [a,b]=snapshotYears(snapshot.year)!;return a>end?a-end:b<start?start-b:0;};
 const overlap=own.filter(s=>distance(s)===0);
 // Period boundaries may overlap. When no same-period exact snapshot exists,
 // permit a nearby adjacent-era section only as explicitly labeled context.
 const pool=overlap.length?own:sorted([...own,...Object.values(byPeriod).flat().filter(s=>valid(s)&&distance(s)>0&&distance(s)<=30)]);
 const before=pool.filter(s=>snapshotYears(s.year)![1]<start&&distance(s)<=30).at(-1);
 const after=pool.find(s=>snapshotYears(s.year)![0]>end&&distance(s)<=30);
 const selected:RegimeSnapshot[]=[];
 if(overlap.length>=3){
  selected.push(overlap[0],overlap[Math.floor(overlap.length/2)],overlap.at(-1)!);
 }else if(overlap.length===2){
  const near=before&&after?(distance(before)<=distance(after)?before:after):before??after;
  selected.push(...overlap);if(near)selected.push(near);
 }else{
  if(before)selected.push(before);
  selected.push(...overlap);
  if(after)selected.push(after);
 }
 const snapshots=sorted(selected);
 if(!snapshots.length)return undefined;
 const closest=before&&after?(start-snapshotYears(before.year)![1]<=snapshotYears(after.year)![0]-end?before:after):before??after;
 const initialIndex=overlap.length?Math.max(0,snapshots.indexOf(overlap[0])):Math.max(0,closest?snapshots.indexOf(closest):0);
 const description=overlap.length
   ? '按截面原有年份对照；范围交叠不代表所有情况同时发生'
   : '无事件当年截面；最近截面距事件范围约 '+Math.min(...snapshots.map(distance))+' 年，仅供前后对读';
 const yearRoles=Object.fromEntries(snapshots.map(snapshot=>{const [a,b]=snapshotYears(snapshot.year)!;return [snapshot.year,b<start?'事件之前':a>end?'事件之后':'时间范围交叠'];}));
 return {snapshots,initialIndex,hasOverlap:!!overlap.length,description,yearRoles};
}
