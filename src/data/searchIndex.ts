import { normalizeSearch } from './normalize';
import { CHAPTERS, type Chapter } from './shiji';

// One signature per chapter keeps schema/content checks independent of which
// device installed an update. Hash normalized paragraphs with their boundaries.
export function chapterSignature(chapter: Chapter) {
  let hash = 0x811c9dc5,
    second = 5381,
    length = 0;
  for (const block of chapter.classicalBlocks) {
    if (block.type !== 'paragraph') continue;
    const text = normalizeSearch(block.text) + '\0';
    length += text.length;
    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i);
      hash = Math.imul(hash ^ code, 16777619);
      second = Math.imul(second, 33) ^ code;
    }
  }
  return [length, hash >>> 0, second >>> 0].join('-');
}

// Load the read-only snapshot only on the first search. The web resolver uses
// searchIndex.web.ts instead, so no database or SQLite WASM is bundled there.
async function openLibrary() {
  const { Asset } = await import('expo-asset');
  const { File } = await import('expo-file-system');
  const { deserializeDatabaseAsync } = await import('expo-sqlite');
  const [{ localUri }] = await Asset.loadAsync(require('../../assets/library.db'));
  if (!localUri) throw new Error('Cannot resolve the bundled library');
  const db = await deserializeDatabaseAsync(await new File(localUri).bytes());
  try {
    await db.execAsync('PRAGMA query_only = ON');
    const schema = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
    if (schema?.user_version !== 1) throw new Error('Incompatible search schema');
    const versions = await db.getAllAsync<{ id: string; signature: string }>(
      'SELECT id, signature FROM chapters',
    );
    const signatures = new Map(versions.map((row) => [row.id, row.signature]));
    if (signatures.size !== CHAPTERS.length) throw new Error('Chapter count changed');
    let start = Date.now();
    for (const chapter of CHAPTERS) {
      if (signatures.get(chapter.id) !== chapterSignature(chapter)) throw new Error('Stale chapter index');
      if (Date.now() - start > 8) {
        await new Promise((resolve) => setTimeout(resolve, 0));
        start = Date.now();
      }
    }
    return db;
  } catch (error) {
    await db.closeAsync();
    throw error;
  }
}

// The glyph index restricts the volumes first. Then instr checks the complete
// term within one paragraph. The builder tests this same SQL before publishing.
export function chapterLookup(term: string) {
  const glyphs = [...new Set(Array.from(term))].slice(0, 8);
  const sql = `
      SELECT c.id FROM chapters AS c
      WHERE c.volume IN (
        SELECT volume FROM characters WHERE glyph IN (${glyphs.map(() => '?').join(',')})
        GROUP BY volume HAVING COUNT(*) = ?
      )
      AND EXISTS (
        SELECT 1 FROM blocks b WHERE b.volume = c.volume
        AND b.kind = 'paragraph' AND instr(b.normalized, ?) > 0
      )
      ORDER BY c.volume`;
  return { sql, params: [...glyphs, glyphs.length, term] };
}

let library: ReturnType<typeof openLibrary> | undefined;
let reportedPath: "sqlite" | "js-fallback" | undefined;
function reportPath(path: "sqlite" | "js-fallback") {
  if(reportedPath===path)return;
  reportedPath=path;
  // A fixed local diagnostic; no search terms or learning records.
  console.info("[GuanshiSearch] "+path);
}

export async function candidateChapters(query: string): Promise<string[] | null> {
  const term = normalizeSearch(query);
  if (!term) return null;
  try {
    const db = await (library ??= openLibrary().catch(error => { library = undefined; throw error; }));
    const { sql, params } = chapterLookup(term);
    const rows = await db.getAllAsync<{ id: string }>(sql, params);
    reportPath("sqlite");
    return rows.map((row) => row.id);
  } catch {
    reportPath("js-fallback");
    // A missing optional module, an old bundle or a failed asset download
    // must not suppress matches from the JS fallback.
    return null;
  }
}
