import React, { useEffect, useState } from 'react';
import { CreditCard, FileText, PieChart, Settings, Tag, Users } from 'lucide-react';
import {
  addDays, billingFor, calcTotals, dueDateFor, nextNumber, num, todayISO, uid,
} from '../lib/finance.js';
import BookkeepingView from './BookkeepingView.jsx';
import ClientsView from './ClientsView.jsx';
import CompanySettings from './CompanySettings.jsx';
import DocumentEditor from './DocumentEditor.jsx';
import DocumentList from './DocumentList.jsx';
import DocumentPreview from './DocumentPreview.jsx';
import ItemsView from './ItemsView.jsx';
import PaymentModal from './PaymentModal.jsx';
import { ConfirmDialog } from './ui.jsx';

const SECTIONS = [
  { id: 'clients', label: 'Clients', Icon: Users },
  { id: 'estimates', label: 'Estimates', Icon: FileText },
  { id: 'invoices', label: 'Invoices', Icon: CreditCard },
  { id: 'items', label: 'Price list', Icon: Tag },
  { id: 'bookkeeping', label: 'Bookkeeping', Icon: PieChart },
];

const upsert = (list, doc) => (list.some((x) => x.id === doc.id) ? list.map((x) => (x.id === doc.id ? doc : x)) : [...list, doc]);

