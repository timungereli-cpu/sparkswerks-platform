import React, { useState } from 'react';
import { ArrowLeft, Printer } from 'lucide-react';
import { addressLines, contractorOf, formatDate, isContractor } from '../lib/finance.js';
import { btn } from '../financials/ui.jsx';
import { photoCount, roomOwner, usePhotos } from '../lib/photos.js';
import { PhotoPrintGrid } from '../photos/Photos.jsx';
import { HEALTH_GROUPS, TORQUE_LABELS, inspectionStats, panelTorqueFields, roomHasData, roomTotals } from './inspections.js';

const embedded = (() => {
  try { return window.self !== window.top; } catch (err) { return true; }
})();

const DEVICES = { receptacles: 'Receptacles', switch1p: 'Single-pole switches', switch3w: '3-way switches', switch4w: '4-way switches', smoke: 'Smoke alarms', co: 'CO alarms' };
const Block = ({ title, children }) => (
  <div>
    <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500 mb-1">{title}</div>
    {children}
  </div>
);
const Heading = ({ children }) => <h3 className="text-base font-bold text-slate-900 border-b-2 border-slate-800 pb-1 mt-7 mb-3">{children}</h3>;

// The inspection as a document for the customer and their contractor.
export default function InspectionReport({ inspection, client, clients, company, history = [], onClose, showToast }) {
  const gc = client ? contractorOf(client, clients) : undefined;
  const st = inspectionStats(inspection);
  const totals = roomTotals(inspection.rooms);
  // history is this customer's inspections, newest first
  const index = history.findIndex((r) => r.id === inspection.id);
  const earlier = index >= 0 ? history[index + 1] : null;
  usePhotos();
  const [withPhotos, setWithPhotos] = useState(true);
  const photosIn = (r) => photoCount(roomOwner(inspection.id, r.id));
  const photoTotal = inspection.rooms.reduce((n, r) => n + photosIn(r), 0);
  // A room belongs in the report if anything was recorded in it, photos included.
  const rooms = inspection.rooms.filter((r) => roomHasData(r) || (withPhotos && photosIn(r) > 0));
  const groups = HEALTH_GROUPS.map(([key, title]) => [key, title, inspection.health[key] || []]).filter(([, , list]) => list.length > 0);
  const equipment = inspection.equipment.filter((e) => e && (e.name || e.model || e.serial));
  const bulbs = Object.values(inspection.rooms.reduce((acc, r) => {
    (r.fixtures || []).forEach((f) => {
      const key = [f.base, f.watts, f.color].map((v) => String(v || '?').trim().toLowerCase()).join('|');
      acc[key] = acc[key] || { base: f.base || '?', watts: f.watts || '?', color: f.color || '?', count: 0, rooms: [] };
      acc[key].count += parseInt(f.count, 10) || 0;
      if (!acc[key].rooms.includes(r.name)) acc[key].rooms.push(r.name);
    });
    return acc;
  }, {}));
  const site = client ? addressLines(client.serviceSame ? client.billing : client.service) : [];

  const print = () => {
    if (embedded) return showToast('Printing works once the app runs on its own website');
    window.print();
    return undefined;
  };

  return (
    <div className="print-overlay fixed inset-0 z-[55] bg-slate-600 overflow-y-auto animate-in fade-in" role="dialog" aria-modal="true" aria-label="Inspection report" style={{ colorScheme: 'light' }}>
      <div className="no-print sticky top-0 z-10 bg-slate-800 text-white px-3 sm:px-6 py-3 flex items-center justify-between gap-2">
        <button type="button" className="inline-flex items-center gap-2 px-3 py-2 rounded-md text-sm font-bold hover:bg-slate-700" onClick={onClose}><ArrowLeft size={16} /> Back</button>
        <span className="text-sm text-slate-300 truncate">Inspection report{client ? `: ${client.name}` : ''}</span>
        <span className="flex items-center gap-3">
          {photoTotal > 0 && <label className="hidden sm:flex items-center gap-1.5 text-sm cursor-pointer"><input type="checkbox" checked={withPhotos} onChange={(e) => setWithPhotos(e.target.checked)} className="h-4 w-4 accent-green-600" data-testid="report-with-photos" /> Photos ({photoTotal})</label>}
          <button type="button" className={btn.primary} onClick={print}><Printer size={16} /> Print / save PDF</button>
        </span>
      </div>

      <div className="print-sheet theme-light bg-white text-slate-900 max-w-[850px] mx-auto my-4 sm:my-8 p-6 sm:p-12 shadow-2xl text-sm" data-testid="inspection-sheet">
        <div className="flex flex-col sm:flex-row justify-between gap-6 pb-6 border-b-2 border-slate-800">
          <div>
            <div className="text-2xl font-bold">{company.name || 'Your company'}</div>
            <div className="text-slate-600 mt-1">
              {company.street && <div>{company.street}</div>}
              {company.cityStateZip && <div>{company.cityStateZip}</div>}
              {company.phone && <div>{company.phone}</div>}
              {company.email && <div>{company.email}</div>}
              {company.license && <div>License {company.license}</div>}
            </div>
          </div>
          <div className="sm:text-right">
            <div className="text-2xl font-bold tracking-wide text-slate-800">ELECTRICAL INSPECTION</div>
            <div className="text-slate-500">Maintenance &amp; safety report</div>
            <table className="sm:ml-auto mt-2">
              <tbody>
                <tr><td className="pr-4 text-slate-500">Date</td><td className="font-bold">{formatDate(inspection.date)}</td></tr>
                <tr><td className="pr-4 text-slate-500">Inspected by</td><td>{inspection.inspector || '—'}</td></tr>
                {history.length > 1 && index >= 0 && <tr><td className="pr-4 text-slate-500">Visit</td><td data-testid="report-visit">{history.length - index} of {history.length}{earlier ? `, previous ${formatDate(earlier.date)}` : ''}</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-6" data-testid="report-parties">
          <Block title="Customer">
            {client ? (
              <>
                <div className="font-bold">{client.name}</div>
                {client.company && client.company !== client.name && <div>{client.company}</div>}
                {client.phone && <div className="text-slate-600">{client.phone}</div>}
                {client.email && <div className="text-slate-600 break-all">{client.email}</div>}
              </>
            ) : <div className="text-slate-500">Not assigned to a customer</div>}
          </Block>
          <Block title="Contractor">
            {gc ? (
              <>
                <div className="font-bold">{gc.name}</div>
                {gc.contact && <div>{gc.contact}</div>}
                {gc.phone && <div className="text-slate-600">{gc.phone}</div>}
                {gc.email && <div className="text-slate-600 break-all">{gc.email}</div>}
              </>
            ) : <div className="text-slate-500">{client && isContractor(client) ? 'This record is the contractor' : 'None. Direct client'}</div>}
          </Block>
          <Block title="Property">
            {site.length > 0 ? site.map((l, i) => <div key={i}>{l}</div>) : <div className="text-slate-500">No address on file</div>}
          </Block>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-100 rounded-lg p-3 text-center">
          <div><div className="text-xl font-bold">{st.rooms}</div><div className="text-xs text-slate-600">Rooms recorded</div></div>
          <div><div className="text-xl font-bold">{st.panels}</div><div className="text-xs text-slate-600">Panels &amp; disconnects</div></div>
          <div><div className="text-xl font-bold">{st.equipment}</div><div className="text-xs text-slate-600">Equipment items</div></div>
          <div><div className={`text-xl font-bold ${st.unchecked ? 'text-amber-700' : ''}`}>{st.unchecked}</div><div className="text-xs text-slate-600">Torque checks not done</div></div>
        </div>
        {inspection.notes && <p className="mt-4 whitespace-pre-wrap"><b>Summary: </b>{inspection.notes}</p>}

        <Heading>Panels and disconnects</Heading>
        {groups.length === 0 && <p className="text-slate-500">None recorded.</p>}
        {groups.map(([key, title, list]) => (
          <div key={key} className="mb-4">
            <div className="font-bold text-slate-700 mb-1">{title}</div>
            {list.map((p, i) => {
              const facts = [p.name, p.loc || p.location, p.amps && `${p.amps} A`, p.size && `${p.size} circuits`, p.mainBreaker && p.mainBreaker !== 'N/A' && `${p.mainBreaker} A main`, p.ampacity && (key === 'mainPanels' || key === 'subPanels') && `${p.ampacity} A bus`, p.aic && `${p.aic} AIC`, p.mca && `MCA ${p.mca}`, p.mop && `MOP ${p.mop}`, p.wire && `#${p.wire} ${p.type || ''}`.trim(), p.fuse, p.manufacturer].filter(Boolean);
              const circuits = (p.circuits || []).map((c, n) => ({ n, ...(c || {}) })).filter((c) => c.name || c.amps);
              return (
                <div key={p.id} className="border border-slate-200 rounded p-3 mb-2 break-inside-avoid">
                  <div className="font-medium">{title.replace(/s$/, '')} {i + 1}{facts.length ? `: ${facts.join(' · ')}` : ''}</div>
                  <div className="text-slate-600 mt-1">
                    {panelTorqueFields(key).map((f) => <span key={f} className="inline-block mr-4">{TORQUE_LABELS[f]}: <b className={(p[f] || 'Not checked') === 'Not checked' ? 'text-amber-700' : ''}>{p[f] || 'Not checked'}</b></span>)}
                  </div>
                  {circuits.length > 0 && (
                    <table className="w-full mt-2 text-xs">
                      <thead><tr className="text-left text-slate-500 border-b border-slate-200"><th className="py-1 w-10">#</th><th className="py-1">Circuit</th><th className="py-1 w-16">Amps</th><th className="py-1 w-20">Type</th><th className="py-1 w-28">Torque</th></tr></thead>
                      <tbody>{circuits.map((c) => <tr key={c.n} className="border-b border-slate-100"><td className="py-1">{c.n}</td><td className="py-1">{c.name || 'Spare'}</td><td className="py-1">{c.amps ? `${c.amps} A` : ''}</td><td className="py-1">{c.type || ''}</td><td className="py-1">{c.torque || 'Not checked'}</td></tr>)}</tbody>
                    </table>
                  )}
                </div>
              );
            })}
          </div>
        ))}

        <Heading>Room by room</Heading>
        {rooms.length === 0 && <p className="text-slate-500">No rooms recorded.</p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {rooms.map((r) => {
            const rows = [
              ...Object.entries(r.deviceCounts || {}).filter(([, d]) => Number(d?.count) > 0).map(([k, d]) => `${Number(d.count)} × ${DEVICES[k] || k}${d.color ? ` (${d.color})` : ''}`),
              ...(r.controls || []).map((c) => `${Number(c.count) || 1} × ${c.type}${c.color ? ` (${c.color})` : ''}`),
              ...(r.fixtures || []).map((f) => `${Number(f.count) || 1} × ${f.type}${[f.base, f.watts && `${f.watts} W`, f.color].filter(Boolean).length ? `: ${[f.base, f.watts && `${f.watts} W`, f.color].filter(Boolean).join(', ')}` : ''}`),
            ];
            return (
              <div key={r.id} className="border border-slate-200 rounded p-3 break-inside-avoid">
                <div className="font-bold">{r.name}</div>
                {rows.length > 0 && <ul className="list-disc ml-5 text-slate-700">{rows.map((t, i) => <li key={i}>{t}</li>)}</ul>}
                {String(r.notes || '').trim() && <p className="text-slate-600 mt-1 whitespace-pre-wrap"><b>Note: </b>{r.notes}</p>}
                {withPhotos && <PhotoPrintGrid owner={roomOwner(inspection.id, r.id)} />}
              </div>
            );
          })}
        </div>

        <Heading>Quantity totals</Heading>
        {totals.count === 0 ? <p className="text-slate-500">Nothing counted yet.</p> : (
          <div data-testid="report-totals">
            <p className="text-slate-600 mb-2">Items that match on every detail are added together across all rooms.</p>
            {[['Devices', totals.devices], ['Smart controls', totals.controls], ['Fixtures', totals.fixtures]].filter(([, lines]) => lines.length > 0).map(([title, lines]) => (
              <table key={title} className="w-full mb-4 break-inside-avoid">
                <thead>
                  <tr className="text-left text-xs uppercase text-slate-500 border-b border-slate-300"><th className="py-1">{title}</th><th className="py-1">Details</th><th className="py-1 w-16 text-right">Total</th><th className="py-1 pl-4">Rooms</th></tr>
                </thead>
                <tbody>
                  {lines.map((l, i) => <tr key={i} className="border-b border-slate-100 align-top"><td className="py-1 font-medium">{l.item}</td><td className="py-1 text-slate-600">{l.detail || '—'}</td><td className="py-1 text-right font-bold">{l.qty}</td><td className="py-1 pl-4 text-slate-600">{l.rooms.join(', ')}</td></tr>)}
                  <tr className="bg-slate-100"><td className="py-1 pl-2 font-bold" colSpan={2}>All {title.toLowerCase()}</td><td className="py-1 text-right font-bold">{totals.sum(lines)}</td><td className="py-1 pl-4 text-slate-600">{lines.length} kind{lines.length === 1 ? '' : 's'}</td></tr>
                </tbody>
              </table>
            ))}
          </div>
        )}

        <Heading>Equipment</Heading>
        {equipment.length === 0 ? <p className="text-slate-500">None recorded.</p> : (
          <table className="w-full">
            <thead><tr className="text-left text-xs uppercase text-slate-500 border-b border-slate-300"><th className="py-1">Name</th><th className="py-1">Volts</th><th className="py-1">Amps</th><th className="py-1">Model / serial</th></tr></thead>
            <tbody>{equipment.map((e) => <tr key={e.id} className="border-b border-slate-100"><td className="py-1 font-medium">{e.name || 'Equipment'}</td><td className="py-1">{e.volts}</td><td className="py-1">{e.amps}</td><td className="py-1">{[e.model, e.serial].filter(Boolean).join(' / ')}</td></tr>)}</tbody>
          </table>
        )}

        {bulbs.length > 0 && (
          <>
            <Heading>Lamps and bulbs</Heading>
            <table className="w-full">
              <thead><tr className="text-left text-xs uppercase text-slate-500 border-b border-slate-300"><th className="py-1">Lamp</th><th className="py-1 w-14">Qty</th><th className="py-1">Rooms</th></tr></thead>
              <tbody>{bulbs.map((b, i) => <tr key={i} className="border-b border-slate-100"><td className="py-1 font-medium">{b.base} / {b.watts} W / {b.color}</td><td className="py-1">{b.count}</td><td className="py-1 text-slate-600">{b.rooms.join(', ')}</td></tr>)}</tbody>
            </table>
          </>
        )}

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-8 text-slate-600 break-inside-avoid">
          <div><div className="border-b border-slate-400 h-8" /><div className="text-xs mt-1">Inspector signature</div></div>
          <div><div className="border-b border-slate-400 h-8" /><div className="text-xs mt-1">Date</div></div>
        </div>
      </div>
    </div>
  );
}
