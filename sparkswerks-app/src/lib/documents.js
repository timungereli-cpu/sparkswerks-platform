import { useSyncExternalStore } from 'react';
import { deleteFile, getFile, putFile } from './fileStore.js';
import { todayISO, uid } from './finance.js';
import { appList } from './lists.js';
import { STORAGE_PREFIX, loadSaved, storageAvailable } from './storage.js';

// Files filed against a client's record: permits, inspection reports, plans,
// photos. The details of each file are saved with the rest of the app's data;
// the file itself goes to fileStore.js.

export const DOCUMENT_TYPES = appList('documentTypes', ['Permit', 'Inspection report', 'Plans / drawings', 'Panel schedule', 'Warranty', 'Photo', 'Other']);
export const MAX_FILE_BYTES = 25 * 1024 * 1024;
export const ACCEPTED = 'application/pdf,image/*';

let docs = loadSaved('documents', []);
if (!Array.isArray(docs)) docs = [];
// uploadFor: client id the upload window is open for. editing / viewing: a document id.
let ui = { uploadFor: null, editing: null, viewing: null };

const listeners = new Set();
const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
const emit = () => {
  listeners.forEach((fn) => fn());
  // The Home Files overlay is not React; ask it to redraw.
  if (typeof window !== 'undefined' && window.__homeShare && typeof window.__homeShare.refresh === 'function') window.__homeShare.refresh();
};
const persist = () => {
  if (!storageAvailable) return;
  try {
    window.localStorage.setItem(STORAGE_PREFIX + 'documents', JSON.stringify(docs));
  } catch (err) {
    // Out of space: the list still works for this session.
  }
};
const setDocs = (next) => { docs = next; persist(); emit(); };
const setUi = (patch) => { ui = { ...ui, ...patch }; emit(); };

export const useDocuments = () => useSyncExternalStore(subscribe, () => docs);
export const useDocumentsUi = () => useSyncExternalStore(subscribe, () => ui);
export const getDocuments = () => docs;
export const documentsFor = (clientId) => docs.filter((d) => String(d.clientId) === String(clientId)).sort((a, b) => String(b.date || b.addedAt).localeCompare(String(a.date || a.addedAt)));

export const isPdf = (d) => d.type === 'application/pdf' || /\.pdf$/i.test(d.fileName || '');
export const isImage = (d) => String(d.type || '').startsWith('image/');
export const fileSize = (bytes) => (bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);
const titleFrom = (fileName) => String(fileName || 'File').replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'File';

// details: { category, reference, date, note, title? }. Returns how many were kept on the device.
export const addDocuments = async (clientId, files, details) => {
  const added = [];
  for (const file of files) {
    const id = uid('doc');
    const kept = await putFile(id, file);
    added.push({
      id,
      clientId,
      title: files.length === 1 && details.title ? details.title : titleFrom(file.name),
      fileName: file.name,
      type: file.type || (/\.pdf$/i.test(file.name) ? 'application/pdf' : ''),
      size: file.size,
      category: details.category || DOCUMENT_TYPES[0] || 'Other',
      reference: details.reference || '',
      date: details.date || todayISO(),
      note: details.note || '',
      addedAt: todayISO(),
      kept,
    });
  }
  setDocs([...docs, ...added]);
  return { count: added.length, kept: added.filter((d) => d.kept).length };
};
export const updateDocument = (id, patch) => setDocs(docs.map((d) => (d.id === id ? { ...d, ...patch } : d)));
export const removeDocument = async (id) => {
  await deleteFile(id);
  if (ui.viewing === id) ui = { ...ui, viewing: null };
  setDocs(docs.filter((d) => d.id !== id));
};
export const documentBlob = (id) => getFile(id);

export const requestUpload = (clientId) => setUi({ uploadFor: clientId, editing: null });
export const requestEdit = (id) => setUi({ editing: id, uploadFor: null });
export const viewDocument = (id) => setUi({ viewing: id });
export const closeDocumentWindows = () => setUi({ uploadFor: null, editing: null, viewing: null });
export const closeViewer = () => setUi({ viewing: null });

// ---------- saving a file back to the device ----------

// True when the app is shown inside another page, where a page may not start a
// download or open a new tab itself.
export const embedded = (() => {
  try { return window.self !== window.top; } catch (err) { return true; }
})();

// Inside the Claude preview, saving goes through the host. Ask for that once,
// ahead of time, so a later click can use it straight away.
let hostDownloads = null;
if (typeof window !== 'undefined' && window.claude && typeof window.claude.use === 'function') {
  Promise.resolve(window.claude.use('downloads')).then((d) => { hostDownloads = d || null; }).catch(() => {});
}

// Resolves 'saved', 'declined' or 'blocked'.
export const saveToDevice = async (blob, fileName) => {
  if (hostDownloads) {
    try {
      await hostDownloads.save({ filename: fileName, data: blob });
      return 'saved';
    } catch (err) {
      return err && err.code === 'declined' ? 'declined' : 'blocked';
    }
  }
  if (embedded) return 'blocked';
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  return 'saved';
};
