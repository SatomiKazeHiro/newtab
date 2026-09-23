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
