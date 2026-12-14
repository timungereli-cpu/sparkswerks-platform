// Where uploaded files (permits, PDFs, photos) are kept: the browser's IndexedDB
// on this device. Nothing is sent to a server. If the browser will not give us
// a database (some private modes), files are held in memory for the session and
// the caller is told so it can warn the user.

const DB_NAME = 'sparkswerks-files';
const STORE = 'files';
const memory = new Map();
let dbPromise = null;

const openDb = () => {
  if (!dbPromise) {
    dbPromise = new Promise((resolve) => {
      try {
        const req = window.indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => req.result.createObjectStore(STORE);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
        req.onblocked = () => resolve(null);
      } catch (err) {
        resolve(null);
      }
    });
  }
  return dbPromise;
};

const run = (db, mode, work) =>
  new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = work(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });

// Resolves true when the file is safely on the device, false when it is only in memory.
export const putFile = async (id, blob) => {
  const record = { type: blob.type || 'application/octet-stream', buffer: await blob.arrayBuffer() };
  const db = await openDb();
  if (db) {
    try {
      await run(db, 'readwrite', (s) => s.put(record, id));
      return true;
    } catch (err) {
      // Usually the device is out of space; fall through to memory.
    }
  }
  memory.set(id, record);
  return false;
};

export const getFile = async (id) => {
  let record = memory.get(id);
  if (!record) {
    const db = await openDb();
    if (db) {
      try {
        record = await run(db, 'readonly', (s) => s.get(id));
      } catch (err) {
        record = undefined;
      }
    }
  }
  return record ? new Blob([record.buffer], { type: record.type }) : null;
};

export const deleteFile = async (id) => {
  memory.delete(id);
  const db = await openDb();
  if (db) {
    try {
      await run(db, 'readwrite', (s) => s.delete(id));
    } catch (err) {
      // Nothing more to do: the record is unreachable either way.
    }
  }
};
