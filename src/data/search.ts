import stories from './spring/stories.json';
import { springById } from './spring';
import { type LibraryItem, LIBRARY, nameOf, findLibraryItem } from './shiji';
import { normalizeSearch, matchRange } from './normalize';
import { tableExamples } from './tableExamples';
import { findTableRow } from './tables';
import { candidateChapters } from './searchIndex';
import { topicStudies } from './topics/studies';
import { topicTerms } from './topics/terms';

import { eventContractById } from './eventContract';
import { visibleReadingNote } from './readingVisibility';

export type EventTarget = { section?: string; paragraph?: string; node?: string; reading?: string; excerpt?: string; q?: string };
export type Hit = {
  item: LibraryItem;
  preview: string;
  rank: number;
  target: EventTarget & { block?: string; translation?: string; table?: string };
};
const memo = new Map<string, string[]>();
const terms = Object.values(topicTerms).flat();
const metadata = LIBRARY.map((item) => {
  const main = nameOf(item);
  const articleId = item.type === 'event' ? item.id.slice(6) : '';
  const article = item.type === 'event' ? eventContractById.get(item.id)?.article : undefined;
  // Index the visible article separately so a result can open the actual matching paragraph.
  const articleText: { text: string; target: EventTarget }[] = [];
  const excerpt = springById.get(item.id)?.excerpt;
  if (excerpt) articleText.push(
    { text: excerpt[0], target: { excerpt: 'original' } },
    { text: excerpt[1], target: { excerpt: 'translation' } },
  );
  if (article) {
    // Prefer a dedicated heading (e.g. 乌巢) over an earlier passing mention.
    article.sections.forEach(({ title }, i) => articleText.push({ text: title, target: { section: String(i) } }));
    article.sections.forEach(({ paragraphs }, i) => {
      const section = String(i);
      paragraphs.forEach((text, j) => articleText.push({ text, target: { section, paragraph: String(j) } }));
    });
    const guide = topicStudies[articleId];
    if (guide?.focus) {
      const section = article.sections.findIndex(s => s.title === guide.focus);
      if (section >= 0) articleText.push({ text: guide.question, target: { section: String(section) } });
    }
    if (!article.outlineOnly) articleText.push({ text: article.overview, target: {} });
    article.chronology.forEach(([date, line], i) => {
      articleText.push({ text: date, target: { node: String(i) } }, { text: line, target: { node: String(i) } });
    });
  }
  const linked =
    item.type === 'event'
      ? [...item.personIds, ...item.chapterIds]
      : item.type === 'person'
        ? [...item.chapterIds, ...item.eventIds]
        : [...item.peopleIds, ...item.eventIds];
  const aliases = item.type === 'person' ? [...(item.aliases ?? []), item.courtesy] : [];
  const example = item.type === 'chapter' ? tableExamples[Number(item.number)] : undefined;
  const fields =
    item.type === 'event'
      ? [item.era, item.date, item.dateConfidence, ...(!article ? [item.background, ...(item.course ?? []), item.outcome] : []),
          visibleReadingNote(item)]
      : item.type === 'person'
        ? [item.role, item.era, ...item.biography, visibleReadingNote(item)]
        : [item.number, item.category, '卷' + Number(item.number), example?.heading, example?.explanation];
  const extras =
    item.type === 'event'
      ? [
          ...stories.filter((x) => x.key === springById.get(item.id)?.key).flatMap((x) => [x.title, x.body]),
          ...Array.from(springById.get(item.id)?.countries ?? '', (n) => (n === '周' ? '周王室' : n + '国')),
          ...terms.filter((t) => 'event-' + t[2] === item.id).flatMap((t) => t.slice(0, 2)),
        ]
      : [];
  const details = [...(article ? [] : [item.summary]), ...aliases, ...fields, ...extras].filter((x): x is string => !!x);
  return {
    item,
    time: item.type === 'event' ? eventContractById.get(item.id)?.time : undefined,
    title: normalizeSearch(main),
    aliases: aliases.filter((a): a is string => !!a).map(normalizeSearch),
    articleText: articleText.map(row => ({ ...row, normalized: normalizeSearch(row.text) })),
    details,
    normalized: details.map(normalizeSearch),
    related: linked.map(findLibraryItem).flatMap((x) => (x ? [{ label:nameOf(x), normalized:normalizeSearch(nameOf(x)) }] : [])),
  };
});

function excerpt(text: string, query: string) {
  const range = matchRange(text, query);
  if (!range) return text;
  const start = Math.max(0, range[0] - 14);
  return (start ? '…' : '') + text.slice(start, range[1] + 36) + (range[1] + 36 < text.length ? '…' : '');
}

