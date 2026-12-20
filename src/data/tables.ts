import books from './shiji-tables.json';
import { matchRange, normalizeSearch } from './normalize';

export type TableRow = { group: string; fields: [string, string][] };
type Table = { volume: number; sourceUrl: string; note: string; rows: TableRow[] };
const tables = new Map((books as Table[]).map((table) => [table.volume, table]));

export function getTable(volume: number) {
  return tables.get(volume);
}

export function tableRowCount(volume: number): number {
  return getTable(volume)?.rows.length ?? 0;
}

export function tableFieldText([label, value]: [string, string]) {
  return label === '公元前' ? '公元前' + value + '年' : label + ' · ' + value;
}

// Keep the source text intact. Fold each field separately so two neighbouring
// columns cannot accidentally form a person's name.
const index = new WeakMap<TableRow, string[]>();
function searchFields(row: TableRow) {
  let fields = index.get(row);
  if (!fields) {
    fields = row.fields.map((pair) => normalizeSearch(tableFieldText(pair)));
    index.set(row, fields);
  }
  return fields;
}

export function tableMatches(volume: number, query: string) {
  const needle = normalizeSearch(query);
  const rows = getTable(volume)?.rows ?? [];
  if (!needle) return rows;
  const year = needle.match(/^(?:公元前|前|-)?(\d{1,3})年?$/)?.[1];
  if (year) return rows.filter(({ fields }) => fields[0][0] === '公元前' && fields[0][1] === year);
  return rows.filter(
    (row) =>
      searchFields(row).some((field) => field.includes(needle)) ||
      (needle.length >= 2 && normalizeSearch(row.group).includes(needle)),
  );
}

export function findTableRow(volume: number, query: string): string | undefined {
  const needle = normalizeSearch(query);
  if (!needle || !tables.has(volume)) return undefined;
  const row = tableMatches(volume, query)[0];
  if (!row) return undefined;
  const hit = searchFields(row).findIndex((field) => field.includes(needle));
  const title = tableFieldText(row.fields[0]);
  const text = row.fields.slice(1).map(tableFieldText).join('　');
  const offset = hit > 0 ? (matchRange(text, query)?.[0] ?? 0) : 0;
  const before = Array.from(text.slice(0, offset));
  const excerpt =
    (before.length > 12 ? '…' : '') +
    before.slice(-12).join('') +
    Array.from(text.slice(offset)).slice(0, 44).join('');
  return [hit < 0 ? row.group : '', title, excerpt].filter(Boolean).join('　');
}

export type TableSelection = { query: string; row?: number };

// Keep the original row index across filtering and across reader modes.
export function tableSelection(volume: number, query: string, preferredRow?: number): TableSelection {
  const table = getTable(volume);
  if (!table) return { query };
  const matches = tableMatches(volume, query);
  const preferred = preferredRow === undefined ? undefined : table.rows[preferredRow];
  const selected = preferred && matches.includes(preferred) ? preferred : matches[0];
  return { query, row: selected ? table.rows.indexOf(selected) : undefined };
}
