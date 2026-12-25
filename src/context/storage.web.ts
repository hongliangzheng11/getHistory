// A read/write IndexedDB transaction is a cross-tab mutex for browsers where
// Web Locks are unavailable. Keep localStorage as the existing data format.
function withIndexedDBLock<T>(key: string, action: () => T): Promise<T> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('guanshi-learning-coordination', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('locks');
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const transaction = db.transaction('locks', 'readwrite');
      const lock = transaction.objectStore('locks').get(key);
      lock.onsuccess = () => {
        // Run synchronously while holding the transaction. A successful
        // localStorage write is acknowledged once, even if the lock DB closes.
        try { resolve(action()); } catch (error) { reject(error); }
      };
      transaction.onabort = () => { db.close(); reject(transaction.error); };
      transaction.oncomplete = () => db.close();
    };
  });
}

const Storage = {
  async getItem(key: string): Promise<string | null> {
    if (typeof window === 'undefined') return null;
    return window.localStorage.getItem(key);
  },
  async updateItem(key: string, update: (raw: string | null) => string, backup?: { key: string; snapshot: (raw: string | null) => string | undefined }): Promise<string> {
    if (typeof window === 'undefined') throw new Error('Local storage is unavailable');
    const write = () => {
      const raw = window.localStorage.getItem(key);
      const next = update(raw);
      // Under the same cross-tab lock, keep the old snapshot before writing the new one.
      const snapshot = backup?.snapshot(raw);
      if (backup && snapshot !== undefined) window.localStorage.setItem(backup.key, snapshot);
      if (next !== raw) window.localStorage.setItem(key, next);
      return next;
    };
    return navigator.locks
      ? navigator.locks.request(key, write)
      : withIndexedDBLock(key, write);
  },
  subscribe(key: string, listener: () => void) {
    if (typeof window === 'undefined') return () => {};
    const onStorage = (event: StorageEvent) => {
      if (event.storageArea === window.localStorage && (event.key === key || event.key === null)) listener();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  },
};
export default Storage;
