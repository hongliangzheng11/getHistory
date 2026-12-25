import Storage from 'expo-sqlite/kv-store';

export default {
  getItem: (key: string) => Storage.getItem(key),
  async updateItem(key: string, update: (raw: string | null) => string, backup?: { key: string; snapshot: (raw: string | null) => string | undefined }) {
    const raw = await Storage.getItem(key);
    const next = update(raw);
    // Save the rollback snapshot before replacing the primary key. A failed
    // backup write must never proceed to the primary write.
    const snapshot = backup?.snapshot(raw);
    if (backup && snapshot !== undefined) await Storage.setItem(backup.key, snapshot);
    if (next !== raw) await Storage.setItem(key, next);
    return next;
  },
  subscribe(_key: string, _listener: () => void) {
    return () => {};
  },
};
