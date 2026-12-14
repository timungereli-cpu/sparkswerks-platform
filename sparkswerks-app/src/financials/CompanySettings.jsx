import React, { useState } from 'react';
import { getTerms, num, termsLabel } from '../lib/finance.js';
import { optionsWith } from '../lib/lists.js';
import { Field, Modal, btn, inputCls } from './ui.jsx';

// Details printed on every estimate and invoice, and the defaults new ones start with.
export default function CompanySettings({ company, onSave, onClose }) {
  const [form, setForm] = useState({ ...company, taxRate: String(company.taxRate ?? 0), estimateValidDays: String(company.estimateValidDays ?? 30) });
  const [error, setError] = useState('');
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const text = (key, props = {}) => <input className={inputCls} value={form[key] || ''} onChange={(e) => set({ [key]: e.target.value })} {...props} />;

  const save = (e) => {
    e.preventDefault();
    if (!String(form.name).trim()) return setError('Enter your company name.');
    if (num(form.taxRate) < 0 || num(form.taxRate) > 30) return setError('Enter a tax rate between 0 and 30 percent.');
    onSave({ ...form, name: form.name.trim(), taxRate: num(form.taxRate), estimateValidDays: Math.max(1, Math.round(num(form.estimateValidDays)) || 30) });
  };

  return (
    <Modal
      title="Company settings"
      wide
      onClose={onClose}
      footer={
        <>
          <button type="button" className={btn.secondary} onClick={onClose}>Cancel</button>
          <button type="submit" form="company-form" className={btn.primary}>Save settings</button>
        </>
      }
    >
      <form id="company-form" onSubmit={save} className="space-y-5">
        <section className="grid grid-cols-2 gap-3">
          <Field label="Company name" className="col-span-2">{text('name')}</Field>
          <Field label="Street address" className="col-span-2 sm:col-span-1">{text('street')}</Field>
          <Field label="City, state, ZIP" className="col-span-2 sm:col-span-1">{text('cityStateZip')}</Field>
          <Field label="Phone">{text('phone', { type: 'tel' })}</Field>
          <Field label="Email">{text('email', { type: 'email' })}</Field>
          <Field label="Website">{text('website')}</Field>
          <Field label="Contractor license no.">{text('license')}</Field>
        </section>
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Field label="Sales tax rate %" hint="Used on new estimates and invoices.">
            <input className={inputCls} type="number" inputMode="decimal" min="0" max="30" step="any" value={form.taxRate} onChange={(e) => set({ taxRate: e.target.value })} />
          </Field>
          <Field label="Tax name">{text('taxLabel')}</Field>
          <Field label="Invoice terms">
            <select className={inputCls} value={form.defaultTerms} onChange={(e) => set({ defaultTerms: e.target.value })}>
              {optionsWith(getTerms().map((t) => t.id), form.defaultTerms).map((id) => <option key={id} value={id}>{termsLabel(id)}</option>)}
            </select>
          </Field>
          <Field label="Estimates valid for (days)">
            <input className={inputCls} type="number" inputMode="numeric" min="1" step="1" value={form.estimateValidDays} onChange={(e) => set({ estimateValidDays: e.target.value })} />
          </Field>
        </section>
        <section className="grid grid-cols-1 gap-3">
          <Field label="Default message on estimates"><textarea className={inputCls} rows={2} value={form.estimateMessage || ''} onChange={(e) => set({ estimateMessage: e.target.value })} /></Field>
          <Field label="Default message on invoices"><textarea className={inputCls} rows={2} value={form.invoiceMessage || ''} onChange={(e) => set({ invoiceMessage: e.target.value })} /></Field>
          <Field label="How to pay" hint="Printed on invoices. For example who to make checks out to, or your Zelle details."><textarea className={inputCls} rows={2} value={form.paymentInstructions || ''} onChange={(e) => set({ paymentInstructions: e.target.value })} /></Field>
        </section>
        {error && <p className="text-sm font-medium text-red-600" role="alert">{error}</p>}
      </form>
    </Modal>
  );
}
