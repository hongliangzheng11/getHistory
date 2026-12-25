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
    // Preserve the original verification failure if closing also fails.
    try { await db.closeAsync(); } catch { /* already unusable */ }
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

type IndexStatus = 'idle' | 'opening' | 'sqlite' | 'fallback';
type Library = Awaited<ReturnType<typeof openLibrary>>;
type Attempt = { promise: Promise<Library> };

// Session-local only: native assets are already bundled, so do not perform
// another expensive open/signature verification on every keystroke after a
// failed open. One shared attempt also covers concurrent searches.
const INITIAL_RETRY_MS = 30_000;
const MAX_RETRY_MS = 5 * 60_000;
let library: Attempt | undefined;
let status: IndexStatus = 'idle';
let retryAfter = 0;
let failures = 0;
let reportedPath: "sqlite" | "js-fallback" | undefined;
const now = () => typeof performance !== 'undefined' ? performance.now() : Date.now();

function reportPath(path: "sqlite" | "js-fallback") {
  if (reportedPath === path) return;
  reportedPath = path;
  // A fixed local diagnostic; no search terms or learning records.
  console.info("[GuanshiSearch] " + path);
}

// Old/concurrent failures cannot invalidate a more recent successful retry.
// Count one failure per handle (opening or querying), not per caller.
function failAttempt(attempt: Attempt) {
  if (library !== attempt) return false;
  library = undefined;
  status = 'fallback';
  failures = Math.min(failures + 1, 5);
  retryAfter = now() + Math.min(INITIAL_RETRY_MS * 2 ** (failures - 1), MAX_RETRY_MS);
  reportPath("js-fallback");
  return true;
}

function currentAttempt() {
  if (library) return library;
  if (now() < retryAfter) return undefined;
  const attempt: Attempt = { promise: openLibrary() };
  library = attempt;
  status = 'opening';
  attempt.promise = attempt.promise.catch(error => {
    failAttempt(attempt);
    throw error;
  });
  return attempt;
}

export function searchIndexStatus(): IndexStatus {
  return status;
}

// Called only for an explicit retry (or a user-initiated failed search retry).
// Do not start an extra concurrent handle. The next indexed query shares one
// new attempt and a failure retains its growing bounded cooldown.
export function requestSearchIndexRetry() {
  if (status === 'fallback' && !library) retryAfter = 0;
}

export async function candidateChapters(query: string): Promise<string[] | null> {
  const term = normalizeSearch(query);
  if (!term) return null;
  const attempt = currentAttempt();
  if (!attempt) return null;
  let db: Library;
  try {
    db = await attempt.promise;
  } catch {
    return null;
  }
  try {
    const { sql, params } = chapterLookup(term);
    const rows = await db.getAllAsync<{ id: string }>(sql, params);
    if (library === attempt) {
      status = 'sqlite';
      failures = 0;
      retryAfter = 0;
      reportPath("sqlite");
    }
    return rows.map((row) => row.id);
  } catch {
    if (failAttempt(attempt)) {
      // Release this failed read-only connection once. Other searches using the
      // old handle may finish or fall back, but never change the new attempt.
      void Promise.resolve().then(() => db.closeAsync()).catch(() => {});
    }
    // A missing optional module, an old bundle or a failed local SQLite query
    // must not suppress matches from the complete JS fallback.
    return null;
  }
}
