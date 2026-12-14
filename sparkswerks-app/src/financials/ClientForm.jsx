import React, { useState } from 'react';
import { CLIENT_STATUSES, CLIENT_TYPES, LEAD_SOURCES, getTerms, normalizeClient, termsLabel, uid } from '../lib/finance.js';
import { optionsWith } from '../lib/lists.js';
import { Check, Field, Modal, btn, inputCls } from './ui.jsx';

const AddressFields = ({ value, onChange, label }) => (
  <div className="grid grid-cols-6 gap-3">
    <Field label={`${label} street`} className="col-span-6">
      <input className={inputCls} value={value.street} onChange={(e) => onChange({ ...value, street: e.target.value })} autoComplete="off" />
    </Field>
    <Field label="City" className="col-span-6 sm:col-span-3">
      <input className={inputCls} value={value.city} onChange={(e) => onChange({ ...value, city: e.target.value })} autoComplete="off" />
    </Field>
    <Field label="State" className="col-span-3 sm:col-span-1">
      <input className={inputCls} value={value.state} onChange={(e) => onChange({ ...value, state: e.target.value })} maxLength={20} autoComplete="off" />
    </Field>
    <Field label="ZIP" className="col-span-3 sm:col-span-2">
      <input className={inputCls} value={value.zip} onChange={(e) => onChange({ ...value, zip: e.target.value })} inputMode="numeric" autoComplete="off" />
    </Field>
  </div>
);

// Add or edit a client or a contractor. Used from the client list and from
// inside an estimate or invoice. `preset` sets up a new record, for example
// { kind: 'contractor' } or { contractorId } to file a new customer under one.
export default function ClientForm({ client, preset, contractors = [], defaultTerms, onSave, onClose }) {
  const isNew = !client;
  const [form, setForm] = useState(() => normalizeClient(client || { id: uid('cl'), name: '', status: 'Active', ...(preset?.kind === 'contractor' ? { type: 'Builder / GC' } : {}), ...preset }));
  const contractor = form.kind === 'contractor';
  const noun = contractor ? 'contractor' : 'client';
  const filedUnder = contractors.find((c) => String(c.id) === String(form.contractorId));
  const [name, setName] = useState(client?.name || '');
  const [error, setError] = useState('');
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const save = (e) => {
    e.preventDefault();
    if (!name.trim()) return setError(`Enter the name this ${noun} should appear under.`);
    onSave({ ...form, name: name.trim() });
  };

  return (
    <Modal
      title={isNew ? `New ${noun}` : `Edit ${noun}`}
      wide
      onClose={onClose}
      footer={
        <>
          <button type="button" className={btn.secondary} onClick={onClose}>Cancel</button>
          <button type="submit" form="client-form" className={btn.primary}>{isNew ? `Add ${noun}` : `Save ${noun}`}</button>
        </>
      }
    >
      <form id="client-form" onSubmit={save} className="space-y-5">
        <section className="grid grid-cols-2 gap-3">
          <Field label={contractor ? 'Contractor name' : 'Client display name'} className="col-span-2 sm:col-span-1">
            <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder={contractor ? 'Builder or general contractor' : 'Name shown on estimates and invoices'} autoFocus />
          </Field>
          <Field label="Company" className="col-span-2 sm:col-span-1">
            <input className={inputCls} value={form.company} onChange={(e) => set({ company: e.target.value })} placeholder="Optional" />
          </Field>
          <Field label="Contact person" className="col-span-2 sm:col-span-1">
            <input className={inputCls} value={form.contact} onChange={(e) => set({ contact: e.target.value })} placeholder="Optional" />
          </Field>
          <Field label="Email" className="col-span-2 sm:col-span-1">
            <input className={inputCls} type="email" value={form.email} onChange={(e) => set({ email: e.target.value })} />
          </Field>
          <Field label="Phone">
            <input className={inputCls} type="tel" value={form.phone} onChange={(e) => set({ phone: e.target.value })} />
          </Field>
          <Field label="Mobile">
            <input className={inputCls} type="tel" value={form.mobile} onChange={(e) => set({ mobile: e.target.value })} />
          </Field>
        </section>

        <section className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <Field label="Status">
            <select className={inputCls} value={form.status} onChange={(e) => set({ status: e.target.value })}>
              {CLIENT_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Type">
            <select className={inputCls} value={form.type} onChange={(e) => set({ type: e.target.value })}>
              {optionsWith(CLIENT_TYPES, form.type).map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="How they found you" className="col-span-2 sm:col-span-1">
            <select className={inputCls} value={form.source} onChange={(e) => set({ source: e.target.value })}>
              <option value="">Not recorded</option>
              {optionsWith(LEAD_SOURCES, form.source).map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </Field>
        </section>

        {!contractor && contractors.length > 0 && (
          <section className="bg-slate-50 border border-slate-200 rounded-lg p-3 grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
            <Field label="Filed under contractor" hint="For a customer you serve through a builder or GC.">
              <select className={inputCls} value={String(form.contractorId ?? '')} onChange={(e) => set({ contractorId: e.target.value === '' ? '' : (contractors.find((c) => String(c.id) === e.target.value)?.id ?? '') })}>
                <option value="">None, my own client</option>
                {contractors.map((c) => <option key={c.id} value={String(c.id)}>{c.name}</option>)}
              </select>
            </Field>
            {filedUnder && <Check className="sm:pb-6" label={`Bill ${filedUnder.name} for this customer's work`} checked={form.billContractor !== false} onChange={(v) => set({ billContractor: v })} />}
          </section>
        )}

        <section>
          <h3 className="text-sm font-bold text-slate-700 mb-2">Billing address</h3>
          <AddressFields label="Billing" value={form.billing} onChange={(billing) => set({ billing })} />
        </section>

        <section>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h3 className="text-sm font-bold text-slate-700">{contractor ? 'Office or yard address' : 'Job site address'}</h3>
            <Check label="Same as billing" checked={form.serviceSame} onChange={(v) => set({ serviceSame: v })} />
          </div>
          {!form.serviceSame && <AddressFields label="Job site" value={form.service} onChange={(service) => set({ service })} />}
        </section>

        <section className="grid grid-cols-2 gap-3">
          <Field label="Payment terms" hint={`Used on new invoices billed to this ${noun}.`}>
            <select className={inputCls} value={form.terms} onChange={(e) => set({ terms: e.target.value })}>
              <option value="">Company default{defaultTerms ? ` (${termsLabel(defaultTerms)})` : ''}</option>
              {optionsWith(getTerms().map((t) => t.id), form.terms).map((id) => <option key={id} value={id}>{termsLabel(id)}</option>)}
            </select>
          </Field>
          <div className="flex items-center pt-4">
            <Check label="Tax exempt" checked={form.taxExempt} onChange={(v) => set({ taxExempt: v })} />
          </div>
          <Field label="Notes" className="col-span-2" hint="Gate codes, panel location, pets, preferred contact times.">
            <textarea className={inputCls} rows={3} value={form.notes} onChange={(e) => set({ notes: e.target.value })} />
          </Field>
        </section>

        {error && <p className="text-sm font-medium text-red-600" role="alert">{error}</p>}
      </form>
    </Modal>
  );
}
