// A claim is an editorial unit, distinct from the existing source URL and its stable ID.
// Only independently recorded reviews enter this sidecar. The inventory is not a review.
import reviews from './contentAudit/reviews.json';
import type { EvidenceRecord } from './evidence';

export type AuditDisposition = 'verified'|'disputed'|'insufficient'|'tradition'|'literary';
export type AuditSource = {url:string;title:string;locator:string;quote?:string;chapterId?:string;anchor?:string};
export type AuditedClaim = {
  id:string;sectionTitle:string;claim:string;disposition:AuditDisposition;reason:string;sources:AuditSource[];correction?:string;readerNote?:string;
};
export type CitationAudit = {url:string;disposition:AuditDisposition;reason:string;locator?:string;retainPriorEvidence?:boolean;readerNote?:string};
export type ReviewDimensions = {time:string;people:string;background:string;course:string;outcome:string;evidence:string};
export type ArticleAudit = {eventId:string;reviewedAt:string;claims:AuditedClaim[];citations:CitationAudit[];dimensions:ReviewDimensions};
export type RelationAudit = {
  a:string;b:string;reviewedAt:string;disposition:AuditDisposition;claim:string;reason:string;sources:AuditSource[];
  forwardLabel?:string;reverseLabel?:string;category?:string;context?:string;change?:string;impact?:string;readerNote?:string;retainPriorEvidence?:boolean;contextOnly?:boolean;priorEvidenceOnly?:boolean;
};
type Reviews = {articles:ArticleAudit[];relations:RelationAudit[]};
export const contentReviews = reviews as Reviews;
const articleIndex = new Map(contentReviews.articles.map(row=>[row.eventId,row]));
const pair = (a:string,b:string)=>[a.replace(/^person-/,''),b.replace(/^person-/,'')].sort().join('/');
const relationIndex = new Map(contentReviews.relations.map(row=>[pair(row.a,row.b),row]));
export const articleAuditFor = (id:string)=>articleIndex.get(id);
export const relationAuditFor = (a:string,b:string)=>relationIndex.get(pair(a,b));
export function auditEvidenceStatus(disposition:AuditDisposition):EvidenceRecord['status'] {
  if(disposition==='verified')return '本轮核对';
  if(disposition==='disputed')return '本轮核对·有争议';
  if(disposition==='literary')return '演义';
  if(disposition==='tradition')return '传说';
  return '存疑';
}
export function auditCaution(disposition:AuditDisposition) {
  return disposition==='disputed'?'有争议':disposition==='insufficient'?'依据不足':disposition==='literary'?'文学演绎':disposition==='tradition'?'传说记载':null;
}

// Audit edition notes stay in the evidence record, not in the ordinary source title.
export function readerSourceTitle(title:string) {
  return title.replace(/[（(](?:观史内置电子文本|维基文库电子文本|维基文库点校电子文本|数字化电子文本)[^）)]*[）)]$/u,'').trim();
}
