import Storage from 'expo-sqlite/kv-store';

export default {
  getItem: (key: string) => Storage.getItem(key),
  async updateItem(key: string, update: (raw: string | null) => string, backup?: { key: string; snapshot: (raw: string | null) => string }) {
    const raw = await Storage.getItem(key);
    const next = update(raw);
    // Save the rollback snapshot before replacing the primary key. A failed
    // backup write must never proceed to the primary write.
    if (backup) await Storage.setItem(backup.key, backup.snapshot(raw));
    await Storage.setItem(key, next);
    return next;
  },
  subscribe(_key: string, _listener: () => void) {
    return () => {};
  },
};