// 独立的年份查询只看事件主日期和原表的公元前年份列，避免混入正文数字、卷号或月日。
function lookupYear(year: number): Hit[] {
  if (!year) return [];
  const hits: Hit[] = [];
  for (const { item, time } of metadata) {
    const years = time?.range;
    if (item.type === 'event' && years && year >= years[0] && year <= years[1]) {
      const rank = years[0] === years[1] && time?.confidence === 'stated' ? 0 : 1;
      hits.push({ item, preview: (time?.confidence === 'approximate' ? '约略纪年范围 · ' : '') + item.date + '　' + item.summary, rank, target: {} });
    } else if (year < 0 && item.type === 'chapter' && item.category === '表') {
      const table = '前' + -year + '年';
      const preview = findTableRow(Number(item.number), table);
      if (preview) hits.push({ item, preview, rank: 3, target: { table } });
    }
  }
  return hits.sort((a, b) => {
    if (a.item.type === 'event' && b.item.type === 'event') return (eventContractById.get(a.item.id)?.time.sortKey ?? 0) - (eventContractById.get(b.item.id)?.time.sortKey ?? 0) || a.rank - b.rank;
    return a.rank - b.rank;
  });
}

const yearQueryPattern = /^(?:公元|公历)?(前|-)?(\d{1,4})年?$/;

// Year searches are exact structured lookups and never need a chapter index.
export function usesChapterIndex(query: string) {
  const needle = normalizeSearch(query);
  return !!needle && !yearQueryPattern.test(needle);
}

export async function lookup(query: string): Promise<Hit[]> {
  const needle = normalizeSearch(query);
  if (!needle) return [];
  const year = needle.match(yearQueryPattern);
  if (year) return lookupYear(Number(year[2]) * (year[1] ? -1 : 1));
  const candidates = await candidateChapters(query);
  const hits: Hit[] = [];
  for (const { item, title, aliases, details, normalized, related, articleText } of metadata) {
    const rank =
      title === needle || aliases.includes(needle)
        ? 0
        : title.includes(needle)
          ? 1
          : normalized.includes(needle)
            ? 2
            : 3;
    const hit = (preview: string, score: number, target: Hit['target'] = {}) =>
      hits.push({ item, preview, rank: score, target });
    const exactExcerpt = articleText.find(row => row.target.excerpt && row.normalized === needle);
    if (exactExcerpt) {
      hit((exactExcerpt.target.excerpt === 'original' ? '《左传》原句 · ' : '《左传》释义 · ') + exactExcerpt.text, rank, { ...exactExcerpt.target, q: query });
      continue;
    }
    if (rank < 2) {
      hit(item.summary, rank);
      continue;
    }
    if (item.type === 'event') {
      const match = articleText.find(row => row.normalized.includes(needle));
      if (match) {
        const { section, paragraph, node } = match.target;
        const prefix = match.target.excerpt === 'original' ? '《左传》原句 · ' : match.target.excerpt === 'translation' ? '《左传》释义 · ' : section !== undefined ? '第' + (Number(section) + 1) + '节 · ' : node !== undefined ? '脉络 · ' : '';
        hit(prefix + excerpt(match.text, query), section !== undefined && paragraph === undefined ? 2 : rank, {
          ...match.target, q: query,
        });
        continue;
      }
    }
    if (item.type === 'chapter') {
      // A named selection is a better destination than a passing mention in another article.
      const headingIndex = item.passages.findIndex(p => normalizeSearch(p.heading).includes(needle));
      if (headingIndex >= 0) {
        const passage = item.passages[headingIndex];
        hit('释义 · ' + excerpt([passage.heading, ...(passage.translation ?? [])].join(' '), query), 2, {
          translation: String(headingIndex), q: query,
        });
        continue;
      }
      const table =
        item.category === '表' && !/^公元\d/.test(needle) && findTableRow(Number(item.number), query);
      if (table) {
        hit(table, 3, { table: query });
        continue;
      }
      const key = item.id;
      if (!memo.has(key) && (!candidates || candidates.includes(key))) {
        memo.set(
          key,
          item.classicalBlocks.map((b) => normalizeSearch(b.text)),
        );
      }
      const blocks = memo.get(key);
      const b = blocks?.findIndex((t) => t.includes(needle)) ?? -1;
      const index =
        b >= 0
          ? b
          : item.classicalBlocks.findIndex(
              (t) => t.type === 'heading' && normalizeSearch(t.text).includes(needle),
            );
      if (index >= 0) {
        hit(excerpt(item.classicalBlocks[index].text, query), 4, { q: query, block: String(index) });
        continue;
      }
      const i = item.passages.findIndex((p) =>
        [p.note, ...(p.translation ?? [])].some((t) => normalizeSearch(t).includes(needle)),
      );
      if (i >= 0) {
        const p = item.passages[i];
        hit('释义 · ' + excerpt([p.heading, ...(p.translation ?? []), p.note].join(' '), query), 4, {
          translation: String(i),
          q: query,
        });
        continue;
      }
    }
    const n = normalized.findIndex((t) => t.includes(needle));
    if (n >= 0) {
      hit(excerpt(details[n], query), rank);
      continue;
    }
    const reference = related.find((t) => t.normalized.includes(needle))?.label;
    if (reference) hit('关联 · ' + reference + '　' + item.summary, 5);
  }
  return hits.sort((a, b) => a.rank - b.rank);
}
