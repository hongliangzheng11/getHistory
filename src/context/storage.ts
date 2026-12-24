import Storage from 'expo-sqlite/kv-store';

export default {
  getItem: (key: string) => Storage.getItem(key),
  async updateItem(key: string, update: (raw: string | null) => string) {
    const next = update(await Storage.getItem(key));
    await Storage.setItem(key, next);
    return next;
  },
  subscribe(_key: string, _listener: () => void) {
    return () => {};
  },
};
