import React, { useState } from 'react';
import { ArrowLeft, Bell, Building2, ClipboardCheck, CornerDownRight, Mail, MapPin, PenTool, Pencil, Phone, Plus, Search, Trash2, Users } from 'lucide-react';
import {
  ACTIVITY_KINDS, CLIENT_STATUSES, addressLines, calcTotals, clientSummary, contractorOf, customersOf, estimateStatus,
  formatDate, invoiceBalance, invoiceStatus, isContractor, money, round2, termsLabel, todayISO, uid,
} from '../lib/finance.js';
import { documentsFor, removeDocument, useDocuments } from '../lib/documents.js';
import ClientFiles from '../files/ClientFiles.jsx';
import ClientForm from './ClientForm.jsx';
import { ConfirmDialog, EmptyState, MoneyTile, StatusBadge, btn, inputCls } from './ui.jsx';

const DetailRow = ({ label, children }) => (
  <div className="py-2 border-b border-slate-100 last:border-0 grid grid-cols-3 gap-3">
    <dt className="text-xs font-bold uppercase tracking-wide text-slate-500 pt-0.5">{label}</dt>
    <dd className="col-span-2 text-sm text-slate-800 break-words">{children || <span className="text-slate-400">Not recorded</span>}</dd>
  </div>
);

