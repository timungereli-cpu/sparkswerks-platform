import React, { useState } from 'react';
import { CreditCard, FileText, Plus, Search } from 'lucide-react';
import { calcTotals, contractorOf, daysBetween, estimateStatus, formatDate, invoiceStatus, money, salesSummary, todayISO } from '../lib/finance.js';
import { EmptyState, MoneyTile, StatusBadge, btn, inputCls } from './ui.jsx';

const ESTIMATE_FILTERS = ['All', 'Pending', 'Accepted', 'Declined', 'Invoiced', 'Expired'];
const INVOICE_FILTERS = ['All', 'Unpaid', 'Open', 'Partial', 'Overdue', 'Paid', 'Void'];

const dueText = (inv, status, today) => {
  if (status === 'Paid' || status === 'Void' || !inv.dueDate) return '';
  const d = daysBetween(today, inv.dueDate);
  if (d < 0) return `${-d} day${d === -1 ? '' : 's'} late`;
  if (d === 0) return 'Due today';
  return `Due in ${d} day${d === 1 ? '' : 's'}`;
};

// List of estimates or invoices with the QuickBooks-style money bar on top.
export default function DocumentList({ kind, estimates, invoices, clients, filter, setFilter, onNew, onOpen, onAction }) {
  const isInvoice = kind === 'invoice';
  const [query, setQuery] = useState('');
  const today = todayISO();
  const summary = salesSummary(estimates, invoices, today);
  const clientOf = (d) => clients.find((c) => String(c.id) === String(d.clientId));
  const clientName = (d) => clientOf(d)?.name || d.clientName || 'No client';
  const viaName = (d) => { const c = clientOf(d); return c ? contractorOf(c, clients)?.name || '' : ''; };

  const rows = (isInvoice ? invoices : estimates)
    .map((d) => ({ doc: d, status: isInvoice ? invoiceStatus(d, today) : estimateStatus(d, today), totals: calcTotals(d), client: clientName(d), via: viaName(d) }))
    .filter((r) => filter === 'All' || r.status === filter || (filter === 'Unpaid' && ['Open', 'Partial', 'Overdue'].includes(r.status)))
    .filter((r) => {
      const q = query.trim().toLowerCase();
      return !q || [r.doc.number, r.client, r.via, r.doc.title, r.doc.memo].some((s) => String(s || '').toLowerCase().includes(q));
    })
    .sort((a, b) => (b.doc.date || '').localeCompare(a.doc.date || '') || String(b.doc.number).localeCompare(String(a.doc.number)));

  const actionsFor = ({ doc, status, totals }) => {
    const list = [['open', 'Edit'], ['preview', 'Preview / print']];
    list.push(doc.sentAt ? ['unsent', 'Mark as not sent'] : ['sent', 'Mark as sent']);
    if (isInvoice) {
      if (status !== 'Void' && totals.balance > 0) list.push(['pay', 'Receive payment']);
      list.push(['duplicate', 'Duplicate']);
      if (status !== 'Void' && totals.paid === 0) list.push(['void', 'Void']);
      if (status === 'Void') list.push(['unvoid', 'Restore (un-void)']);
      if (totals.paid === 0) list.push(['delete', 'Delete']);
    } else {
      if (doc.status !== 'Invoiced') list.push(['convert', 'Create invoice']);
      if (doc.status !== 'Accepted' && doc.status !== 'Invoiced') list.push(['accept', 'Mark accepted']);
      if (doc.status !== 'Declined' && doc.status !== 'Invoiced') list.push(['decline', 'Mark declined']);
      if (doc.status !== 'Pending') list.push(['pending', 'Mark pending']);
      list.push(['duplicate', 'Duplicate'], ['delete', 'Delete']);
    }
    return list;
  };

  const primaryFor = ({ doc, status, totals }) =>
    isInvoice
      ? status !== 'Void' && totals.balance > 0 ? ['pay', 'Receive payment'] : ['preview', 'View']
      : doc.status === 'Invoiced' ? ['preview', 'View'] : ['convert', 'Create invoice'];

  return (
    <div className="p-3 sm:p-6 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="text-2xl font-bold text-slate-800">{isInvoice ? 'Invoices' : 'Estimates'}</h2>
        <button type="button" className={btn.primary} onClick={onNew}><Plus size={16} /> New {isInvoice ? 'invoice' : 'estimate'}</button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <MoneyTile label="Open estimates" tone="blue" amount={money(summary.openEstimates.amount)} sub={`${summary.openEstimates.count} waiting`} onClick={isInvoice ? undefined : () => setFilter('Pending')} active={!isInvoice && filter === 'Pending'} />
        <MoneyTile label="Unpaid invoices" tone="amber" amount={money(summary.unpaid.amount)} sub={`${summary.unpaid.count} open`} onClick={isInvoice ? () => setFilter('Unpaid') : undefined} active={isInvoice && filter === 'Unpaid'} />
        <MoneyTile label="Overdue" tone="red" amount={money(summary.overdue.amount)} sub={`${summary.overdue.count} late`} onClick={isInvoice ? () => setFilter('Overdue') : undefined} active={isInvoice && filter === 'Overdue'} />
        <MoneyTile label="Paid, last 30 days" tone="green" amount={money(summary.paid30.amount)} sub={`${summary.paid30.count} payment${summary.paid30.count === 1 ? '' : 's'}`} onClick={isInvoice ? () => setFilter('Paid') : undefined} active={isInvoice && filter === 'Paid'} />
      </div>

      <div className="flex flex-col sm:flex-row gap-2 mb-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className={`${inputCls} pl-8`} placeholder="Search by number, client, contractor or job" value={query} onChange={(e) => setQuery(e.target.value)} aria-label={`Search ${isInvoice ? 'invoices' : 'estimates'}`} />
        </div>
        <select className={`${inputCls} sm:w-44`} value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by status">
          {(isInvoice ? INVOICE_FILTERS : ESTIMATE_FILTERS).map((f) => <option key={f} value={f}>{f === 'All' ? 'All statuses' : f}</option>)}
        </select>
      </div>

      {rows.length > 0 && (
        <ul className="md:hidden space-y-2" data-testid={`${kind}-cards`}>
          {rows.map((r) => {
            const { doc, status, totals } = r;
            const primary = primaryFor(r);
            return (
              <li key={doc.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-3">
                <div className="flex items-start justify-between gap-3">
                  <button type="button" className="min-w-0 text-left" onClick={() => onOpen(doc.id)}>
                    <div className="font-bold text-slate-800 truncate">{r.client}</div>
                    <div className="text-xs text-slate-500 truncate"><span className="font-bold text-green-700">{doc.number}</span> · {formatDate(doc.date)}{r.via ? ` · via ${r.via}` : ''}{doc.title ? ` · ${doc.title}` : ''}</div>
                  </button>
                  <div className="text-right shrink-0">
                    <div className="font-bold text-slate-900">{money(isInvoice ? (status === 'Void' ? 0 : totals.balance) : totals.total)}</div>
                    {isInvoice && totals.paid > 0 && <div className="text-[11px] text-slate-400">of {money(totals.total)}</div>}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 mt-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <StatusBadge status={status} />
                    <span className={`text-xs truncate ${status === 'Overdue' ? 'text-red-600 font-bold' : 'text-slate-400'}`}>{isInvoice ? dueText(doc, status, today) || (doc.sentAt ? 'Sent' : '') : doc.sentAt ? 'Sent' : 'Not sent'}</span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 shrink-0">
                    <button type="button" className={btn.small} onClick={() => onAction(primary[0], doc.id)}>{primary[1]}</button>
                    <select className="px-1.5 py-1.5 border border-slate-300 rounded-md text-xs bg-white text-slate-700 w-[4.5rem]" value="" onChange={(e) => onAction(e.target.value, doc.id)} aria-label={`More actions for ${doc.number}`}>
                      <option value="" disabled>More</option>
                      {actionsFor(r).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                    </select>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className={`bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto ${rows.length > 0 ? 'hidden md:block' : ''}`}>
        {rows.length === 0 ? (
          <EmptyState
            icon={isInvoice ? CreditCard : FileText}
            title={(isInvoice ? invoices : estimates).length === 0 ? `No ${isInvoice ? 'invoices' : 'estimates'} yet` : 'Nothing matches'}
            action={(isInvoice ? invoices : estimates).length === 0 && <button type="button" className={btn.primary} onClick={onNew}><Plus size={16} /> New {isInvoice ? 'invoice' : 'estimate'}</button>}
          >
            {(isInvoice ? invoices : estimates).length === 0 ? (isInvoice ? 'Create an invoice, or turn an accepted estimate into one.' : 'Build an estimate by clicking items from your price list.') : 'Try a different search or status.'}
          </EmptyState>
        ) : (
          <table className="w-full text-sm text-left" data-testid={`${kind}-table`}>
            <thead className="bg-slate-100 text-slate-500 uppercase font-bold text-xs">
              <tr>
                <th className="p-3">Date</th>
                <th className="p-3">No.</th>
                <th className="p-3">Client</th>
                {isInvoice && <th className="p-3">Due</th>}
                <th className="p-3 text-right">Total</th>
                {isInvoice && <th className="p-3 text-right">Balance</th>}
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const { doc, status, totals } = r;
                const primary = primaryFor(r);
                return (
                  <tr key={doc.id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="p-3 whitespace-nowrap text-slate-600">{formatDate(doc.date)}</td>
                    <td className="p-3 whitespace-nowrap"><button type="button" className="font-bold text-green-700 hover:underline" onClick={() => onOpen(doc.id)}>{doc.number}</button></td>
                    <td className="p-3 min-w-[140px]">
                      <div className="font-bold text-slate-800">{r.client}</div>
                      {r.via && <div className="text-xs text-slate-500">via {r.via}</div>}
                      {doc.title && <div className="text-xs text-slate-500">{doc.title}</div>}
                    </td>
                    {isInvoice && (
                      <td className="p-3 whitespace-nowrap">
                        <div className="text-slate-600">{formatDate(doc.dueDate)}</div>
                        <div className={`text-xs ${status === 'Overdue' ? 'text-red-600 font-bold' : 'text-slate-400'}`}>{dueText(doc, status, today)}</div>
                      </td>
                    )}
                    <td className="p-3 text-right whitespace-nowrap">{money(totals.total)}</td>
                    {isInvoice && <td className="p-3 text-right whitespace-nowrap font-bold">{money(status === 'Void' ? 0 : totals.balance)}</td>}
                    <td className="p-3 whitespace-nowrap">
                      <StatusBadge status={status} />
                      <div className="text-xs text-slate-400 mt-0.5">{doc.sentAt ? `Sent ${formatDate(doc.sentAt)}` : 'Not sent'}</div>
                    </td>
                    <td className="p-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button type="button" className={btn.small} onClick={() => onAction(primary[0], doc.id)}>{primary[1]}</button>
                        <select className="px-1.5 py-1.5 border border-slate-300 rounded-md text-xs bg-white text-slate-700 w-[4.5rem]" value="" onChange={(e) => onAction(e.target.value, doc.id)} aria-label={`More actions for ${doc.number}`}>
                          <option value="" disabled>More</option>
                          {actionsFor(r).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                        </select>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
