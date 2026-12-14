import React, { useState } from 'react';
import { Download, Eye, FileText, Image, Pencil, Trash2, Upload } from 'lucide-react';
import { documentsFor, fileSize, isImage, removeDocument, requestEdit, requestUpload, useDocuments, viewDocument } from '../lib/documents.js';
import { formatDate } from '../lib/finance.js';
import { ConfirmDialog, EmptyState, btn } from '../financials/ui.jsx';
import { downloadDocument } from './DocumentsHost.jsx';

// The Files tab on a client: permits, inspection reports, plans and photos.
export default function ClientFiles({ client, showToast }) {
  useDocuments(); // re-render when files change
  const [deleting, setDeleting] = useState(null);
  const list = documentsFor(client.id);
  const lost = list.filter((d) => d.kept === false).length;

  return (
    <div className="p-4 sm:p-6 space-y-4" data-testid="client-files">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500 max-w-xl">Permits, inspection reports, plans and photos for this {client.kind === 'contractor' ? 'contractor' : 'client and their home'}. Kept on this device only.</p>
        <button type="button" className={btn.primary} onClick={() => requestUpload(client.id)}><Upload size={16} /> Add permit or file</button>
      </div>
      {lost > 0 && <p className="text-sm bg-amber-50 border border-amber-200 text-amber-800 rounded-lg px-3 py-2">This browser could not store {lost === 1 ? 'one file' : `${lost} files`}. {lost === 1 ? 'It' : 'They'} will be gone when the page is closed.</p>}
      {list.length === 0 ? (
        <EmptyState icon={FileText} title="No files yet">Add the permit, inspection sign-off or plans so they are with the client's record.</EmptyState>
      ) : (
        <ul className="border border-slate-200 rounded-lg divide-y divide-slate-100">
          {list.map((d) => (
            <li key={d.id} className="flex flex-wrap items-center gap-3 px-3 py-3">
              <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center shrink-0">{isImage(d) ? <Image size={18} /> : <FileText size={18} />}</div>
              <button type="button" className="min-w-0 flex-1 text-left" onClick={() => viewDocument(d.id)}>
                <div className="font-bold text-slate-800 truncate hover:text-green-700">{d.title}</div>
                <div className="text-xs text-slate-500 truncate">{[d.category, d.reference && `No. ${d.reference}`, formatDate(d.date), fileSize(d.size)].filter(Boolean).join(' · ')}</div>
                {d.note && <div className="text-xs text-slate-500 truncate">{d.note}</div>}
              </button>
              <div className="flex items-center gap-1 ml-auto">
                <button type="button" className={btn.small} onClick={() => viewDocument(d.id)}><Eye size={14} /> View</button>
                <button type="button" className="p-2 text-slate-500 hover:text-slate-800" onClick={() => downloadDocument(d, showToast)} aria-label={`Download ${d.title}`}><Download size={16} /></button>
                <button type="button" className="p-2 text-slate-500 hover:text-slate-800" onClick={() => requestEdit(d.id)} aria-label={`Edit details of ${d.title}`}><Pencil size={16} /></button>
                <button type="button" className="p-2 text-red-400 hover:text-red-600" onClick={() => setDeleting(d)} aria-label={`Delete ${d.title}`}><Trash2 size={16} /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {deleting && (
        <ConfirmDialog
          title="Delete file?"
          message={`"${deleting.title}" will be removed from this client's record and from this device. This cannot be undone.`}
          onCancel={() => setDeleting(null)}
          onConfirm={async () => { await removeDocument(deleting.id); setDeleting(null); showToast('File deleted'); }}
        />
      )}
    </div>
  );
}
