import React, { useState } from 'react';
import { ArrowLeft, Building2, ClipboardList, MapPin, Printer, Trash2, User } from 'lucide-react';
import { addressLines, contractorOf, formatDate, isContractor } from '../lib/finance.js';
import { ConfirmDialog } from '../financials/ui.jsx';
import { inspectionStats } from './inspections.js';

const field = 'w-full px-2.5 py-2 border border-slate-300 rounded-md text-base sm:text-sm bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500';
const label = 'block text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1';
const smallBtn = 'inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-sm font-bold border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 whitespace-nowrap';

export const clientLabel = (c, clients) => {
  const gc = contractorOf(c, clients);
  return `${c.name}${isContractor(c) ? ' (contractor)' : gc ? ` — ${gc.name}` : ''}`;
};
export const siteAddress = (c) => (c ? addressLines(c.serviceSame ? c.billing : c.service).join(', ') : '');

// Who an inspection is for. With none open it lists the inspections on file and
// starts new ones; with one open it shows the customer, their contractor, the
// date and the inspector.
export default function InspectionBar({ clients, inspections, activeKey, inspection, onOpen, onStart, onLeave, onMeta, onAssign, onDelete, onReport }) {
  const [pick, setPick] = useState('');
  const [deleting, setDeleting] = useState(null);
  const byId = (key) => clients.find((c) => String(c.id) === String(key));
  const sorted = [...clients].sort((a, b) => a.name.localeCompare(b.name));
  const withInspection = sorted.filter((c) => inspections[String(c.id)]);
  const without = sorted.filter((c) => !inspections[String(c.id)]);
  const orphans = Object.keys(inspections).filter((key) => !byId(key));

  const client = activeKey ? byId(activeKey) : null;
  const gc = client ? contractorOf(client, clients) : undefined;

  const confirmDelete = deleting && (
    <ConfirmDialog
      title="Delete this inspection?"
      message={`Everything recorded for ${byId(deleting)?.name || 'this unassigned inspection'} (rooms, panels, equipment and notes) will be removed. This cannot be undone.`}
      confirmLabel="Delete inspection"
      onCancel={() => setDeleting(null)}
      onConfirm={() => { onDelete(deleting); setDeleting(null); }}
    />
  );

  if (!activeKey || !inspection) {
    const rows = [...withInspection.map((c) => String(c.id)), ...orphans];
    return (
      <div className="p-4 sm:p-6 space-y-5" data-testid="inspection-picker">
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <h3 className="font-bold text-slate-800 mb-1">Who is this inspection for?</h3>
          <p className="text-sm text-slate-600 mb-3">Each customer has their own inspection. Pick a customer to start one or open the one on file.</p>
          <form className="flex flex-col sm:flex-row gap-2" onSubmit={(e) => { e.preventDefault(); if (pick) (inspections[pick] ? onOpen(pick) : onStart(pick)); }} data-testid="inspection-start">
            <select className={`${field} sm:max-w-sm`} value={pick} onChange={(e) => setPick(e.target.value)} aria-label="Customer for the inspection">
              <option value="">Choose a customer…</option>
              {without.length > 0 && <optgroup label="No inspection yet">{without.map((c) => <option key={c.id} value={String(c.id)}>{clientLabel(c, clients)}</option>)}</optgroup>}
              {withInspection.length > 0 && <optgroup label="Inspection on file">{withInspection.map((c) => <option key={c.id} value={String(c.id)}>{clientLabel(c, clients)}</option>)}</optgroup>}
            </select>
            <button type="submit" disabled={!pick} className="px-4 py-2 rounded-md text-sm font-bold bg-orange-600 text-white hover:bg-orange-700 disabled:opacity-50">{pick && inspections[pick] ? 'Open inspection' : 'Start inspection'}</button>
          </form>
          {clients.length === 0 && <p className="text-sm text-slate-500 mt-2">Add a client first, under Financials &gt; Clients.</p>}
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-2">Inspections on file ({rows.length})</h3>
          {rows.length === 0 ? (
            <p className="text-sm text-slate-400 bg-white border border-slate-200 rounded-lg p-6 text-center">No inspections yet.</p>
          ) : (
            <ul className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-100" data-testid="inspection-list">
              {rows.map((key) => {
                const c = byId(key); const g = c ? contractorOf(c, clients) : undefined; const st = inspectionStats(inspections[key]);
                return (
                  <li key={key} className="flex flex-wrap items-center gap-3 px-3 py-3">
                    <button type="button" className="min-w-0 flex-1 text-left" onClick={() => onOpen(key)}>
                      <div className="font-bold text-slate-800 hover:text-orange-700 truncate">{c ? c.name : 'Not assigned to a customer'}</div>
                      <div className="text-xs text-slate-500 truncate">
                        {[c ? (g ? `Contractor: ${g.name}` : isContractor(c) ? 'Contractor' : 'Own client') : 'Recorded before customers were attached', formatDate(inspections[key].date), `${st.rooms} room${st.rooms === 1 ? '' : 's'} recorded`, `${st.panels} panel${st.panels === 1 ? '' : 's'} / disconnect${st.panels === 1 ? '' : 's'}`].filter(Boolean).join(' · ')}
                      </div>
                    </button>
                    <button type="button" className={smallBtn} onClick={() => onOpen(key)}>Open</button>
                    <button type="button" className="p-2 text-red-400 hover:text-red-600" onClick={() => setDeleting(key)} aria-label={`Delete inspection for ${c ? c.name : 'unassigned'}`}><Trash2 size={16} /></button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        {confirmDelete}
      </div>
    );
  }

  const st = inspectionStats(inspection);
  const free = without; // customers this inspection could be given to
  return (
    <div className="border-b border-gray-200 bg-white p-3 sm:p-4 space-y-3" data-testid="inspection-bar">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          {client ? (
            <>
              <div className="flex items-center gap-2 text-lg font-bold text-slate-800"><User size={18} className="text-slate-400 shrink-0" /><span className="truncate" data-testid="inspection-customer">{client.name}</span></div>
              <div className="flex items-center gap-2 text-sm text-slate-600 mt-0.5" data-testid="inspection-contractor"><Building2 size={15} className="text-slate-400 shrink-0" />{gc ? <span>Contractor: <b>{gc.name}</b></span> : isContractor(client) ? <span>This record is a contractor</span> : <span>Own client, no contractor</span>}</div>
              {siteAddress(client) && <div className="flex items-center gap-2 text-sm text-slate-600 mt-0.5"><MapPin size={15} className="text-slate-400 shrink-0" /><span className="truncate">{siteAddress(client)}</span></div>}
            </>
          ) : (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3" data-testid="inspection-unassigned">
              <div className="font-bold text-amber-900 text-sm">This inspection is not assigned to a customer.</div>
              <div className="flex flex-col sm:flex-row gap-2 mt-2">
                <select className={`${field} sm:w-64`} value={pick} onChange={(e) => setPick(e.target.value)} aria-label="Assign this inspection to a customer">
                  <option value="">Choose a customer…</option>
                  {free.map((c) => <option key={c.id} value={String(c.id)}>{clientLabel(c, clients)}</option>)}
                </select>
                <button type="button" disabled={!pick} className="px-3 py-2 rounded-md text-sm font-bold bg-amber-600 text-white hover:bg-amber-700 disabled:opacity-50" onClick={() => { onAssign(activeKey, pick); setPick(''); }}>Assign</button>
              </div>
              {free.length === 0 && <p className="text-xs text-amber-800 mt-1">Every customer already has an inspection. Add a client, or delete one of the other inspections first.</p>}
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={smallBtn} onClick={onLeave}><ArrowLeft size={15} /> All inspections</button>
          <button type="button" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-bold bg-orange-600 text-white hover:bg-orange-700 whitespace-nowrap" onClick={onReport}><Printer size={15} /> Report</button>
          <button type="button" className="p-2 text-red-400 hover:text-red-600" onClick={() => setDeleting(activeKey)} aria-label="Delete this inspection"><Trash2 size={16} /></button>
        </div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <label className="block"><span className={label}>Inspection date</span><input type="date" className={field} value={inspection.date} onChange={(e) => onMeta({ date: e.target.value })} /></label>
        <label className="block"><span className={label}>Inspected by</span><input className={field} value={inspection.inspector} onChange={(e) => onMeta({ inspector: e.target.value })} placeholder="Name" /></label>
        <label className="block col-span-2"><span className={label}>Summary / notes for the report</span><input className={field} value={inspection.notes} onChange={(e) => onMeta({ notes: e.target.value })} placeholder="e.g. Annual inspection. Two panels need attention." /></label>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500"><span className="inline-flex items-center gap-1"><ClipboardList size={13} /> {st.rooms} of {st.totalRooms} rooms recorded</span><span>{st.panels} panel{st.panels === 1 ? '' : 's'} / disconnect{st.panels === 1 ? '' : 's'}</span><span>{st.equipment} equipment item{st.equipment === 1 ? '' : 's'}</span>{st.unchecked > 0 && <span className="text-amber-700 font-bold">{st.unchecked} torque check{st.unchecked === 1 ? '' : 's'} not done</span>}</div>
      {confirmDelete}
    </div>
  );
}
