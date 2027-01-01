import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { authSession, supabase } from '../auth/supabase.js';
import { STORAGE_PREFIX, usePersistentState } from './storage.js';

// Data every technician shares: the price book, clients, estimates and invoices.
// Each record is a row in the `records` table, readable only after sign-in.
//
// The app keeps working from a copy on the device, so it opens and saves with no
// signal. Changes wait in an outbox and are sent when there is a connection; the
// copy is refreshed from the server when the app comes to the front and every
// minute. When two people change the same record, the later save wins.

const CACHE = 'sparkswerks.shared.';
const OUTBOX = 'sparkswerks.outbox';
const MIGRATED = 'sparkswerks.shared.migrated';
const PAGE = 1000;
// The sample price list the first version shipped with. Never uploaded.
const FIRST = ['clients', 'serviceItems', 'estimates', 'invoices'];
const SAMPLE_CLIENT_NAMES = ['John Doe', 'Jane Smith', 'Luxury Estate'];
const SAMPLE_ITEM_IDS = ['srv_1', 'srv_2', 'srv_3', 'srv_4', 'srv_5', 'srv_6', 'mat_1', 'mat_2'];

const read = (key, fallback) => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch (err) {
    return fallback;
  }
};
const write = (key, value) => {
  try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (err) { /* storage full or off */ }
};

// ---------- sync status, shown in the header ----------

let status = { pending: 0, offline: false, problem: '' };
const listeners = new Set();
const setStatus = (patch) => {
  status = { ...status, ...patch };
  listeners.forEach((fn) => fn());
};
export const useSyncStatus = () => useSyncExternalStore((fn) => { listeners.add(fn); return () => listeners.delete(fn); }, () => status);

// ---------- outbox ----------

// { [collection]: { [id]: { data } | { deleted: true } } }
let outbox = read(OUTBOX, {});
const countPending = () => Object.values(outbox).reduce((n, c) => n + Object.keys(c).length, 0);
const saveOutbox = () => { write(OUTBOX, outbox); setStatus({ pending: countPending() }); };
status.pending = countPending();

const collections = new Map(); // key -> { apply(rows), loaded }

// One thing at a time, so a refresh never overwrites a change that is mid-send.
let chain = Promise.resolve();
const inTurn = (task) => { chain = chain.then(task, task); return chain; };

const isDenied = (error) => error && (error.code === '42501' || error.status === 401 || error.status === 403 || /row-level security|permission denied/i.test(error.message || ''));

const flush = () => inTurn(async () => {
  if (!authSession.member) return;
  for (const collection of Object.keys(outbox)) {
    const entries = Object.entries(outbox[collection]);
    if (entries.length === 0) { delete outbox[collection]; continue; }
    const upserts = entries.filter(([, e]) => !e.deleted).map(([id, e]) => ({ collection, id, data: e.data }));
    const deletes = entries.filter(([, e]) => e.deleted).map(([id]) => id);
    let error = null;
    if (upserts.length) ({ error } = await supabase.from('records').upsert(upserts));
    if (!error && deletes.length) ({ error } = await supabase.from('records').delete().eq('collection', collection).in('id', deletes));
    if (error && !isDenied(error)) { setStatus({ offline: true }); return; }
    // Sent, or refused for good: either way these entries are finished with.
    // Anything changed again while sending stays for the next round.
    entries.forEach(([id, sent]) => {
      const now = outbox[collection] && outbox[collection][id];
      if (now && JSON.stringify(now) === JSON.stringify(sent)) delete outbox[collection][id];
    });
    if (outbox[collection] && Object.keys(outbox[collection]).length === 0) delete outbox[collection];
    saveOutbox();
    if (error) {
      setStatus({ problem: collection === 'serviceItems' ? 'Only an administrator can change the price list. Your change was not saved.' : 'A change was refused by the server and was not saved.' });
      refreshOne(collection);
    }
  }
  setStatus({ offline: false });
});

const fetchAll = async (collection) => {
  const rows = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase.from('records').select('id, data').eq('collection', collection).order('seq').range(from, from + PAGE - 1);
    if (error) throw error;
    rows.push(...data);
    if (data.length < PAGE) return rows;
  }
};

function refreshOne(collection) {
  return inTurn(async () => {
    const entry = collections.get(collection);
    if (!entry || !authSession.member) return;
    let rows;
    try {
      rows = await fetchAll(collection);
    } catch (err) {
      setStatus({ offline: true });
      return;
    }
    const pending = outbox[collection] || {};
    const merged = rows.filter((r) => !pending[r.id]).map((r) => r.data);
    Object.values(pending).forEach((e) => { if (!e.deleted) merged.push(e.data); });
    entry.apply(merged);
    entry.loaded = true;
    setStatus({ offline: false });
    offerLegacyUpload();
  });
}

const refreshAll = () => { flush(); collections.forEach((entry, key) => refreshOne(key)); };

if (supabase && typeof window !== 'undefined') {
  window.addEventListener('online', refreshAll);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refreshAll(); });
  window.setInterval(() => { if (document.visibilityState === 'visible') refreshAll(); }, 60000);
}

// ---------- data saved on this device before the shared database existed ----------

