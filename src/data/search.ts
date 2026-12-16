import stories from './spring/stories.json';
import { springById } from './spring';
import { type LibraryItem, LIBRARY, nameOf, findLibraryItem } from './shiji';
import { normalizeSearch, matchRange } from './normalize';
import { findTableRow } from './tables';
import { candidateChapters } from './searchIndex';
import { topicStudies } from './topics/studies';
import { topicTerms } from './topics/terms';

export type Hit = {
  item: LibraryItem;
  preview: string;
  rank: number;
  target: { block?: string; q?: string; translation?: string; table?: string };
};
const memo = new Map<string, string[]>();
const terms = Object.values(topicTerms).flat();
const metadata = LIBRARY.map((item) => {
  const main = nameOf(item);
  const linked =
    item.type === 'event'
      ? [...item.personIds, ...item.chapterIds]
      : item.type === 'person'
        ? [...item.chapterIds, ...item.eventIds]
        : [...item.peopleIds, ...item.eventIds];
  const aliases = item.type === 'person' ? [...(item.aliases ?? []), item.courtesy] : [];
  const fields =
    item.type === 'event'
      ? [item.era, item.date, item.background, ...(item.course ?? []), item.outcome, item.readingNote]
      : item.type === 'person'
        ? [item.role, item.era, ...item.biography, item.readingNote]
        : [item.number, item.category, '卷' + Number(item.number)];
  const study = item.type === 'event' ? topicStudies[item.id.slice(6)] : undefined;
  const extras =
    item.type === 'event'
      ? [
          ...stories.filter((x) => x.key === springById.get(item.id)?.key).flatMap((x) => [x.title, x.body]),
          ...Array.from(springById.get(item.id)?.countries ?? '', (n) => (n === '周' ? '周王室' : n + '国')),
          ...(study ? [study.turn, study.impact, study.question] : []),
          ...terms.filter((t) => 'event-' + t[2] === item.id).flatMap((t) => t.slice(0, 2)),
        ]
      : [];
  const details = [item.summary, ...aliases, ...fields, ...extras].filter((x): x is string => !!x);
  return {
    item,
    title: normalizeSearch(main),
    aliases: aliases.filter((a): a is string => !!a).map(normalizeSearch),
    details,
    normalized: details.map(normalizeSearch),
    related: linked.map(findLibraryItem).flatMap((x) => (x ? [nameOf(x)] : [])),
  };
});

function excerpt(text: string, query: string) {
  const range = matchRange(text, query);
  if (!range) return text;
  const start = Math.max(0, range[0] - 14);
  return (start ? '…' : '') + text.slice(start, range[1] + 36) + (range[1] + 36 < text.length ? '…' : '');
}

function matchesDate(date: string, year: number) {
  const numericDate = date.replace(/（[^）]*）/g, '');
  return [...numericDate.matchAll(/(前)?(\d{1,4})(?:[—至](前)?(\d{1,4}))?/g)].some(([, bce, a, other, b]) => {
    const from = (bce ? -1 : 1) * Number(a);
    const to = b ? (bce || other ? -1 : 1) * Number(b) : from;
    return year >= from && year <= to;
  });
}

export async function lookup(query: string): Promise<Hit[]> {
  const needle = normalizeSearch(query);
  if (!needle) return [];
  const candidates = await candidateChapters(query);
  const year = needle.match(/^(?:公元)?(前|-)?(\d{1,4})年?$/);
  const hits: Hit[] = [];
  for (const { item, title, aliases, details, normalized, related } of metadata) {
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
    if (rank < 2) {
      hit(item.summary, rank);
      continue;
    }
    if (year && item.type === 'event' && matchesDate(item.date, Number(year[2]) * (year[1] ? -1 : 1))) {
      hit(item.date + '　' + item.summary, 1);
      continue;
    }
    if (item.type === 'chapter') {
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
        [p.heading, p.note, ...(p.translation ?? [])].some((t) => normalizeSearch(t).includes(needle)),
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
    const reference = related.find((t) => normalizeSearch(t).includes(needle));
    if (reference) hit('关联 · ' + reference + '　' + item.summary, 5);
  }
  return hits.sort((a, b) => a.rank - b.rank);
}
