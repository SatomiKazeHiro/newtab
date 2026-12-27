import { openDB } from 'idb';

const DB_NAME = 'pandora_db';
const DB_VERSION = 1;
const STORE_NAME = 'settings';

export const dbPromise = openDB(DB_NAME, DB_VERSION, {
  upgrade(db) {
    if (!db.objectStoreNames.contains(STORE_NAME)) {
      db.createObjectStore(STORE_NAME);
    }
  },
});

export const getSettings = async (key = 'config') => {
  const db = await dbPromise;
  return db.get(STORE_NAME, key);
};

export const saveSettings = async (val, key = 'config') => {
  const db = await dbPromise;
  return db.put(STORE_NAME, val, key);
};

/**
 * 在单个读写事务中批量写入多个 key（全部成功或全部回滚）
 * @param {Record<string, any>} entries - `{ [key]: value }`
 * @returns {Promise<void>}
 */
export const saveSettingsBatch = async (entries) => {
  const db = await dbPromise;
  const tx = db.transaction(STORE_NAME, 'readwrite');
  const store = tx.objectStore(STORE_NAME);
  await Promise.all(
    Object.entries(entries).map(([key, val]) => store.put(val, key)),
  );
  await tx.done;
};
