import React, { useState } from 'react';
import { CreditCard, Eye, FileText, Plus, Search, Trash2, X } from 'lucide-react';
import {
  ITEM_TYPES, getTerms, billingFor, calcTotals, contractorOf, dueDateFor, estimateStatus, formatDate, invoiceStatus,
  isContractor, lineAmount, money, num, uid,
} from '../lib/finance.js';
import ClientForm from './ClientForm.jsx';
import ItemForm from './ItemForm.jsx';
import { ConfirmDialog, Field, StatusBadge, btn, inputCls } from './ui.jsx';

const blankLine = () => ({ id: uid('ln'), itemId: '', name: '', description: '', qty: 1, rate: '', taxable: false });
const lineFromItem = (item) => ({ id: uid('ln'), itemId: item.id, name: item.name, description: item.description || '', qty: 1, rate: item.rate, taxable: !!item.taxable });

const cellCls = 'w-full px-2 py-1.5 border border-slate-200 rounded text-base sm:text-sm bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-green-600/30 focus:border-green-600';
const LINE_GRID = 'grid grid-cols-12 md:grid-cols-[minmax(0,1.5fr)_minmax(0,2fr)_72px_104px_104px_40px_32px] gap-2';

// Full-screen form for one estimate or invoice.
export default function DocumentEditor({
  kind, initial, isNew, startDirty = false, clients, items, company, livePayments = [],
  onSave, onClose, onPreview, onCreateClient, onCreateItem, onReceivePayment, onDeletePayment, onConvert,
}) {
  const isInvoice = kind === 'invoice';
  const [draft, setDraft] = useState(initial);
  const [dirty, setDirty] = useState(startDirty);
  const [saved, setSaved] = useState(!isNew);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [showItemForm, setShowItemForm] = useState(false);
  const [showClientForm, setShowClientForm] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);

  const set = (patch) => { setDraft((d) => ({ ...d, ...patch })); setDirty(true); setError(''); };
  const setLines = (fn) => { setDraft((d) => ({ ...d, lines: fn(d.lines) })); setDirty(true); setError(''); };

  const totals = calcTotals({ ...draft, payments: livePayments });
  const status = isInvoice ? invoiceStatus({ ...draft, payments: livePayments }) : estimateStatus(draft);
  const locked = draft.status === 'Void';

  // ----- client -----
  // `all` lets a client that was only just created be found before the list updates.
  const applyClient = (c, all = clients) => {
    if (!c) return set({ clientId: '' });
    const bill = billingFor(c, all);
    const terms = isInvoice ? bill.terms || draft.terms : undefined;
    set({
      clientId: c.id,
      clientName: c.name,
      email: bill.email,
      billTo: bill.billTo,
      jobAddress: bill.jobAddress,
      taxRate: bill.taxExempt ? 0 : num(company.taxRate),
      ...(isInvoice ? { terms, dueDate: dueDateFor(draft.date, terms) || draft.dueDate } : {}),
    });
  };
  const chosen = clients.find((c) => String(c.id) === String(draft.clientId));
  const chosenGc = chosen ? contractorOf(chosen, clients) : undefined;
  const clientLabel = (c) => { const g = contractorOf(c, clients); return `${c.name}${isContractor(c) ? ' (contractor)' : g ? ` — ${g.name}` : ''}${c.status === 'Inactive' ? ' (inactive)' : ''}`; };
  const onClientSelect = (value) => {
    if (value === '__new__') return setShowClientForm(true);
    applyClient(clients.find((c) => String(c.id) === value));
  };

  // ----- dates and terms -----
  const onDate = (date) => set(isInvoice ? { date, dueDate: dueDateFor(date, draft.terms) || draft.dueDate } : { date });
  const onTerms = (terms) => set({ terms, dueDate: dueDateFor(draft.date, terms) || draft.dueDate });

  // ----- lines -----
  const addItem = (item) =>
    setLines((lines) => {
      const hit = lines.find((l) => l.itemId === item.id && num(l.rate) === num(item.rate));
      return hit ? lines.map((l) => (l === hit ? { ...l, qty: num(l.qty) + 1 } : l)) : [...lines, lineFromItem(item)];
    });
  const updateLine = (id, patch) => setLines((lines) => lines.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  const onLineName = (line, name) => {
    const match = items.find((i) => i.name.toLowerCase() === name.trim().toLowerCase());
    if (match && match.id !== line.itemId) {
      updateLine(line.id, { name: match.name, itemId: match.id, description: line.description || match.description || '', rate: line.rate === '' || num(line.rate) === 0 ? match.rate : line.rate, taxable: !!match.taxable });
    } else {
      updateLine(line.id, { name, ...(match ? {} : { itemId: '' }) });
    }
  };
  const qtyOnDoc = (itemId) => draft.lines.filter((l) => l.itemId === itemId).reduce((sum, l) => sum + num(l.qty), 0);

  // ----- save -----
  const cleaned = () => ({
    ...draft,
    number: String(draft.number || '').trim(),
    lines: draft.lines
      .filter((l) => l.name.trim() || lineAmount(l) !== 0)
      .map((l) => ({ ...l, name: l.name.trim() || 'Item', qty: num(l.qty), rate: num(l.rate) })),
    discountValue: num(draft.discountValue),
    taxRate: num(draft.taxRate),
  });
  const validate = (doc) => {
    if (!doc.clientId) return 'Choose a client.';
    if (!doc.number) return `Enter ${isInvoice ? 'an invoice' : 'an estimate'} number.`;
    if (doc.lines.length === 0) return 'Add at least one line item.';
    return '';
  };
  const save = () => {
    const doc = cleaned();
    const problem = validate(doc);
    if (problem) { setError(problem); return null; }
    onSave(doc);
    setDraft(doc);
    setDirty(false);
    setSaved(true);
    return doc;
  };
  const saveAndClose = () => { if (save()) onClose(); };
  const requestClose = () => (dirty ? setConfirmClose(true) : onClose());

  const q = query.trim().toLowerCase();
  const quickItems = items
    .filter((i) => i.active)
    .filter((i) => typeFilter === 'All' || i.type === typeFilter)
    .filter((i) => !q || [i.name, i.sku, i.description].some((s) => String(s).toLowerCase().includes(q)))
    .sort((a, b) => a.name.localeCompare(b.name));
  const activeTypes = [...new Set(items.filter((i) => i.active).map((i) => i.type))];
  const typesInUse = [...ITEM_TYPES.filter((t) => activeTypes.includes(t)), ...activeTypes.filter((t) => !ITEM_TYPES.includes(t))];
  const listId = `catalog-${kind}`;

  return (
    <div className="fixed inset-0 z-40 bg-slate-100 flex flex-col animate-in fade-in" role="dialog" aria-modal="true" aria-label={`${isInvoice ? 'Invoice' : 'Estimate'} ${draft.number}`}>
      {/* Top bar */}
      <div className="shrink-0 bg-white border-b border-slate-200 px-3 sm:px-6 py-3 flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-green-100 text-green-700 flex items-center justify-center shrink-0">{isInvoice ? <CreditCard size={18} /> : <FileText size={18} />}</div>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold text-slate-800 truncate">{isInvoice ? 'Invoice' : 'Estimate'} {draft.number}</h2>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <StatusBadge status={status} />
            {draft.sentAt ? <span>Sent {formatDate(draft.sentAt)}</span> : <span>Not sent</span>}
            {dirty && <span className="text-amber-600 font-bold">Unsaved changes</span>}
          </div>
        </div>
        <button type="button" onClick={requestClose} aria-label="Close" className="p-2 rounded-full hover:bg-slate-100 text-slate-500"><X size={20} /></button>
      </div>

      {/* Body */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        <div className="max-w-6xl mx-auto p-3 sm:p-6 space-y-4">
          {locked && <div className="bg-slate-200 text-slate-700 text-sm font-medium rounded-lg px-4 py-3">This invoice is void. It is kept for your records and no longer counts toward any balance.</div>}

          {/* Header card */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3 content-start">
              <Field label="Client">
                <select className={inputCls} value={String(draft.clientId ?? '')} onChange={(e) => onClientSelect(e.target.value)}>
                  <option value="">Choose a client…</option>
                  {[...clients].sort((a, b) => a.name.localeCompare(b.name)).map((c) => <option key={c.id} value={String(c.id)}>{clientLabel(c)}</option>)}
                  <option value="__new__">+ Add new client</option>
                </select>
                {chosenGc && <span className="block text-xs text-slate-500 mt-1" data-testid="via-contractor">Filed under {chosenGc.name}. {chosen.billContractor !== false ? `Billed to ${chosenGc.name}; ${chosen.name} is the job site.` : 'Billed directly to this customer.'}</span>}
              </Field>
              <Field label="Client email">
                <input className={inputCls} type="email" value={draft.email || ''} onChange={(e) => set({ email: e.target.value })} placeholder="Optional" />
              </Field>
              <Field label="Bill to">
                <textarea className={inputCls} rows={3} value={draft.billTo || ''} onChange={(e) => set({ billTo: e.target.value })} />
              </Field>
              <Field label="Job site">
                <textarea className={inputCls} rows={3} value={draft.jobAddress || ''} onChange={(e) => set({ jobAddress: e.target.value })} placeholder="Where the work is done" />
              </Field>
              <Field label="Job name" className="sm:col-span-2">
                <input className={inputCls} value={draft.title || ''} onChange={(e) => set({ title: e.target.value })} placeholder="e.g. Kitchen remodel rough-in" />
              </Field>
            </div>

            <div className="grid grid-cols-2 gap-3 content-start">
              <div className="col-span-2 text-right">
                <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">{isInvoice ? 'Balance due' : 'Estimate total'}</div>
                <div className={`text-3xl font-bold ${isInvoice && status === 'Overdue' ? 'text-red-600' : 'text-green-600'}`} data-testid="doc-amount">{money(isInvoice ? totals.balance : totals.total)}</div>
              </div>
              <Field label={isInvoice ? 'Invoice no.' : 'Estimate no.'}>
                <input className={inputCls} value={draft.number || ''} onChange={(e) => set({ number: e.target.value })} />
              </Field>
              <Field label={isInvoice ? 'Invoice date' : 'Estimate date'}>
                <input className={inputCls} type="date" value={draft.date || ''} onChange={(e) => onDate(e.target.value)} />
              </Field>
              {isInvoice ? (
                <>
                  <Field label="Terms">
                    <select className={inputCls} value={getTerms().some((t) => t.id === draft.terms) ? draft.terms : 'custom'} onChange={(e) => onTerms(e.target.value)}>
                      {getTerms().map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
                      <option value="custom">Custom date</option>
                    </select>
                  </Field>
                  <Field label="Due date">
                    <input className={inputCls} type="date" value={draft.dueDate || ''} onChange={(e) => set({ dueDate: e.target.value, terms: 'custom' })} />
                  </Field>
                </>
              ) : (
                <>
                  <Field label="Valid until">
                    <input className={inputCls} type="date" value={draft.expires || ''} onChange={(e) => set({ expires: e.target.value })} />
                  </Field>
                  <Field label="Status">
                    <select className={inputCls} value={draft.status} onChange={(e) => set({ status: e.target.value })}>
                      {['Pending', 'Accepted', 'Declined', 'Invoiced'].map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </Field>
                </>
              )}
            </div>
          </div>

          {/* Click to add */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="font-bold text-slate-700">Click to add</h3>
              <div className="relative w-full sm:w-64">
                <Search size={16} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input className={`${inputCls} pl-8`} placeholder="Search price list" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search price list" />
              </div>
            </div>
            {typesInUse.length > 1 && (
              <div className="flex gap-1.5 overflow-x-auto pb-2 mb-1">
                {['All', ...typesInUse].map((t) => (
                  <button key={t} type="button" onClick={() => setTypeFilter(t)} className={`shrink-0 px-3 py-1 rounded-full text-xs font-bold border ${typeFilter === t ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'}`}>{t}</button>
                ))}
              </div>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 max-h-64 overflow-y-auto pr-1" data-testid="quick-add">
              {quickItems.map((item) => {
                const n = qtyOnDoc(item.id);
                return (
                  <button key={item.id} type="button" disabled={locked} onClick={() => addItem(item)} className="relative text-left p-3 border border-slate-200 rounded-lg hover:border-green-600 hover:bg-green-50 transition group disabled:opacity-50">
                    <div className="font-bold text-sm text-slate-700 group-hover:text-green-800 pr-6 leading-snug">{item.name}</div>
                    <div className="text-xs text-slate-500">{money(item.rate)} / {item.unit}</div>
                    {n > 0 && <span className="absolute top-2 right-2 min-w-[22px] text-center px-1.5 py-0.5 rounded-full bg-green-600 text-white text-[11px] font-bold">×{n}</span>}
                  </button>
                );
              })}
              <button type="button" disabled={locked} onClick={() => setShowItemForm(true)} className="flex items-center justify-center gap-2 p-3 border-2 border-dashed border-slate-300 rounded-lg text-sm font-bold text-slate-500 hover:border-green-600 hover:text-green-700 hover:bg-green-50 transition min-h-[60px] disabled:opacity-50">
                <Plus size={16} /> New item
              </button>
            </div>
            {quickItems.length === 0 && <p className="text-sm text-slate-400 mt-2">{items.some((i) => i.active) ? 'No items match that search.' : 'Your price list is empty. Add an item to start.'}</p>}
          </div>

          {/* Lines */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className={`${LINE_GRID} hidden md:grid px-4 py-2 bg-slate-100 text-[11px] font-bold uppercase tracking-wide text-slate-500`}>
              <div>Product / service</div><div>Description</div><div className="text-right">Qty</div><div className="text-right">Rate</div><div className="text-right">Amount</div><div className="text-center">Tax</div><div />
            </div>
            {draft.lines.length === 0 && <p className="text-center text-slate-400 italic py-8 px-4">No line items yet. Click an item above, or add a blank line.</p>}
            {draft.lines.map((l, idx) => (
              <div key={l.id} className={`${LINE_GRID} items-start px-3 md:px-4 py-3 md:py-2 border-t border-slate-100`} data-testid="line">
                <div className="col-span-12 md:col-auto">
                  <input className={`${cellCls} font-bold`} list={listId} value={l.name} onChange={(e) => onLineName(l, e.target.value)} placeholder="Item name" aria-label={`Line ${idx + 1} item`} disabled={locked} />
                </div>
                <div className="col-span-12 md:col-auto">
                  <input className={cellCls} value={l.description} onChange={(e) => updateLine(l.id, { description: e.target.value })} placeholder="Description" aria-label={`Line ${idx + 1} description`} disabled={locked} />
                </div>
                <div className="col-span-3 md:col-auto">
                  <span className="md:hidden block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-0.5">Qty</span>
                  <input className={`${cellCls} text-right`} type="number" inputMode="decimal" step="any" value={l.qty} onChange={(e) => updateLine(l.id, { qty: e.target.value })} placeholder="Qty" aria-label={`Line ${idx + 1} quantity`} disabled={locked} />
                </div>
                <div className="col-span-4 md:col-auto">
                  <span className="md:hidden block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-0.5">Rate</span>
                  <input className={`${cellCls} text-right`} type="number" inputMode="decimal" step="any" value={l.rate} onChange={(e) => updateLine(l.id, { rate: e.target.value })} placeholder="Rate" aria-label={`Line ${idx + 1} rate`} disabled={locked} />
                </div>
                <div className="col-span-3 md:col-auto text-right">
                  <span className="md:hidden block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-0.5">Amount</span>
                  <div className="font-bold text-slate-800 py-1.5 truncate" data-testid="line-amount">{money(lineAmount(l))}</div>
                </div>
                <div className="col-span-1 md:col-auto flex flex-col items-center">
                  <span className="md:hidden block text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-0.5">Tax</span>
                  <input type="checkbox" className="h-4 w-4 accent-green-600 my-2" checked={l.taxable} onChange={(e) => updateLine(l.id, { taxable: e.target.checked })} aria-label={`Line ${idx + 1} taxable`} disabled={locked} />
                </div>
                <div className="col-span-1 md:col-auto flex justify-end items-end md:items-start h-full">
                  <button type="button" className="p-1.5 text-red-400 hover:text-red-600 disabled:opacity-40" onClick={() => setLines((lines) => lines.filter((x) => x.id !== l.id))} aria-label={`Remove line ${idx + 1}`} disabled={locked}><Trash2 size={16} /></button>
                </div>
              </div>
            ))}
            <datalist id={listId}>{items.filter((i) => i.active).map((i) => <option key={i.id} value={i.name} />)}</datalist>
            <div className="flex flex-wrap gap-2 px-3 md:px-4 py-3 border-t border-slate-100 bg-slate-50">
              <button type="button" className={btn.small} onClick={() => setLines((lines) => [...lines, blankLine()])} disabled={locked}><Plus size={14} /> Add blank line</button>
              {draft.lines.length > 0 && <button type="button" className={btn.small} onClick={() => setLines(() => [])} disabled={locked}>Clear all lines</button>}
            </div>
          </div>

          {/* Notes and totals */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 sm:p-6 space-y-3">
              <Field label={`Message on ${isInvoice ? 'invoice' : 'estimate'}`} hint="The client sees this.">
                <textarea className={inputCls} rows={3} value={draft.message || ''} onChange={(e) => set({ message: e.target.value })} />
              </Field>
              <Field label="Internal memo" hint="Only you see this.">
                <textarea className={inputCls} rows={2} value={draft.memo || ''} onChange={(e) => set({ memo: e.target.value })} />
              </Field>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 sm:p-6 text-sm">
              <div className="flex justify-between py-1.5"><span className="text-slate-600">Subtotal</span><span className="font-bold" data-testid="subtotal">{money(totals.subtotal)}</span></div>
              <div className="flex items-center justify-between gap-2 py-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-slate-600">Discount</span>
                  <select className="px-1.5 py-1 border border-slate-300 rounded text-base sm:text-sm bg-white" value={draft.discountType} onChange={(e) => set({ discountType: e.target.value })} aria-label="Discount type" disabled={locked}>
                    <option value="percent">%</option>
                    <option value="amount">$</option>
                  </select>
                  <input className="w-20 px-2 py-1 border border-slate-300 rounded text-base sm:text-sm text-right bg-white" type="number" inputMode="decimal" min="0" step="any" value={draft.discountValue} onChange={(e) => set({ discountValue: e.target.value })} aria-label="Discount value" disabled={locked} />
                </div>
                <span className="font-bold" data-testid="discount">{totals.discount ? money(-totals.discount) : money(0)}</span>
              </div>
              <div className="flex items-center justify-between gap-2 py-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-slate-600">{company.taxLabel || 'Sales tax'}</span>
                  <input className="w-20 px-2 py-1 border border-slate-300 rounded text-base sm:text-sm text-right bg-white" type="number" inputMode="decimal" min="0" step="any" value={draft.taxRate} onChange={(e) => set({ taxRate: e.target.value })} aria-label="Tax rate percent" disabled={locked} />
                  <span className="text-slate-500">%</span>
                </div>
                <span className="font-bold" data-testid="tax">{money(totals.tax)}</span>
              </div>
              <div className="text-xs text-slate-400 text-right pb-1">Taxed on {money(totals.taxable)} of ticked lines, after discount</div>
              <div className="flex justify-between py-2 border-t border-slate-200 text-base"><span className="font-bold text-slate-800">Total</span><span className="font-bold" data-testid="total">{money(totals.total)}</span></div>

              {isInvoice && (
                <>
                  <div className="flex justify-between py-1.5"><span className="text-slate-600">Payments received</span><span className="font-bold" data-testid="paid">{money(-totals.paid)}</span></div>
                  <div className="flex justify-between py-2 border-t border-slate-200 text-base"><span className="font-bold text-slate-800">Balance due</span><span className={`font-bold ${totals.balance > 0 ? 'text-red-600' : 'text-green-600'}`} data-testid="balance">{money(totals.balance)}</span></div>
                  {livePayments.length > 0 && (
                    <ul className="mt-3 border border-slate-200 rounded-lg divide-y divide-slate-100">
                      {livePayments.map((p) => (
                        <li key={p.id} className="flex items-center justify-between gap-2 px-3 py-2">
                          <div className="min-w-0">
                            <div className="font-bold text-slate-700">{money(p.amount)} <span className="font-normal text-slate-500">· {p.method}</span></div>
                            <div className="text-xs text-slate-500 truncate">{formatDate(p.date)}{p.reference ? ` · Ref ${p.reference}` : ''}{p.note ? ` · ${p.note}` : ''}</div>
                          </div>
                          <button type="button" className="p-1.5 text-red-400 hover:text-red-600" onClick={() => onDeletePayment(draft.id, p.id)} aria-label={`Remove payment of ${money(p.amount)}`}><Trash2 size={15} /></button>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="shrink-0 bg-slate-800 text-white px-2 sm:px-6 py-2 sm:py-3 flex flex-wrap items-center gap-x-2 gap-y-1">
        <button type="button" className="hidden sm:block px-3 py-2 rounded-md text-sm font-bold text-slate-200 hover:bg-slate-700" onClick={requestClose}>Cancel</button>
        {error && <span className="w-full sm:w-auto text-sm font-bold text-amber-300" role="alert">{error}</span>}
        <div className="flex flex-wrap items-center justify-end gap-1.5 sm:gap-2 ml-auto">
          <button type="button" className="inline-flex items-center gap-2 px-3 py-2 rounded-md text-sm font-bold text-slate-100 border border-slate-500 hover:bg-slate-700" onClick={() => onPreview({ ...cleaned(), payments: livePayments })} aria-label="Preview"><Eye size={16} /> <span className="hidden sm:inline">Preview</span></button>
          {!isInvoice && draft.status !== 'Invoiced' && (
            <button type="button" className="inline-flex items-center gap-2 px-3 py-2 rounded-md text-sm font-bold text-slate-100 border border-slate-500 hover:bg-slate-700" onClick={() => { const doc = save(); if (doc) onConvert(doc); }}><span className="sm:hidden">Create invoice</span><span className="hidden sm:inline">Save and create invoice</span></button>
          )}
          {isInvoice && !locked && totals.balance > 0 && (
            <button type="button" className="inline-flex items-center gap-2 px-3 py-2 rounded-md text-sm font-bold text-slate-100 border border-slate-500 hover:bg-slate-700" onClick={() => { const doc = dirty || !saved ? save() : draft; if (doc) onReceivePayment(doc.id); }}>Receive payment</button>
          )}
          {!locked && <button type="button" className="px-3 sm:px-4 py-2 rounded-md text-sm font-bold bg-white text-slate-800 hover:bg-slate-100" onClick={save}>Save</button>}
          {!locked && <button type="button" className="px-3 sm:px-4 py-2 rounded-md text-sm font-bold bg-green-600 text-white hover:bg-green-500" onClick={saveAndClose}>Save and close</button>}
        </div>
      </div>

      {showItemForm && (
        <ItemForm
          onClose={() => setShowItemForm(false)}
          onSave={(item) => { onCreateItem(item); addItem(item); setShowItemForm(false); }}
        />
      )}
      {showClientForm && (
        <ClientForm
          defaultTerms={company.defaultTerms}
          contractors={clients.filter(isContractor)}
          onClose={() => setShowClientForm(false)}
          onSave={(client) => { onCreateClient(client); applyClient(client, [...clients, client]); setShowClientForm(false); }}
        />
      )}
      {confirmClose && (
        <ConfirmDialog
          title="Discard unsaved changes?"
          message={`Changes to this ${isInvoice ? 'invoice' : 'estimate'} have not been saved.`}
          confirmLabel="Discard changes"
          onCancel={() => setConfirmClose(false)}
          onConfirm={onClose}
        />
      )}
    </div>
  );
}