let offered = false;
function offerLegacyUpload() {
  if (offered) return;
  if (!authSession.member || authSession.member.role !== 'admin') return;
  // The first four collections share one flag; ones made shared later have their own.
  const done = (key) => read(`${MIGRATED}.${key}`, false) || (FIRST.includes(key) && read(MIGRATED, false));
  const all = [...collections.entries()].filter(([key]) => !done(key));
  if (all.length === 0 || [...collections.values()].some((entry) => !entry.loaded)) return;
  offered = true;
  const finish = () => all.forEach(([key]) => write(`${MIGRATED}.${key}`, true));
  const found = all.map(([key, entry]) => {
    let legacy = read(STORAGE_PREFIX + key, []);
    if (!Array.isArray(legacy)) legacy = [];
    if (key === 'serviceItems') legacy = legacy.filter((i) => !SAMPLE_ITEM_IDS.includes(String(i.id)));
    if (key === 'clients') legacy = legacy.filter((c) => !([1, 2, 3].includes(Number(c.id)) && SAMPLE_CLIENT_NAMES.includes(c.name)));
    const have = new Set(entry.get().map((r) => String(r.id)));
    return { key, entry, fresh: entry.normalize(legacy).filter((r) => !have.has(String(r.id))) };
  }).filter((f) => f.fresh.length);
  if (found.length === 0) { finish(); return; }
  const labels = { clients: 'clients', serviceItems: 'price list items', estimates: 'estimates', invoices: 'invoices', worksheets: 'worksheets' };
  const summary = found.map((f) => `${f.fresh.length} ${labels[f.key] || f.key}`).join(', ');
  if (window.confirm(`This device has ${summary} saved from before the shared database. Add them to it so every technician sees them?`)) {
    found.forEach((f) => f.entry.set((list) => [...list, ...f.fresh]));
  }
  finish();
}

// Removes the copies kept on this device. Called at sign-out; unsent changes stay in the outbox.
export const clearSharedCaches = () => {
  try {
    Object.keys(window.localStorage).filter((k) => k.startsWith(CACHE) && !k.startsWith(MIGRATED)).forEach((k) => window.localStorage.removeItem(k));
  } catch (err) { /* nothing to clear */ }
  collections.forEach((entry) => { if (entry.clear) entry.clear(); });
  offered = false;
};

// ---------- the hook ----------

const snapshot = (list) => new Map(list.map((r) => [String(r.id), JSON.stringify(r)]));

const useRemoteState = (key, initial, normalize) => {
  const norm = useCallback((list) => (normalize ? normalize(list) : list), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [value, setValue] = useState(() => norm(read(CACHE + key, [])));
  const known = useRef(null); // what the server has, plus what is queued
  const valueRef = useRef(value);
  valueRef.current = value;

  // Queue whatever changed since the last look.
  useEffect(() => {
    const now = snapshot(value);
    if (known.current) {
      const box = { ...(outbox[key] || {}) };
      let changed = false;
      now.forEach((json, id) => { if (known.current.get(id) !== json) { box[id] = { data: JSON.parse(json) }; changed = true; } });
      known.current.forEach((json, id) => { if (!now.has(id)) { box[id] = { deleted: true }; changed = true; } });
      if (changed) { outbox[key] = box; saveOutbox(); flush(); }
    }
    known.current = now;
    write(CACHE + key, value);
  }, [key, value]);

  useEffect(() => {
    collections.set(key, {
      loaded: false,
      normalize: norm,
      get: () => valueRef.current,
      set: setValue,
      // Server data is taken as already known, so it is not sent straight back.
      apply: (rows) => { const next = norm(rows); known.current = snapshot(next); setValue(next); },
    });
    flush();
    refreshOne(key);
    return () => { collections.delete(key); };
  }, [key, norm]);

  return [value, setValue];
};

// Called when someone has signed in: send what is waiting and load everything.
export const sharedSignedIn = () => { if (supabase) refreshAll(); };

// The same shared data for code that is not React (the worksheets overlay).
// `onRemote(rows)` runs when the server copy arrives. `set(rows)` queues whatever changed.
export const plainCollection = (key, onRemote) => {
  let value = read(CACHE + key, []);
  if (!Array.isArray(value)) value = [];
  let known = snapshot(value);
  const set = (next) => {
    value = typeof next === 'function' ? next(value) : next;
    const now = snapshot(value);
    const box = { ...(outbox[key] || {}) };
    let changed = false;
    now.forEach((json, id) => { if (known.get(id) !== json) { box[id] = { data: JSON.parse(json) }; changed = true; } });
    known.forEach((json, id) => { if (!now.has(id)) { box[id] = { deleted: true }; changed = true; } });
    known = now;
    write(CACHE + key, value);
    if (changed) { outbox[key] = box; saveOutbox(); flush(); }
  };
  collections.set(key, {
    loaded: false,
    normalize: (list) => list,
    get: () => value,
    set: (next) => { set(next); onRemote(value); },
    apply: (rows) => { value = rows; known = snapshot(rows); write(CACHE + key, value); onRemote(value); },
    clear: () => { value = []; known = snapshot(value); onRemote(value); },
  });
  refreshOne(key);
  return { get: () => value, set };
};

// With sign-in off (the Claude preview, local development) data stays on the device as before.
export const useSharedState = supabase ? useRemoteState : usePersistentState;
export const sharedOn = !!supabase;
export const dismissSyncProblem = () => setStatus({ problem: '' });