// Clients, estimates, invoices, price list and bookkeeping, plus the editor,
// preview and payment windows that open over them.
export default function FinancialsView({
  view, setView, clients, setClients, items, setItems, estimates, setEstimates, invoices, setInvoices,
  entries, setEntries, company, setCompany, showToast, canEditItems = true, incoming, onIncomingDone, onOpenInspection, hasInspection, onOpenPlan, planCount,
}) {
  const [editor, setEditor] = useState(null); // { kind, doc, isNew, startDirty }
  const [preview, setPreview] = useState(null); // { kind, doc }
  const [payingId, setPayingId] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState(null);
  const [filters, setFilters] = useState({ estimate: 'All', invoice: 'All' });

  const listOf = (kind) => (kind === 'invoice' ? invoices : estimates);
  const clientById = (id) => clients.find((c) => String(c.id) === String(id));

  // ----- creating documents -----
  const blankDoc = (kind, client) => {
    const today = todayISO();
    const bill = billingFor(client, clients);
    const base = {
      id: uid(kind === 'invoice' ? 'inv' : 'est'),
      number: nextNumber(listOf(kind), kind === 'invoice' ? 'INV' : 'EST'),
      clientId: client?.id ?? '',
      clientName: client?.name || '',
      email: bill.email,
      billTo: bill.billTo,
      jobAddress: bill.jobAddress,
      title: '',
      date: today,
      lines: [],
      discountType: 'percent',
      discountValue: 0,
      tier: 'standard',
      dispatchCredit: false,
      taxRate: bill.taxExempt ? 0 : num(company.taxRate),
      memo: '',
      sentAt: '',
    };
    if (kind === 'estimate') return { ...base, expires: addDays(today, num(company.estimateValidDays) || 30), status: 'Pending', message: company.estimateMessage || '' };
    const terms = bill.terms || company.defaultTerms || 'net30';
    return { ...base, terms, dueDate: dueDateFor(today, terms) || addDays(today, 30), status: 'Open', payments: [], estimateId: '', message: company.invoiceMessage || '' };
  };

  const openNew = (kind, clientId) => setEditor({ kind, isNew: true, startDirty: false, doc: blankDoc(kind, clientById(clientId)) });
  const openDoc = (kind, id) => {
    const doc = listOf(kind).find((d) => d.id === id);
    if (doc) setEditor({ kind, isNew: false, startDirty: false, doc });
  };

  // Something outside this screen asked for an invoice: a filed worksheet to
  // bill, or an existing invoice to open.
  useEffect(() => {
    if (!incoming) return;
    if (incoming.openInvoiceId) {
      openDoc('invoice', incoming.openInvoiceId);
    } else if (incoming.openClientId != null) {
      setSelectedClientId(incoming.openClientId);
    } else if (incoming.draft) {
      // A draft the helper put together: it opens unsaved, for the user to check.
      const d = incoming.draft;
      const kind = d.kind === 'invoice' ? 'invoice' : 'estimate';
      const base = blankDoc(kind, clientById(d.clientId));
      setEditor({
        kind, isNew: true, startDirty: true,
        doc: { ...base, title: d.title || '', lines: (d.lines || []).map((l) => ({ id: uid('ln'), itemId: l.itemId || '', name: l.name, description: l.description || '', qty: l.qty, rate: l.rate, taxable: !!l.taxable })) },
      });
    } else if (incoming.worksheet) {
      const ws = incoming.worksheet;
      const inv = blankDoc('invoice', clientById(ws.clientId));
      setEditor({
        kind: 'invoice', isNew: true, startDirty: true,
        doc: {
          ...inv,
          clientName: inv.clientName || ws.clientName || '',
          title: ws.title || '',
          memo: ws.memo || '',
          worksheetId: ws.worksheetId,
          lines: (ws.lines || []).map((l) => ({ id: uid('ln'), itemId: '', name: l.name, description: l.description || '', qty: l.qty, rate: l.rate, taxable: !!l.taxable })),
        },
      });
    }
    onIncomingDone();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incoming]);

  const convertToInvoice = (est) => {
    const inv = blankDoc('invoice', clientById(est.clientId));
    setEditor({
      kind: 'invoice', isNew: true, startDirty: true,
      doc: {
        ...inv,
        clientId: est.clientId, clientName: est.clientName, email: est.email, billTo: est.billTo, jobAddress: est.jobAddress, title: est.title,
        lines: est.lines.map((l) => ({ ...l, id: uid('ln') })),
        discountType: est.discountType, discountValue: est.discountValue, taxRate: est.taxRate,
        tier: est.tier || 'standard', dispatchCredit: !!est.dispatchCredit,
        estimateId: est.id, memo: `From estimate ${est.number}`,
      },
    });
  };

  const duplicate = (kind, doc) => {
    const fresh = blankDoc(kind, clientById(doc.clientId));
    setEditor({
      kind, isNew: true, startDirty: true,
      doc: { ...doc, id: fresh.id, number: fresh.number, date: fresh.date, sentAt: '', lines: doc.lines.map((l) => ({ ...l, id: uid('ln') })), ...(kind === 'invoice' ? { dueDate: fresh.dueDate, terms: fresh.terms, status: 'Open', payments: [], estimateId: '' } : { expires: fresh.expires, status: 'Pending', invoiceId: undefined, signature: null }) },
    });
  };

  // ----- saving -----
  const saveDoc = (kind, doc) => {
    if (kind === 'estimate') {
      setEstimates((list) => upsert(list, doc));
    } else {
      // Payments are recorded separately, so an edit never overwrites them.
      setInvoices((list) => upsert(list, { ...doc, payments: list.find((x) => x.id === doc.id)?.payments ?? [] }));
      if (doc.estimateId) setEstimates((list) => list.map((e) => (e.id === doc.estimateId ? { ...e, status: 'Invoiced', invoiceId: doc.id } : e)));
      // Tell the worksheet it has been billed, so it shows the invoice number.
      if (doc.worksheetId && window.__suite && window.__suite.markInvoiced) window.__suite.markInvoiced(doc.worksheetId, doc.id, doc.number);
    }
    showToast(`${kind === 'invoice' ? 'Invoice' : 'Estimate'} ${doc.number} saved`);
  };

  const patchDoc = (kind, id, patch) => (kind === 'invoice' ? setInvoices : setEstimates)((list) => list.map((d) => (d.id === id ? { ...d, ...patch } : d)));

  const addPayment = (invoiceId, payment) => {
    const inv = invoices.find((i) => i.id === invoiceId);
    setInvoices((list) => list.map((i) => (i.id === invoiceId ? { ...i, payments: [...(i.payments || []), payment] } : i)));
    setPayingId(null);
    const left = inv ? calcTotals(inv).balance - payment.amount : 0;
    showToast(left <= 0.004 ? 'Payment recorded. Invoice paid in full.' : 'Partial payment recorded');
  };
  const deletePayment = (invoiceId, paymentId) =>
    setConfirm({
      title: 'Remove payment?',
      message: 'The payment will be taken off this invoice and out of bookkeeping.',
      confirmLabel: 'Remove payment',
      run: () => setInvoices((list) => list.map((i) => (i.id === invoiceId ? { ...i, payments: (i.payments || []).filter((p) => p.id !== paymentId) } : i))),
    });

  // ----- list actions -----
  const onAction = (kind) => (action, id) => {
    const doc = listOf(kind).find((d) => d.id === id);
    if (!doc) return;
    const label = `${kind === 'invoice' ? 'Invoice' : 'Estimate'} ${doc.number}`;
    switch (action) {
      case 'open': return openDoc(kind, id);
      case 'preview': return setPreview({ kind, doc });
      case 'sent': patchDoc(kind, id, { sentAt: todayISO() }); return showToast(`${label} marked as sent`);
      case 'unsent': return patchDoc(kind, id, { sentAt: '' });
      case 'pay': return setPayingId(id);
      case 'convert': return convertToInvoice(doc);
      case 'duplicate': return duplicate(kind, doc);
      case 'accept': patchDoc(kind, id, { status: 'Accepted' }); return showToast(`${label} marked accepted`);
      case 'decline': patchDoc(kind, id, { status: 'Declined' }); return showToast(`${label} marked declined`);
      case 'pending': return patchDoc(kind, id, { status: 'Pending' });
      case 'unvoid': return patchDoc(kind, id, { status: 'Open' });
      case 'void':
        return setConfirm({ title: `Void ${label}?`, message: 'It stays in your records with a zero balance and stops counting as money owed.', confirmLabel: 'Void invoice', run: () => patchDoc(kind, id, { status: 'Void' }) });
      case 'delete':
        return setConfirm({
          title: `Delete ${label}?`,
          message: 'This removes it completely and cannot be undone.',
          confirmLabel: 'Delete',
          run: () => {
            (kind === 'invoice' ? setInvoices : setEstimates)((list) => list.filter((d) => d.id !== id));
            if (kind === 'invoice' && doc.worksheetId && window.__suite && window.__suite.clearInvoice) window.__suite.clearInvoice(doc.id);
            // An estimate whose invoice is deleted is open again.
            if (kind === 'invoice' && doc.estimateId) setEstimates((list) => list.map((e) => (e.id === doc.estimateId && e.status === 'Invoiced' ? { ...e, status: 'Accepted', invoiceId: undefined } : e)));
          },
        });
      default: return undefined;
    }
  };

  const paying = payingId ? invoices.find((i) => i.id === payingId) : null;
  const editorLive = editor && editor.kind === 'invoice' ? invoices.find((i) => i.id === editor.doc.id) : null;

  return (
    <div className="flex flex-col md:flex-row h-full bg-slate-50">
      <aside className="no-print shrink-0 md:w-56 bg-white border-b md:border-b-0 md:border-r border-slate-200 p-2 md:p-4 flex md:flex-col gap-1 md:gap-2 overflow-x-auto">
        <h2 className="hidden md:block font-bold text-slate-400 text-xs uppercase mb-2">Sales &amp; money</h2>
        {SECTIONS.map(({ id, label, Icon }) => (
          <button key={id} type="button" onClick={() => setView(id)} aria-current={view === id ? 'page' : undefined} className={`shrink-0 whitespace-nowrap flex items-center gap-2 md:gap-3 px-3 py-2 md:p-3 rounded-lg text-sm md:text-base font-medium ${view === id ? 'bg-green-50 text-green-700' : 'hover:bg-slate-50 text-slate-600'}`}>
            <Icon size={18} /> {label}
          </button>
        ))}
        <button type="button" onClick={() => setShowSettings(true)} className="shrink-0 whitespace-nowrap flex items-center gap-2 md:gap-3 px-3 py-2 md:p-3 rounded-lg text-sm md:text-base font-medium hover:bg-slate-50 text-slate-600 md:mt-auto">
          <Settings size={18} /> Company settings
        </button>
      </aside>

      <div className="no-print flex-1 min-h-0 min-w-0 overflow-y-auto">
        {view === 'clients' && (
          <ClientsView
            clients={clients} setClients={setClients} estimates={estimates} invoices={invoices} company={company}
            selectedId={selectedClientId} setSelectedId={setSelectedClientId}
            onNewDoc={openNew} onOpenDoc={openDoc} onReceivePayment={setPayingId} showToast={showToast}
            onOpenInspection={onOpenInspection} hasInspection={hasInspection} onOpenPlan={onOpenPlan} planCount={planCount}
          />
        )}
        {view === 'estimates' && (
          <DocumentList kind="estimate" estimates={estimates} invoices={invoices} clients={clients} filter={filters.estimate} setFilter={(f) => setFilters((x) => ({ ...x, estimate: f }))} onNew={() => openNew('estimate')} onOpen={(id) => openDoc('estimate', id)} onAction={onAction('estimate')} />
        )}
        {view === 'invoices' && (
          <DocumentList kind="invoice" estimates={estimates} invoices={invoices} clients={clients} filter={filters.invoice} setFilter={(f) => setFilters((x) => ({ ...x, invoice: f }))} onNew={() => openNew('invoice')} onOpen={(id) => openDoc('invoice', id)} onAction={onAction('invoice')} />
        )}
        {view === 'items' && <ItemsView items={items} setItems={setItems} showToast={showToast} canEdit={canEditItems} />}
        {view === 'bookkeeping' && <BookkeepingView entries={entries} setEntries={setEntries} invoices={invoices} clients={clients} onOpenInvoice={(id) => openDoc('invoice', id)} showToast={showToast} />}
      </div>

      {editor && (
        <div className="no-print">
          <DocumentEditor
            key={`${editor.kind}-${editor.doc.id}`}
            kind={editor.kind} initial={editor.doc} isNew={editor.isNew} startDirty={editor.startDirty}
            clients={clients} items={items} company={company} canEditItems={canEditItems}
            livePayments={editorLive?.payments || []}
            onSave={(doc) => saveDoc(editor.kind, doc)}
            onClose={() => setEditor(null)}
            onPreview={(doc) => setPreview({ kind: editor.kind, doc })}
            onCreateClient={(c) => setClients((list) => [...list, c])}
            onCreateItem={(i) => setItems((list) => [...list, i])}
            onReceivePayment={setPayingId}
            onDeletePayment={deletePayment}
            onConvert={convertToInvoice}
          />
        </div>
      )}

      {preview && <DocumentPreview kind={preview.kind} doc={preview.doc} company={company} onClose={() => setPreview(null)} showToast={showToast} />}

      {paying && <PaymentModal invoice={paying} clientName={clientById(paying.clientId)?.name || paying.clientName || 'Client'} onSave={(p) => addPayment(paying.id, p)} onClose={() => setPayingId(null)} />}

      {showSettings && <CompanySettings company={company} onSave={(c) => { setCompany(c); setShowSettings(false); showToast('Company settings saved'); }} onClose={() => setShowSettings(false)} />}

      {confirm && (
        <ConfirmDialog
          title={confirm.title} message={confirm.message} confirmLabel={confirm.confirmLabel}
          onCancel={() => setConfirm(null)}
          onConfirm={() => { confirm.run(); setConfirm(null); }}
        />
      )}
    </div>
  );
}
