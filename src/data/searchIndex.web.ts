// Search the existing in-memory text on web without shipping SQLite WASM.
export async function candidateChapters(_query: string): Promise<string[] | null> {
  return null;
}

// Web intentionally uses complete JS search, not a failed native index.
export function searchIndexStatus(): 'web' {
  return 'web';
}

export function requestSearchIndexRetry() {
  // No native index is bundled on web.
}
