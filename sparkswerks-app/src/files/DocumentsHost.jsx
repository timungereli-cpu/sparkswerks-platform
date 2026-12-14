import React, { useEffect, useRef, useState } from 'react';
import { Download, ExternalLink, FileText, Upload, X } from 'lucide-react';
import {
  ACCEPTED, DOCUMENT_TYPES, MAX_FILE_BYTES, addDocuments, closeDocumentWindows, closeViewer, documentBlob, embedded,
  fileSize, isImage, isPdf, saveToDevice, updateDocument, useDocuments, useDocumentsUi,
} from '../lib/documents.js';
import { formatDate, todayISO } from '../lib/finance.js';
import { optionsWith } from '../lib/lists.js';
import { Field, Modal, btn, inputCls } from '../financials/ui.jsx';

// Upload or edit window. With `doc` it edits that file's details; otherwise it adds files.
function DetailsForm({ clientName, clientId, doc, showToast }) {
  const [files, setFiles] = useState([]);
  const [form, setForm] = useState({
    title: doc?.title || '',
    category: doc?.category || DOCUMENT_TYPES[0] || 'Other',
    reference: doc?.reference || '',
    date: doc?.date || todayISO(),
    note: doc?.note || '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const input = useRef(null);
  const set = (patch) => { setForm((f) => ({ ...f, ...patch })); setError(''); };

  const choose = (list) => {
    const picked = Array.from(list || []);
    const wrongType = picked.filter((f) => !(f.type === 'application/pdf' || f.type.startsWith('image/') || /\.pdf$/i.test(f.name)));
    const tooBig = picked.filter((f) => f.size > MAX_FILE_BYTES);
    if (wrongType.length) return setError(`Only PDFs and images can be added. Not added: ${wrongType.map((f) => f.name).join(', ')}`);
    if (tooBig.length) return setError(`Each file can be up to ${fileSize(MAX_FILE_BYTES)}. Too large: ${tooBig.map((f) => f.name).join(', ')}`);
    setFiles(picked);
    setError('');
    if (picked.length === 1 && !form.title) setForm((f) => ({ ...f, title: picked[0].name.replace(/\.[^.]+$/, '') }));
  };

  const save = async (e) => {
    e.preventDefault();
    if (doc) {
      if (!form.title.trim()) return setError('Give the file a name.');
      updateDocument(doc.id, { ...form, title: form.title.trim(), reference: form.reference.trim(), note: form.note.trim() });
      showToast('File details saved');
      return closeDocumentWindows();
    }
    if (!files.length) return setError('Choose at least one PDF or image.');
    setBusy(true);
    try {
      const result = await addDocuments(clientId, files, { ...form, title: form.title.trim(), reference: form.reference.trim(), note: form.note.trim() });
      showToast(result.kept === result.count
        ? `${result.count} file${result.count === 1 ? '' : 's'} added to ${clientName}`
        : 'Added, but this browser could not store the file. It will be gone when you close the page.');
      closeDocumentWindows();
    } catch (err) {
      setError('That file could not be read. Try choosing it again.');
      setBusy(false);
    }
  };

  return (
    <Modal
      top
      title={doc ? 'Edit file details' : `Add files for ${clientName}`}
      onClose={closeDocumentWindows}
      footer={
        <>
          <button type="button" className={btn.secondary} onClick={closeDocumentWindows}>Cancel</button>
          <button type="submit" form="doc-form" className={btn.primary} disabled={busy}>{doc ? 'Save details' : busy ? 'Adding…' : 'Add to file'}</button>
        </>
      }
    >
      <form id="doc-form" onSubmit={save} className="grid grid-cols-2 gap-3">
        {!doc && (
          <div className="col-span-2">
            <div
              className={`border-2 border-dashed rounded-lg p-5 text-center ${dragging ? 'border-green-600 bg-green-50' : 'border-slate-300 bg-slate-50'}`}
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => { e.preventDefault(); setDragging(false); choose(e.dataTransfer.files); }}
            >
              <Upload size={22} className="mx-auto text-slate-400 mb-2" />
              <p className="text-sm text-slate-600 mb-2">Permits, inspection reports, plans and photos. PDF or image, up to {fileSize(MAX_FILE_BYTES)} each.</p>
              <button type="button" className={btn.secondary} onClick={() => input.current?.click()}>Choose files</button>
              <input ref={input} type="file" accept={ACCEPTED} multiple className="sr-only" onChange={(e) => choose(e.target.files)} aria-label="Choose files to add" data-testid="doc-file-input" />
            </div>
            {files.length > 0 && (
              <ul className="mt-2 text-sm text-slate-700 space-y-1" data-testid="doc-chosen">
                {files.map((f) => <li key={f.name + f.size} className="flex items-center gap-2"><FileText size={14} className="text-slate-400 shrink-0" /><span className="truncate">{f.name}</span><span className="text-slate-400 shrink-0">{fileSize(f.size)}</span></li>)}
              </ul>
            )}
          </div>
        )}
        {(doc || files.length <= 1) && (
          <Field label="Name" className="col-span-2">
            <input className={inputCls} value={form.title} onChange={(e) => set({ title: e.target.value })} placeholder="e.g. Electrical permit, service upgrade" />
          </Field>
        )}
        {!doc && files.length > 1 && <p className="col-span-2 text-xs text-slate-500">Each file is named after its file name. You can rename them afterwards.</p>}
        <Field label="Type">
          <select className={inputCls} value={form.category} onChange={(e) => set({ category: e.target.value })}>
            {optionsWith(DOCUMENT_TYPES, form.category).map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <Field label="Document date">
          <input className={inputCls} type="date" value={form.date} onChange={(e) => set({ date: e.target.value })} />
        </Field>
        <Field label="Permit or reference no." className="col-span-2 sm:col-span-1">
          <input className={inputCls} value={form.reference} onChange={(e) => set({ reference: e.target.value })} placeholder="Optional" />
        </Field>
        <Field label="Note" className="col-span-2 sm:col-span-1">
          <input className={inputCls} value={form.note} onChange={(e) => set({ note: e.target.value })} placeholder="Optional" />
        </Field>
        {error && <p className="col-span-2 text-sm font-medium text-red-600" role="alert">{error}</p>}
      </form>
    </Modal>
  );
}

export const downloadDocument = async (doc, showToast) => {
  const blob = await documentBlob(doc.id);
  if (!blob) return showToast('This file is no longer stored on this device');
  const ext = (doc.fileName || '').match(/\.[A-Za-z0-9]+$/)?.[0] || (isPdf(doc) ? '.pdf' : '');
  const result = await saveToDevice(blob, doc.fileName || `${doc.title}${ext}`);
  if (result === 'blocked') showToast('Downloading is blocked inside this preview. It works once the app runs on its own website.');
  return undefined;
};

function Viewer({ doc, showToast }) {
  const [url, setUrl] = useState(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    let made = null;
    let cancelled = false;
    documentBlob(doc.id).then((blob) => {
      if (cancelled) return;
      if (!blob) return setMissing(true);
      made = URL.createObjectURL(blob);
      setUrl(made);
    });
    return () => { cancelled = true; if (made) URL.revokeObjectURL(made); };
  }, [doc.id]);

  const pdf = isPdf(doc);
  return (
    <div className="fixed inset-0 z-[90] bg-slate-900/90 flex flex-col animate-in fade-in" role="dialog" aria-modal="true" aria-label={`File: ${doc.title}`} style={{ colorScheme: 'light' }}>
      <div className="shrink-0 bg-slate-800 text-white px-3 sm:px-6 py-3 flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <div className="font-bold truncate">{doc.title}</div>
          <div className="text-xs text-slate-300 truncate">{[doc.category, doc.reference && `No. ${doc.reference}`, formatDate(doc.date), fileSize(doc.size)].filter(Boolean).join(' · ')}</div>
        </div>
        {url && !embedded && <a className="hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-md text-sm font-bold border border-slate-500 hover:bg-slate-700" href={url} target="_blank" rel="noreferrer"><ExternalLink size={16} /> Open in new tab</a>}
        <button type="button" className={btn.primary} onClick={() => downloadDocument(doc, showToast)} disabled={!url}><Download size={16} /> <span className="hidden sm:inline">Download</span></button>
        <button type="button" onClick={closeViewer} aria-label="Close" className="p-2 rounded-full hover:bg-slate-700"><X size={20} /></button>
      </div>
      <div className="flex-1 min-h-0 overflow-auto flex items-center justify-center p-3" data-testid="doc-viewer-body">
        {missing && <p className="bg-white rounded-lg p-6 text-sm text-slate-700 max-w-sm text-center">This file is no longer stored on this device. Its details are still listed, but the file needs to be added again.</p>}
        {!missing && !url && <p className="text-slate-300 text-sm">Opening…</p>}
        {url && isImage(doc) && <img src={url} alt={doc.title} className="max-w-full max-h-full object-contain bg-white rounded shadow-xl" />}
        {url && pdf && !embedded && <iframe src={url} title={doc.title} className="w-full h-full bg-white rounded shadow-xl" />}
        {url && pdf && embedded && (
          <div className="bg-white rounded-lg p-6 text-center max-w-sm">
            <FileText size={32} className="mx-auto text-slate-400 mb-3" />
            <p className="font-bold text-slate-800">{doc.fileName}</p>
            <p className="text-sm text-slate-600 mt-1 mb-4">This preview cannot show a PDF inside the page. Download it to open it.</p>
            <button type="button" className={btn.primary} onClick={() => downloadDocument(doc, showToast)}><Download size={16} /> Download</button>
          </div>
        )}
        {url && !pdf && !isImage(doc) && <p className="bg-white rounded-lg p-6 text-sm text-slate-700">This kind of file cannot be shown here. Download it to open it.</p>}
      </div>
    </div>
  );
}

// Rendered once at the top of the app so the upload and viewer windows can open
// from anywhere, including from the Home Files overlay.
export default function DocumentsHost({ clients, showToast }) {
  const ui = useDocumentsUi();
  const docs = useDocuments();
  const editing = ui.editing ? docs.find((d) => d.id === ui.editing) : null;
  const viewing = ui.viewing ? docs.find((d) => d.id === ui.viewing) : null;
  const client = ui.uploadFor != null ? clients.find((c) => String(c.id) === String(ui.uploadFor)) : null;
  return (
    <div className="no-print">
      {client && <DetailsForm key={`add-${client.id}`} clientId={client.id} clientName={client.name} showToast={showToast} />}
      {editing && <DetailsForm key={`edit-${editing.id}`} doc={editing} showToast={showToast} />}
      {viewing && <Viewer key={viewing.id} doc={viewing} showToast={showToast} />}
    </div>
  );
}
