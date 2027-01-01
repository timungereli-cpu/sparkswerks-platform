import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { formatDate, money, num, paymentEntries, round2, todayISO, uid } from '../lib/finance.js';
import { Field, btn, inputCls } from './ui.jsx';

// Income comes from invoice payments; expenses are logged here by hand.
export default function BookkeepingView({ entries, setEntries, invoices, clients, onOpenInvoice, showToast }) {
  const [form, setForm] = useState({ desc: '', amount: '', date: todayISO() });
  const [error, setError] = useState('');

  const all = [...entries, ...paymentEntries(invoices, clients)].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const income = round2(all.filter((e) => e.amount > 0).reduce((sum, e) => sum + e.amount, 0));
  const expenses = round2(all.filter((e) => e.amount < 0).reduce((sum, e) => sum - e.amount, 0));

  const add = (e) => {
    e.preventDefault();
    const amount = round2(Math.abs(num(form.amount)));
    if (!form.desc.trim()) return setError('Describe the expense.');
    if (amount <= 0) return setError('Enter an amount greater than zero.');
    setEntries((list) => [...list, { id: uid('exp'), date: form.date || todayISO(), desc: form.desc.trim(), amount: -amount, type: 'expense' }]);
    setForm({ desc: '', amount: '', date: form.date });
    setError('');
    showToast('Expense logged');
  };

  return (
    <div className="p-3 sm:p-6 max-w-6xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Bookkeeping</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-green-100 p-5 rounded-xl border border-green-200">
          <h3 className="text-emerald-800 text-xs font-bold uppercase mb-1">Total income</h3>
          <p className="text-3xl font-bold text-emerald-900" data-testid="bk-income">{money(income)}</p>
        </div>
        <div className="bg-red-100 p-5 rounded-xl border border-red-200">
          <h3 className="text-red-800 text-xs font-bold uppercase mb-1">Total expenses</h3>
          <p className="text-3xl font-bold text-red-900" data-testid="bk-expenses">{money(expenses)}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <h3 className="text-slate-500 text-xs font-bold uppercase mb-1">Net profit</h3>
          <p className="text-3xl font-bold text-slate-800" data-testid="bk-net">{money(income - expenses)}</p>
        </div>
      </div>

      <form onSubmit={add} className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 sm:p-6">
        <h3 className="font-bold text-slate-800 mb-3">Log an expense</h3>
        <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
          <Field label="Description" className="flex-1"><input className={inputCls} placeholder="e.g. Supply house, wire and boxes" value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} /></Field>
          <Field label="Amount" className="sm:w-32"><input className={inputCls} type="number" inputMode="decimal" min="0" step="0.01" placeholder="0.00" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></Field>
          <Field label="Date" className="sm:w-44"><input className={inputCls} type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
          <button type="submit" className={btn.primary}>Add expense</button>
        </div>
        {error && <p className="text-sm font-medium text-red-600 mt-2" role="alert">{error}</p>}
      </form>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100 text-slate-500 uppercase font-bold text-xs">
            <tr><th className="p-3">Date</th><th className="p-3">Description</th><th className="p-3 text-right">Amount</th><th className="p-3"><span className="sr-only">Actions</span></th></tr>
          </thead>
          <tbody>
            {all.length === 0 && <tr><td colSpan={4} className="p-8 text-center text-slate-400">Nothing logged yet.</td></tr>}
            {all.map((entry) => (
              <tr key={entry.id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="p-3 whitespace-nowrap text-slate-600">{formatDate(entry.date)}</td>
                <td className="p-3 font-bold text-slate-800 min-w-[180px]">{entry.desc}</td>
                <td className={`p-3 text-right font-bold whitespace-nowrap ${entry.amount > 0 ? 'text-green-600' : 'text-red-600'}`}>{entry.amount > 0 ? '+' : ''}{money(entry.amount)}</td>
                <td className="p-3 text-right whitespace-nowrap">
                  {entry.fromInvoice
                    ? <button type="button" className="text-xs font-bold text-green-700 hover:underline" onClick={() => onOpenInvoice(entry.fromInvoice)}>Open invoice</button>
                    : <button type="button" className="p-1.5 text-red-400 hover:text-red-600" onClick={() => setEntries((list) => list.filter((x) => x.id !== entry.id))} aria-label={`Delete ${entry.desc}`}><Trash2 size={15} /></button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
