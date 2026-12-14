import React, { useState } from 'react';
import { PAYMENT_METHODS, calcTotals, money, num, round2, todayISO, uid } from '../lib/finance.js';
import { Field, Modal, btn, inputCls } from './ui.jsx';

// Record a full or partial payment against one invoice.
export default function PaymentModal({ invoice, clientName, onSave, onClose }) {
  const balance = calcTotals(invoice).balance;
  const [form, setForm] = useState({ date: todayISO(), amount: String(balance), method: PAYMENT_METHODS[0], reference: '', note: '' });
  const [error, setError] = useState('');
  const set = (patch) => { setForm((f) => ({ ...f, ...patch })); setError(''); };

  const amount = round2(num(form.amount));
  const remaining = round2(balance - amount);

  const save = (e) => {
    e.preventDefault();
    if (amount <= 0) return setError('Enter the amount received.');
    if (amount > balance) return setError(`That is more than the ${money(balance)} still owed on this invoice.`);
    if (!form.date) return setError('Enter the date the payment was received.');
    onSave({ id: uid('pay'), date: form.date, amount, method: form.method, reference: form.reference.trim(), note: form.note.trim() });
  };

  return (
    <Modal
      title="Receive payment"
      onClose={onClose}
      footer={
        <>
          <button type="button" className={btn.secondary} onClick={onClose}>Cancel</button>
          <button type="submit" form="payment-form" className={btn.primary}>Record payment</button>
        </>
      }
    >
      <form id="payment-form" onSubmit={save} className="grid grid-cols-2 gap-3">
        <div className="col-span-2 flex justify-between items-end bg-slate-50 border border-slate-200 rounded-lg px-4 py-3">
          <div className="min-w-0">
            <div className="font-bold text-slate-800 truncate">{invoice.number} · {clientName}</div>
            <div className="text-xs text-slate-500">Invoice total {money(calcTotals(invoice).total)}</div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Balance due</div>
            <div className="text-xl font-bold text-slate-900">{money(balance)}</div>
          </div>
        </div>
        <Field label="Amount received" hint={amount > 0 && amount <= balance ? (remaining === 0 ? 'Pays the invoice in full.' : `Leaves ${money(remaining)} owing.`) : undefined}>
          <input className={inputCls} type="number" inputMode="decimal" min="0" step="0.01" value={form.amount} onChange={(e) => set({ amount: e.target.value })} autoFocus />
        </Field>
        <Field label="Date received">
          <input className={inputCls} type="date" value={form.date} onChange={(e) => set({ date: e.target.value })} />
        </Field>
        <Field label="Method">
          <select className={inputCls} value={form.method} onChange={(e) => set({ method: e.target.value })}>
            {PAYMENT_METHODS.map((m) => <option key={m}>{m}</option>)}
          </select>
        </Field>
        <Field label="Reference no.">
          <input className={inputCls} value={form.reference} onChange={(e) => set({ reference: e.target.value })} placeholder="Check or confirmation no." />
        </Field>
        <Field label="Note" className="col-span-2">
          <input className={inputCls} value={form.note} onChange={(e) => set({ note: e.target.value })} placeholder="Optional" />
        </Field>
        {error && <p className="col-span-2 text-sm font-medium text-red-600" role="alert">{error}</p>}
      </form>
    </Modal>
  );
}
