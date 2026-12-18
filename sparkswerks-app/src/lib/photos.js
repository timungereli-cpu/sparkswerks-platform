import { useSyncExternalStore } from 'react';
import { deleteFile, getFile, putFile } from './fileStore.js';
import { uid } from './finance.js';
import { STORAGE_PREFIX, loadSaved, storageAvailable } from './storage.js';

// Photos taken on the job. Each belongs to one owner: a worksheet
// ("ws:<worksheet id>") or a room of one inspection
// ("room:<inspection id>:<room id>"). Its details are saved with the rest of
// the app's data; the picture itself goes to fileStore.js, like other files.

export const PHOTO_ACCEPT = 'image/*';
export const MAX_PHOTO_BYTES = 40 * 1024 * 1024;
// Long side of the stored picture. Phone cameras shoot far larger than a job record needs.
const MAX_SIDE = 2000;

export const worksheetOwner = (worksheetId) => `ws:${worksheetId}`;
export const roomOwner = (inspectionId, roomId) => `room:${inspectionId}:${roomId}`;

let photos = loadSaved('photos', []);
if (!Array.isArray(photos)) photos = [];
photos = photos.filter((p) => p && p.id && p.owner);
// viewing: a photo id. locked: the viewer shows it without caption or delete controls.
let ui = { viewing: null, locked: false };
let version = 0;

const listeners = new Set();
const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
const emit = () => {
  version += 1;
  listeners.forEach((fn) => fn());
  // The Worksheets and Home Files overlays are not React; ask them to redraw.
  if (typeof window === 'undefined') return;
  ['__suite', '__homeShare'].forEach((name) => { if (window[name] && typeof window[name].refresh === 'function') window[name].refresh(); });
};
const persist = () => {
  if (!storageAvailable) return;
  try {
    window.localStorage.setItem(STORAGE_PREFIX + 'photos', JSON.stringify(photos));
  } catch (err) {
    // Out of space: the list still works for this session.
  }
};
const setPhotos = (next) => { photos = next; persist(); emit(); };

// Re-renders a component whenever photos, their pictures or the viewer change.
export const usePhotos = () => useSyncExternalStore(subscribe, () => version);
export const getPhotoUi = () => ui;
export const photosFor = (owner) => photos.filter((p) => p.owner === owner);
export const photoCount = (owner) => photos.reduce((n, p) => n + (p.owner === owner ? 1 : 0), 0);
export const getPhoto = (id) => photos.find((p) => p.id === id) || null;

// ---------- reading a picture ----------

const loadImage = (file) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('unreadable')); };
    img.src = url;
  });

// Shrinks a picture to a sensible size and saves it as a JPEG. The browser
// turns it the right way up from the camera's orientation tag as it draws.
const prepare = async (file) => {
  const img = await loadImage(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('unsaved'))), 'image/jpeg', 0.85));
  return { blob, w: canvas.width, h: canvas.height };
};

// ---------- pictures as URLs ----------

const urls = new Map(); // photo id -> URL, or '' when the picture is no longer on the device
const loading = new Set();

// The URL if it is ready, otherwise '' (it starts loading, and everything redraws when it arrives).
// `undefined` means still loading; '' means the picture is missing.
export const photoUrl = (id) => {
  if (urls.has(id)) return urls.get(id);
  if (!loading.has(id)) {
    loading.add(id);
    getFile(id).catch(() => null).then((blob) => {
      urls.set(id, blob ? URL.createObjectURL(blob) : '');
      loading.delete(id);
      emit();
    });
  }
  return undefined;
};
export const photoBlob = (id) => getFile(id);

// ---------- changes ----------

// Adds pictures to an owner. Resolves { added, kept, skipped }: how many were
// added, how many of those are safely on the device, and the names of files
// that were not pictures or were too large.
export const addPhotos = async (owner, files, onProgress) => {
  const list = Array.from(files || []);
  const added = [];
  const skipped = [];
  for (let i = 0; i < list.length; i += 1) {
    const file = list[i];
    if (onProgress) onProgress(i + 1, list.length);
    if (file.size > MAX_PHOTO_BYTES) { skipped.push(file.name || 'file'); continue; }
    try {
      const { blob, w, h } = await prepare(file);
      const id = uid('ph');
      const kept = await putFile(id, blob);
      urls.set(id, URL.createObjectURL(blob));
      added.push({ id, owner, caption: '', fileName: file.name || 'photo.jpg', addedAt: new Date().toISOString(), w, h, size: blob.size, kept });
    } catch (err) {
      skipped.push(file.name || 'file');
    }
  }
  if (added.length) setPhotos([...photos, ...added]);
  return { added: added.length, kept: added.filter((p) => p.kept).length, skipped };
};

// What to tell the user after addPhotos.
export const addedMessage = ({ added, kept, skipped }) => {
  const parts = [];
  if (added) parts.push(`${added} photo${added === 1 ? '' : 's'} added${kept < added ? ' for this session only: this device is out of storage space' : ''}`);
  if (skipped.length) parts.push(`${skipped.length === 1 ? `${skipped[0]} is` : `${skipped.length} files are`} not a picture this device can read`);
  return parts.join('. ') || 'No photo was added';
};

export const updatePhoto = (id, patch) => setPhotos(photos.map((p) => (p.id === id ? { ...p, ...patch } : p)));

const forget = (list) => {
  list.forEach((p) => {
    const url = urls.get(p.id);
    if (url) URL.revokeObjectURL(url);
    urls.delete(p.id);
    deleteFile(p.id);
  });
};
export const removePhoto = (id) => {
  const gone = photos.filter((p) => p.id === id);
  if (!gone.length) return;
  forget(gone);
  if (ui.viewing === id) ui = { ...ui, viewing: null };
  setPhotos(photos.filter((p) => p.id !== id));
};
export const removePhotosFor = (owner) => {
  const gone = photos.filter((p) => p.owner === owner);
  if (!gone.length) return;
  forget(gone);
  setPhotos(photos.filter((p) => p.owner !== owner));
};
// Drops room photos whose room or inspection no longer exists. `owners` is every room owner still in use.
export const pruneRoomPhotos = (owners) => {
  const gone = photos.filter((p) => p.owner.startsWith('room:') && !owners.has(p.owner));
  if (!gone.length) return 0;
  forget(gone);
  if (gone.some((p) => p.id === ui.viewing)) ui = { ...ui, viewing: null };
  setPhotos(photos.filter((p) => !gone.includes(p)));
  return gone.length;
};

export const viewPhoto = (id, locked = false) => { ui = { viewing: id, locked: !!locked }; emit(); };
export const closePhoto = () => { ui = { ...ui, viewing: null }; emit(); };

// When a photo was taken, as short text.
export const photoWhen = (p) => {
  const d = new Date(p.addedAt);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
};
