import { contentReviews, readerSourceTitle } from './contentAudit';
import { eventContractById } from './eventContract';
import { normalizeSearch } from './normalize';
import { CHAPTERS, findLibraryItem } from './shiji';

const aliases: Record<string,string> = {
  赤壁之战: '赤壁', 三家列侯: '周王命韩赵魏为诸侯',
  安史之乱爆发: '安禄山起兵', 孙刘联盟: '孙权刘备合作', 孙刘: '孙权刘备', 曹操: '曹军曹操',
};
const records = contentReviews.articles.flatMap(article => {
  const row = eventContractById.get(article.eventId);
  if (!row) return [];
  const names = row.personIds.map(id => findLibraryItem(id)).filter(item => item?.type === 'person').map(p => p.name);
  const title = normalizeSearch(row.event.title);
  const context = normalizeSearch([title, row.event.date, ...names].join(' '));
  return article.claims.filter(claim => claim.disposition === 'verified' && claim.sources.length).map(claim => ({
    row, claim, title, context, fact: normalizeSearch(claim.claim + claim.sectionTitle),
    source: normalizeSearch(claim.sources.map(s => readerSourceTitle(s.title)).join(' ')),
  }));
});

// Broad process lookups select separate, already reviewed claims across time;
// never equate the entire process with one milestone.
const overviews: Record<string, [string, string][]> = {
  三家分晋: [['event-sp-jinyang','claim-1'],['event-three-jins','claim-1'],['event-sp-jinf','claim-1']],
  安史之乱: [['event-frontier','ts-1'],['event-anshi-rebellion','ts-1'],['event-capitals','ts-1'],['event-end-rebellion','ts-2']],
};
const stopWords = /为什么|为何|什么时候|怎么|如何|是什么|发生了|哪一年|哪些|哪个|哪年|什么|谁|何时|有没有|是否|当时|的|了|吗|呢|请问|原因|结果/g;

export function answerQuestion(query: string, eventId?: string) {
  if (query.length > 100) return [];
  const original = normalizeSearch(query);
  const topic = original.replace(/(?:的)?(?:过程|经过|概况)$/, '');
  const overview = Object.prototype.hasOwnProperty.call(overviews, topic) ? overviews[topic] : undefined;
  if (overview) return overview.flatMap(([id, claimId]) => records.filter(r => r.row.id === id && r.claim.id === claimId && (!eventId || eventId === id)));
  // For explicit subject + when + action, don't present another person's action
  // as the answer merely because the query words all occur somewhere nearby.
  const dated = original.match(/^(?:请问)?(.{2,20}?)(?:何时|什么时候|哪一年|哪年)(.{2,20})$/);
  const subject = dated?.[1].replace(/[是在于]$/, '');
  const action = dated?.[2].replace(stopWords, '');
  let input = original.replace(stopWords, '');
  for (const [alias, value] of Object.entries(aliases)) input = input.replace(alias, value);
  const tokens = new Set<string>();
  for (let i = 0; i < input.length - 1; i++) tokens.add(input.slice(i, i + 2));
  if (!tokens.size) return [];
  const ranked = records.flatMap(record => {
    if (eventId && record.row.id !== eventId) return [];
    if (/^[a-z0-9]+$/i.test(input) && ![record.fact, record.title, record.context, record.source].some(field=>field.includes(input))) return [];
    if (subject && action && action.length >= 2) {
      const fact = normalizeSearch(record.claim.claim);
      const start = fact.indexOf(subject);
      if (start < 0 || fact.indexOf(action, start + subject.length) < 0) return [];
    }
    let score = 0;
    let matches = 0;
    for (const token of tokens) {
      const weight = record.fact.includes(token) ? 5 : record.title.includes(token) ? 3 :
        record.context.includes(token) || record.source.includes(token) ? 1 : 0;
      if (weight) matches++;
      score += weight;
    }
    if (!matches || matches / tokens.size < 0.60) return [];
    if (record.title.includes(input) || record.fact.includes(input)) score += 10;
    if (query.includes('为什么') && /起因|背景|原因|条件|因素/.test(record.fact)) score += 3;
    return [{ record, score }];
  }).sort((a,b) => b.score - a.score);
  return ranked.filter(item => item.score >= (ranked[0]?.score ?? Infinity) * 0.65).slice(0, 4).map(({ record }) => record);
}
export const verifiedCount = records.length;

// An original-text link is safe only when the anchor identifies exactly one
// block. Keep source text untouched and normalize only for lookup.
export function originalReadingTarget(chapterId?: string, anchor?: string) {
  const chapter = CHAPTERS.find(v => v.id === chapterId);
  const key = anchor ? normalizeSearch(anchor) : '';
  if (!chapter || !key) return undefined;
  const matches = chapter.classicalBlocks.flatMap((b, i) => normalizeSearch(b.text).includes(key) ? [i] : []);
  return matches.length === 1 ? { id: chapter.id, block: String(matches[0]), original: '1' } : undefined;
}
