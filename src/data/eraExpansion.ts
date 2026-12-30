import { earlyDrafts, earlyPeople, earlyLevels } from './allEraEarly';
import { middleDrafts, middlePeople, middleLevels } from './allEraMiddle';
import { lateDrafts, latePeople, lateLevels } from './allEraLate';
import { songEntry } from './songEntry';
import { coreDrafts, corePeople } from './allEraCore';
import { auditAncientDrafts } from './auditAncient';
import { auditModernDrafts } from './auditModern';
import { auditSocialDrafts } from './auditSocial';
import { auditPeople,auditPersonSources } from './auditPeople';
import type { EraExpansionDraft } from './eraExpansionTypes';
import type { HistoricalGranularity } from './historicalGranularity';
import type { Event, Person } from './shiji';

// Extend with individually reviewed batch modules when their files are stable.
export const allEraDrafts: EraExpansionDraft[] = [...coreDrafts,...earlyDrafts,...middleDrafts,...lateDrafts,...auditAncientDrafts,...auditModernDrafts,...auditSocialDrafts];
const allEraPeopleRaw: Person[] = [...corePeople,...earlyPeople,...middlePeople,...latePeople,...auditPeople];
export const allEraPeople=allEraPeopleRaw.map(person=>{
  const sources=allEraDrafts.filter(d=>d.people.includes(person.id.slice(7))||person.eventIds.includes('event-'+d.id)).flatMap(d=>d.sources.map(s=>s.id));
  return {...person,sourceIds:[...new Set([...(person.sourceIds??[]),...sources])]};
});
export const allEraOldLevels: Record<string,HistoricalGranularity> = {...earlyLevels,...middleLevels,...lateLevels};
export const allEraLevels: Record<string,HistoricalGranularity> = {
  ...allEraOldLevels,
  ...Object.fromEntries(allEraDrafts.map(item=>['event-'+item.id,item.level])),
};
const uniqueSources=new Map([...allEraDrafts.flatMap(d=>d.sources),...auditPersonSources].map(s=>[s.id,s]));
export const allEraSources=[...uniqueSources.values()];
export const allEraEntries = allEraDrafts.map(d=>songEntry({...d,sources:d.sources.map(s=>s.url)}));
export const allEraEvents: Event[]=allEraEntries.map((e,i)=>{
  const d=allEraDrafts[i];
  return {id:'event-'+e.id,type:'event',date:e.date,era:e.era,laterEraId:d.period,title:e.title,summary:e.summary,
    background:e.background,course:e.course,outcome:e.outcome,dateConfidence:d.confidence,
    readingNote:d.question,chapterIds:d.chapterIds??[],personIds:e.people.map(id=>'person-'+id),
    sourceIds:d.sources.map(s=>s.id),marker:'01'};
});
export const allEraArticles=Object.fromEntries(allEraEntries.map(e=>[e.id,e.article]));
export const allEraStudies=Object.fromEntries(allEraEntries.map(e=>[e.id,e.study]));
export const periodUnit: Record<string,string>={
  legend:'origins',xia:'origins',shang:'origins','western-zhou':'origins',
  'spring-autumn':'spring','warring-states':'states',qin:'states','chu-han':'chu',
  'western-han':'han','han-after-shiji':'han','three-kingdoms':'three',
  'jin-sixteen':'division','north-south':'division','sui-tang':'tang',
  'five-dynasties':'song','song-liao-xia-jin':'song','yuan-ming-qing':'empire','late-qing':'qing',republic:'modern',
};

export const allEraPeriodLabels: Record<string,string> = {"legend":"上古传说与考古","xia":"夏时期","shang":"商时期","qin":"秦帝国","chu-han":"楚汉之际","western-han":"西汉高祖至武帝","han-after-shiji":"西汉后期至东汉","three-kingdoms":"三国","jin-sixteen":"两晋十六国","north-south":"南北朝","sui-tang":"隋唐","five-dynasties":"五代十国","song-liao-xia-jin":"宋辽夏金","yuan-ming-qing":"元明清","late-qing":"晚清","republic":"民国"};