// Clients and contractors on the left, everything about the chosen one on the right.
// A contractor is a builder or GC; customers served through them are filed under them.
export default function ClientsView({ clients, setClients, estimates, invoices, company, selectedId, setSelectedId, onNewDoc, onOpenDoc, onReceivePayment, showToast, onOpenInspection, hasInspection, onOpenPlan, planCount }) {
  useDocuments(); // keeps the Files count current
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [tab, setTab] = useState('transactions');
  const [form, setForm] = useState(null); // { client } to edit, or { preset } for a new record
  const [deleting, setDeleting] = useState(null);
  const [note, setNote] = useState({ kind: ACTIVITY_KINDS[0], text: '' });
  const today = todayISO();

  const contractors = clients.filter(isContractor).sort((a, b) => a.name.localeCompare(b.name));
  const ownBalance = (id) => round2(invoices.filter((i) => String(i.clientId) === String(id)).reduce((sum, i) => sum + invoiceBalance(i), 0));
  const balanceOf = (c) => (isContractor(c) ? round2(ownBalance(c.id) + customersOf(c.id, clients).reduce((sum, k) => sum + ownBalance(k.id), 0)) : ownBalance(c.id));

  const q = query.trim().toLowerCase();
  const matches = (c) =>
    (statusFilter === 'All' || c.status === statusFilter) &&
    (!q || [c.name, c.company, c.contact, c.email, c.phone, c.mobile, c.billing?.street, c.billing?.city].some((s) => String(s || '').toLowerCase().includes(q)));
  const byName = (a, b) => a.name.localeCompare(b.name);
  const groups = contractors
    .map((gc) => ({ gc, kids: customersOf(gc.id, clients).filter(matches).sort(byName) }))
    .filter((g) => matches(g.gc) || g.kids.length > 0);
  const loose = clients.filter((c) => !isContractor(c) && !contractorOf(c, clients) && matches(c)).sort(byName);
  const people = clients.filter((c) => !isContractor(c));

  const client = clients.find((c) => String(c.id) === String(selectedId));
  const isGc = isContractor(client);
  const gc = client ? contractorOf(client, clients) : undefined;
  const kids = isGc ? customersOf(client.id, clients).sort(byName) : [];
  const update = (id, patch) => setClients((list) => list.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  const select = (id, nextTab) => { setSelectedId(id); setTab(nextTab || (isContractor(clients.find((c) => c.id === id)) ? 'customers' : 'transactions')); };

  const saveClient = (c) => {
    const isNew = !clients.some((x) => x.id === c.id);
    setClients((list) => (isNew ? [...list, c] : list.map((x) => (x.id === c.id ? c : x))));
    setSelectedId(c.id);
    setTab(isContractor(c) ? 'customers' : 'transactions');
    showToast(`${isContractor(c) ? 'Contractor' : 'Client'} ${isNew ? 'added' : 'saved'}`);
    setForm(null);
  };

  const addNote = (e) => {
    e.preventDefault();
    if (!note.text.trim() || !client) return;
    update(client.id, { activity: [{ id: uid('act'), date: today, kind: note.kind, text: note.text.trim() }, ...client.activity] });
    setNote({ kind: note.kind, text: '' });
  };

  const scopeIds = client ? [client.id, ...kids.map((k) => k.id)] : [];
  const summary = client ? clientSummary(scopeIds, estimates, invoices, today) : null;
  const hasDocs = summary ? summary.estimateCount + summary.invoiceCount > 0 : false;
  const nameOf = (id) => clients.find((c) => String(c.id) === String(id))?.name || '';
  const inScope = (d) => scopeIds.map(String).includes(String(d.clientId));

  const transactions = client
    ? [
        ...estimates.filter(inScope).map((e) => ({ key: e.id, kind: 'estimate', id: e.id, type: 'Estimate', number: e.number, date: e.date, amount: calcTotals(e).total, status: estimateStatus(e, today), title: e.title, who: nameOf(e.clientId) })),
        ...invoices.filter(inScope).flatMap((i) => [
          { key: i.id, kind: 'invoice', id: i.id, type: 'Invoice', number: i.number, date: i.date, amount: calcTotals(i).total, balance: invoiceBalance(i), status: invoiceStatus(i, today), title: i.title, who: nameOf(i.clientId) },
          ...(i.payments || []).map((p) => ({ key: p.id, kind: 'invoice', id: i.id, type: 'Payment', number: i.number, date: p.date, amount: -p.amount, status: 'Paid', title: [p.method, p.reference && `Ref ${p.reference}`].filter(Boolean).join(' · '), who: nameOf(i.clientId) })),
        ]),
      ].sort((a, b) => String(b.date).localeCompare(String(a.date)))
    : [];

  const fileCount = client ? documentsFor(client.id).length : 0;
  const tabs = client
    ? [
        ...(isGc ? [['customers', `Customers (${kids.length})`]] : []),
        ['transactions', `Transactions (${transactions.length})`],
        ['files', `Files (${fileCount})`],
        ['details', 'Details'],
        ['notes', `Notes (${client.activity.length})`],
      ]
    : [];
  const activeTab = tabs.some(([id]) => id === tab) ? tab : tabs[0]?.[0];

  const row = (c, nested) => {
    const bal = balanceOf(c);
    const due = c.followUp && c.followUp <= today;
    const contractor = isContractor(c);
    const count = contractor ? customersOf(c.id, clients).length : 0;
    return (
      <button key={c.id} type="button" onClick={() => select(c.id)} className={`w-full text-left ${nested ? 'pl-7 pr-3' : 'px-3'} py-3 border-b border-slate-100 flex items-center justify-between gap-3 hover:bg-slate-50 ${client?.id === c.id ? 'bg-green-50 border-l-4 border-l-green-600' : ''}`}>
        <div className="min-w-0 flex items-center gap-2">
          {contractor && <Building2 size={16} className="text-slate-500 shrink-0" aria-hidden="true" />}
          {nested && <CornerDownRight size={14} className="text-slate-300 shrink-0" aria-hidden="true" />}
          <div className="min-w-0">
            <div className="font-bold text-sm text-slate-800 truncate flex items-center gap-1.5">{c.name}{due && <Bell size={13} className="text-amber-500 shrink-0" aria-label="Follow-up due" />}</div>
            <div className="text-xs text-slate-500 truncate">{contractor ? `Contractor · ${count} customer${count === 1 ? '' : 's'}` : c.company || c.type}{c.status !== 'Active' ? ` · ${c.status}` : ''}</div>
          </div>
        </div>
        <div className={`text-sm font-bold whitespace-nowrap ${bal > 0 ? 'text-slate-900' : 'text-slate-400'}`}>{money(bal)}</div>
      </button>
    );
  };

  return (
    <div className="flex h-full min-h-0">
      {/* List */}
      <div className={`${client ? 'hidden lg:flex' : 'flex'} flex-col w-full lg:w-80 shrink-0 bg-white lg:border-r border-slate-200 min-h-0`}>
        <div className="p-3 border-b border-slate-200 space-y-2 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-slate-800">Clients</h2>
            <div className="flex gap-1.5">
              <button type="button" className={`${btn.secondary} !px-2.5`} onClick={() => setForm({ preset: { kind: 'contractor' } })}><Plus size={15} /> Contractor</button>
              <button type="button" className={`${btn.primary} !px-2.5`} onClick={() => setForm({ preset: {} })}><Plus size={15} /> Client</button>
            </div>
          </div>
          <div className="relative">
            <Search size={16} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className={`${inputCls} pl-8`} placeholder="Search name, phone, address" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search clients" />
          </div>
          <div className="flex gap-1.5">
            {['All', ...CLIENT_STATUSES].map((s) => (
              <button key={s} type="button" onClick={() => setStatusFilter(s)} className={`flex-1 px-2 py-1 rounded-full text-xs font-bold border ${statusFilter === s ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'}`}>
                {s === 'All' ? `All (${clients.length})` : `${s} (${clients.filter((c) => c.status === s).length})`}
              </button>
            ))}
          </div>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto" data-testid="client-list">
          {groups.length === 0 && loose.length === 0 && (
            <EmptyState icon={Users} title={clients.length === 0 ? 'No clients yet' : 'Nobody matches'}>
              {clients.length === 0 ? 'Add your first client or contractor to start quoting and invoicing.' : 'Try a different search or status.'}
            </EmptyState>
          )}
          {groups.length > 0 && <div className="px-3 py-1.5 bg-slate-100 text-[11px] font-bold uppercase tracking-wide text-slate-500">Contractors and their customers</div>}
          {groups.map(({ gc: g, kids: ks }) => <React.Fragment key={g.id}>{row(g, false)}{ks.map((k) => row(k, true))}</React.Fragment>)}
          {groups.length > 0 && loose.length > 0 && <div className="px-3 py-1.5 bg-slate-100 text-[11px] font-bold uppercase tracking-wide text-slate-500">My own clients</div>}
          {loose.map((c) => row(c, false))}
        </div>
      </div>

      {/* Detail */}
      <div className={`${client ? 'flex' : 'hidden lg:flex'} flex-1 min-w-0 min-h-0 flex-col overflow-y-auto`}>
        {!client ? (
          <div className="m-auto"><EmptyState icon={Users} title="Choose a client or contractor">Pick someone from the list to see their balance, estimates, invoices, files and notes.</EmptyState></div>
        ) : (
          <div className="p-3 sm:p-6 space-y-4 max-w-5xl w-full mx-auto" data-testid="client-detail">
            <button type="button" className="lg:hidden inline-flex items-center gap-1 text-sm font-bold text-slate-600" onClick={() => setSelectedId(null)}><ArrowLeft size={16} /> All clients</button>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-2xl font-bold text-slate-800 break-words">{client.name}</h2>
                    {isGc && <StatusBadge status="Invoiced">Contractor</StatusBadge>}
                    <StatusBadge status={client.status} />
                    {client.taxExempt && <StatusBadge status="Void">Tax exempt</StatusBadge>}
                  </div>
                  <div className="text-sm text-slate-500">{[client.company, client.type, client.contact && `Contact: ${client.contact}`].filter(Boolean).join(' · ')}</div>
                  {gc && (
                    <div className="text-sm text-slate-600 mt-1" data-testid="filed-under">
                      Filed under <button type="button" className="font-bold text-green-700 hover:underline" onClick={() => select(gc.id)}>{gc.name}</button>
                      <span className="text-slate-400"> · {client.billContractor !== false ? `billed to ${gc.name}` : 'billed directly'}</span>
                    </div>
                  )}
                  <div className="mt-2 flex flex-col sm:flex-row sm:flex-wrap gap-x-5 gap-y-1 text-sm text-slate-700">
                    {client.phone && <a className="inline-flex items-center gap-1.5 hover:text-green-700" href={`tel:${client.phone}`}><Phone size={14} className="text-slate-400" />{client.phone}</a>}
                    {client.mobile && <a className="inline-flex items-center gap-1.5 hover:text-green-700" href={`tel:${client.mobile}`}><Phone size={14} className="text-slate-400" />{client.mobile} (mobile)</a>}
                    {client.email && <a className="inline-flex items-center gap-1.5 hover:text-green-700 break-all" href={`mailto:${client.email}`}><Mail size={14} className="text-slate-400 shrink-0" />{client.email}</a>}
                    {addressLines(client.billing).length > 0 && <span className="inline-flex items-center gap-1.5"><MapPin size={14} className="text-slate-400 shrink-0" />{addressLines(client.billing).join(', ')}</span>}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {isGc && <button type="button" className={btn.primary} onClick={() => setForm({ preset: { contractorId: client.id } })}><Plus size={16} /> Customer</button>}
                  <button type="button" className={isGc ? btn.secondary : btn.primary} onClick={() => onNewDoc('estimate', client.id)}><Plus size={16} /> Estimate</button>
                  <button type="button" className={isGc ? btn.secondary : btn.primary} onClick={() => onNewDoc('invoice', client.id)}><Plus size={16} /> Invoice</button>
                  {onOpenInspection && <button type="button" className={btn.secondary} onClick={() => onOpenInspection(client.id)}><ClipboardCheck size={15} /> {hasInspection?.(client.id) ? 'Inspection' : 'Start inspection'}</button>}
                  {onOpenPlan && <button type="button" className={btn.secondary} onClick={() => onOpenPlan(client.id)}><PenTool size={15} /> {planCount?.(client.id) ? `Plan${planCount(client.id) > 1 ? `s (${planCount(client.id)})` : ''}` : 'Start plan'}</button>}
                  <button type="button" className={btn.secondary} onClick={() => setForm({ client })}><Pencil size={15} /> Edit</button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <MoneyTile label="Open balance" tone="amber" amount={money(summary.unpaid.amount)} sub={`${summary.unpaid.count} unpaid invoice${summary.unpaid.count === 1 ? '' : 's'}`} />
              <MoneyTile label="Overdue" tone="red" amount={money(summary.overdue.amount)} sub={`${summary.overdue.count} late`} />
              <MoneyTile label="Open estimates" tone="blue" amount={money(summary.openEstimates.amount)} sub={`${summary.openEstimates.count} waiting`} />
              <MoneyTile label="Paid to date" tone="green" amount={money(summary.paid)} sub={`of ${money(summary.billed)} billed`} />
            </div>
            {isGc && kids.length > 0 && <p className="text-xs text-slate-500 -mt-2">Figures include this contractor's {kids.length} customer{kids.length === 1 ? '' : 's'}.</p>}

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="flex border-b border-slate-200 bg-slate-50 overflow-x-auto" role="tablist">
                {tabs.map(([id, label]) => (
                  <button key={id} type="button" role="tab" aria-selected={activeTab === id} onClick={() => setTab(id)} className={`shrink-0 px-4 py-3 text-sm font-bold whitespace-nowrap ${activeTab === id ? 'border-b-2 border-green-600 text-green-700 bg-white' : 'text-slate-600 hover:bg-slate-100'}`}>{label}</button>
                ))}
              </div>

              {activeTab === 'customers' && (
                <div className="p-4 sm:p-6 space-y-4" data-testid="contractor-customers">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <p className="text-sm text-slate-500 max-w-xl">Customers you serve through {client.name}. Their estimates, invoices, worksheets and files are kept under each customer.</p>
                    {people.some((p) => !contractorOf(p, clients)) && (
                      <label className="block">
                        <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide mb-1">File an existing client here</span>
                        <select className={`${inputCls} sm:w-56`} value="" onChange={(e) => { const p = people.find((x) => String(x.id) === e.target.value); if (p) { update(p.id, { contractorId: client.id }); showToast(`${p.name} filed under ${client.name}`); } }} aria-label="File an existing client under this contractor">
                          <option value="">Choose a client…</option>
                          {people.filter((p) => !contractorOf(p, clients)).sort(byName).map((p) => <option key={p.id} value={String(p.id)}>{p.name}</option>)}
                        </select>
                      </label>
                    )}
                  </div>
                  {kids.length === 0 ? (
                    <EmptyState icon={Users} title="No customers filed here yet" action={<button type="button" className={btn.primary} onClick={() => setForm({ preset: { contractorId: client.id } })}><Plus size={16} /> Add a customer</button>}>
                      Add the homeowners and jobs this contractor brings you.
                    </EmptyState>
                  ) : (
                    <ul className="border border-slate-200 rounded-lg divide-y divide-slate-100">
                      {kids.map((k) => (
                        <li key={k.id} className="flex flex-wrap items-center gap-3 px-3 py-3">
                          <button type="button" className="min-w-0 flex-1 text-left" onClick={() => select(k.id)}>
                            <div className="font-bold text-slate-800 hover:text-green-700 truncate">{k.name}</div>
                            <div className="text-xs text-slate-500 truncate">{[addressLines(k.serviceSame ? k.billing : k.service).join(', '), k.billContractor !== false ? 'Billed to contractor' : 'Billed directly'].filter(Boolean).join(' · ')}</div>
                          </button>
                          <div className="text-sm font-bold whitespace-nowrap">{money(ownBalance(k.id))}</div>
                          <div className="flex gap-1.5">
                            <button type="button" className={btn.small} onClick={() => onNewDoc('estimate', k.id)}>Estimate</button>
                            <button type="button" className={btn.small} onClick={() => onNewDoc('invoice', k.id)}>Invoice</button>
                            <button type="button" className={btn.small} onClick={() => { update(k.id, { contractorId: '' }); showToast(`${k.name} moved to your own clients`); }}>Unfile</button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {activeTab === 'transactions' && (
                <div className="overflow-x-auto">
                  {transactions.length === 0 ? (
                    <EmptyState title="No transactions yet">Create an estimate or invoice to see it here.</EmptyState>
                  ) : (
                    <table className="w-full text-sm text-left">
                      <thead className="bg-slate-100 text-slate-500 uppercase font-bold text-xs">
                        <tr><th className="p-3">Date</th><th className="p-3">Type</th>{isGc && <th className="p-3">Customer</th>}<th className="p-3">No.</th><th className="p-3 text-right">Amount</th><th className="p-3 text-right">Balance</th><th className="p-3">Status</th><th className="p-3"><span className="sr-only">Actions</span></th></tr>
                      </thead>
                      <tbody>
                        {transactions.map((t) => (
                          <tr key={t.key} className="border-t border-slate-100 hover:bg-slate-50">
                            <td className="p-3 whitespace-nowrap text-slate-600">{formatDate(t.date)}</td>
                            <td className="p-3 whitespace-nowrap">
                              <div className="font-bold text-slate-800">{t.type}</div>
                              {t.title && <div className="text-xs text-slate-500">{t.title}</div>}
                            </td>
                            {isGc && <td className="p-3 whitespace-nowrap text-slate-700">{t.who}</td>}
                            <td className="p-3 whitespace-nowrap"><button type="button" className="font-bold text-green-700 hover:underline" onClick={() => onOpenDoc(t.kind, t.id)}>{t.number}</button></td>
                            <td className={`p-3 text-right whitespace-nowrap ${t.type === 'Payment' ? 'text-green-700 font-bold' : ''}`}>{money(t.amount)}</td>
                            <td className="p-3 text-right whitespace-nowrap font-bold">{t.type === 'Invoice' ? money(t.balance) : ''}</td>
                            <td className="p-3 whitespace-nowrap">{t.type === 'Payment' ? <span className="text-xs text-slate-500">Received</span> : <StatusBadge status={t.status} />}</td>
                            <td className="p-3 text-right whitespace-nowrap">{t.type === 'Invoice' && t.balance > 0 && t.status !== 'Void' && <button type="button" className={btn.small} onClick={() => onReceivePayment(t.id)}>Receive payment</button>}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}

              {activeTab === 'files' && <ClientFiles client={client} showToast={showToast} />}

              {activeTab === 'details' && (
                <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-x-8">
                  <dl>
                    <DetailRow label="Company">{client.company}</DetailRow>
                    <DetailRow label="Contact">{client.contact}</DetailRow>
                    <DetailRow label="Email">{client.email}</DetailRow>
                    <DetailRow label="Phone">{client.phone}</DetailRow>
                    <DetailRow label="Mobile">{client.mobile}</DetailRow>
                    <DetailRow label="Type">{client.type}</DetailRow>
                    <DetailRow label="Found via">{client.source}</DetailRow>
                  </dl>
                  <dl>
                    {!isGc && <DetailRow label="Contractor">{gc ? `${gc.name} (${client.billContractor !== false ? 'billed to contractor' : 'billed directly'})` : 'None, my own client'}</DetailRow>}
                    <DetailRow label="Billing">{addressLines(client.billing).length > 0 && addressLines(client.billing).map((l, i) => <div key={i}>{l}</div>)}</DetailRow>
                    <DetailRow label={isGc ? 'Office' : 'Job site'}>{client.serviceSame ? (addressLines(client.billing).length > 0 && 'Same as billing') : (addressLines(client.service).length > 0 && addressLines(client.service).map((l, i) => <div key={i}>{l}</div>))}</DetailRow>
                    <DetailRow label="Terms">{client.terms ? termsLabel(client.terms) : `Company default (${termsLabel(company.defaultTerms)})`}</DetailRow>
                    <DetailRow label="Sales tax">{client.taxExempt ? 'Exempt' : 'Charged'}</DetailRow>
                    <DetailRow label="On file since">{formatDate(client.createdAt)}</DetailRow>
                    <DetailRow label="Notes">{client.notes && <span className="whitespace-pre-wrap">{client.notes}</span>}</DetailRow>
                  </dl>
                  <div className="md:col-span-2 mt-4 pt-4 border-t border-slate-100 flex flex-wrap gap-2">
                    {client.status !== 'Inactive'
                      ? <button type="button" className={btn.secondary} onClick={() => { update(client.id, { status: 'Inactive' }); showToast('Made inactive'); }}>Make inactive</button>
                      : <button type="button" className={btn.secondary} onClick={() => { update(client.id, { status: 'Active' }); showToast('Made active'); }}>Make active</button>}
                    {isGc && kids.length > 0
                      ? <span className="text-xs text-slate-400 self-center">A contractor with customers filed under them cannot be deleted. Unfile the customers first, or make the contractor inactive.</span>
                      : hasDocs
                        ? <span className="text-xs text-slate-400 self-center">Records with estimates or invoices cannot be deleted. Make them inactive instead.</span>
                        : <button type="button" className={`${btn.secondary} text-red-600`} onClick={() => setDeleting(client)}><Trash2 size={15} /> Delete {isGc ? 'contractor' : 'client'}</button>}
                  </div>
                </div>
              )}

              {activeTab === 'notes' && (
                <div className="p-4 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-end gap-3 bg-amber-50 border border-amber-200 rounded-lg p-3">
                    <label className="block">
                      <span className="block text-[11px] font-bold text-amber-800 uppercase tracking-wide mb-1">Follow up on</span>
                      <input type="date" className={`${inputCls} sm:w-44`} value={client.followUp} onChange={(e) => update(client.id, { followUp: e.target.value })} />
                    </label>
                    {client.followUp && <button type="button" className={btn.small} onClick={() => update(client.id, { followUp: '' })}>Clear</button>}
                    <span className={`text-sm ${client.followUp && client.followUp <= today ? 'text-amber-800 font-bold' : 'text-amber-700'}`}>
                      {!client.followUp ? 'No follow-up set.' : client.followUp <= today ? 'Follow-up is due.' : `Reminder shows on the client list from ${formatDate(client.followUp)}.`}
                    </span>
                  </div>

                  <form onSubmit={addNote} className="flex flex-col sm:flex-row gap-2">
                    <select className={`${inputCls} sm:w-36`} value={note.kind} onChange={(e) => setNote({ ...note, kind: e.target.value })} aria-label="Note type">
                      {ACTIVITY_KINDS.map((k) => <option key={k}>{k}</option>)}
                    </select>
                    <input className={`${inputCls} flex-1`} placeholder="What happened? e.g. Quoted panel upgrade, wants to start in March" value={note.text} onChange={(e) => setNote({ ...note, text: e.target.value })} aria-label="Note" />
                    <button type="submit" className={btn.primary} disabled={!note.text.trim()}>Add note</button>
                  </form>

                  {client.activity.length === 0 ? (
                    <p className="text-sm text-slate-400 text-center py-6">No notes yet. Log calls, site visits and anything worth remembering.</p>
                  ) : (
                    <ul className="space-y-2">
                      {client.activity.map((a) => (
                        <li key={a.id} className="flex items-start justify-between gap-3 border border-slate-200 rounded-lg px-3 py-2">
                          <div className="min-w-0">
                            <div className="text-xs text-slate-500"><span className="font-bold text-slate-700">{a.kind}</span> · {formatDate(a.date)}</div>
                            <div className="text-sm text-slate-800 whitespace-pre-wrap break-words">{a.text}</div>
                          </div>
                          <button type="button" className="p-1.5 text-red-400 hover:text-red-600 shrink-0" onClick={() => update(client.id, { activity: client.activity.filter((x) => x.id !== a.id) })} aria-label="Delete note"><Trash2 size={15} /></button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {form && <ClientForm client={form.client || null} preset={form.preset} contractors={contractors} defaultTerms={company.defaultTerms} onSave={saveClient} onClose={() => setForm(null)} />}
      {deleting && (
        <ConfirmDialog
          title={`Delete ${isContractor(deleting) ? 'contractor' : 'client'}?`}
          message={`"${deleting.name}", their notes and their files will be removed. This cannot be undone.`}
          onCancel={() => setDeleting(null)}
          onConfirm={() => { documentsFor(deleting.id).forEach((d) => removeDocument(d.id)); setClients((list) => list.filter((c) => c.id !== deleting.id)); setSelectedId(null); setDeleting(null); showToast('Deleted'); }}
        />
      )}
    </div>
  );
}
