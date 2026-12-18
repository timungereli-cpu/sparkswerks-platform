import { useEffect, useState } from 'react';

// Business data is kept in this browser's localStorage so it survives a refresh.
// It is per device and per browser: it does not sync anywhere.

export const STORAGE_PREFIX = 'sparkswerks.v1.';

export const storageAvailable = (() => {
  try {
    const probe = STORAGE_PREFIX + 'probe';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return true;
  } catch (err) {
    return false;
  }
})();

// True when something has been saved under this key, whatever its value.
export const hasSaved = (key) => {
  if (!storageAvailable) return false;
  try {
    return window.localStorage.getItem(STORAGE_PREFIX + key) !== null;
  } catch (err) {
    return false;
  }
};

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

export const loadSaved = (key, fallback) => {
  if (!storageAvailable) return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + key);
    if (raw === null) return fallback;
    const saved = JSON.parse(raw);
    // Keep any keys a newer version of the app has added to an object-shaped default.
    if (isPlainObject(fallback) && isPlainObject(saved)) return { ...fallback, ...saved };
    if (Array.isArray(fallback) !== Array.isArray(saved)) return fallback;
    return saved;
  } catch (err) {
    return fallback;
  }
};

// `normalize` runs once on what was loaded, so data saved by an older version of
// the app is brought up to the current shape. It must be safe to run repeatedly.
export const usePersistentState = (key, initial, normalize) => {
  const [value, setValue] = useState(() => {
    const loaded = loadSaved(key, typeof initial === 'function' ? initial() : initial);
    return normalize ? normalize(loaded) : loaded;
  });
  useEffect(() => {
    if (!storageAvailable) return;
    try {
      window.localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
    } catch (err) {
      // Storage is full or was switched off mid-session; keep working from memory.
    }
  }, [key, value]);
  return [value, setValue];
};
